'use client'

import { useEffect, useRef } from "react";
import { liteMode } from "@/lib/lite";

/**
 * The 3D npm mark for the /npm page: a ruby block with the "n" cut through it, a glowing core "n"
 * that slides out of the block, package cubes orbiting it and a field of sparks.
 * Scroll drives it: the mark turns, the core ejects and the cubes burst outward and fall back in.
 * Cards on the page send `laal:npm-accent` events, and the glow takes that package's colour.
 * three.js loads lazily, renders only while visible; without WebGL (or in lite mode) the CSS logo stays.
 */
export function NpmScene() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || liteMode()) return;
    let disposed = false;
    let cleanup = () => {};

    (async () => {
      const THREE = await import("three");
      if (disposed) return;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      let renderer: InstanceType<typeof THREE.WebGLRenderer>;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      } catch {
        return;
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setClearColor(0x000000, 0);
      renderer.domElement.className = "dc-npm-canvas";
      host.appendChild(renderer.domElement);
      host.dataset.ready = "1";

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
      camera.position.set(0, 0.6, 11);

      const ruby = new THREE.Color("#C8102E");
      const bright = new THREE.Color("#FF3B5C");
      const deep = new THREE.Color("#7D0A24");
      const accent = new THREE.Color("#FF3B5C");
      const accentTarget = new THREE.Color("#FF3B5C");

      // The npm mark on a 24-unit grid (simple-icons geometry), centred and flipped to y-up.
      const S = 4.2 / 24;
      const P = (x: number, y: number) => new THREE.Vector2((x - 12) * S, (12 - y) * S);
      const nPoints = [
        P(5.13, 5.323), P(18.967, 5.342), P(18.958, 19.178), P(15.494, 19.178),
        P(15.504, 8.796), P(12.048, 8.796), P(12.04, 19.17), P(5.113, 19.17),
      ];
      const frameShape = new THREE.Shape();
      const r = 1.763 * S, h = 12 * S;
      frameShape.moveTo(-h + r, -h);
      frameShape.lineTo(h - r, -h); frameShape.quadraticCurveTo(h, -h, h, -h + r);
      frameShape.lineTo(h, h - r); frameShape.quadraticCurveTo(h, h, h - r, h);
      frameShape.lineTo(-h + r, h); frameShape.quadraticCurveTo(-h, h, -h, h - r);
      frameShape.lineTo(-h, -h + r); frameShape.quadraticCurveTo(-h, -h, -h + r, -h);
      frameShape.holes.push(new THREE.Path([...nPoints].reverse()));
      const nShape = new THREE.Shape(nPoints);

      const DEPTH = 0.9;
      const bevel = { bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 3 };
      const frameGeo = new THREE.ExtrudeGeometry(frameShape, { depth: DEPTH, ...bevel, curveSegments: 10 });
      frameGeo.translate(0, 0, -DEPTH / 2);
      const nGeo = new THREE.ExtrudeGeometry(nShape, { depth: DEPTH * 0.82, ...bevel });
      nGeo.translate(0, 0, -DEPTH * 0.41);

      const logo = new THREE.Group();
      scene.add(logo);

      const frameMat = new THREE.MeshStandardMaterial({ color: "#a80d26", emissive: ruby, emissiveIntensity: 0.35, metalness: 0.5, roughness: 0.25 });
      const frame = new THREE.Mesh(frameGeo, frameMat);
      logo.add(frame);
      const frameEdges = new THREE.LineSegments(
        new THREE.EdgesGeometry(frameGeo, 30),
        new THREE.LineBasicMaterial({ color: bright, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending }),
      );
      frame.add(frameEdges);

      const coreMat = new THREE.MeshStandardMaterial({ color: "#fff1f3", emissive: new THREE.Color("#ffd1da"), emissiveIntensity: 0.55, metalness: 0.2, roughness: 0.35 });
      const core = new THREE.Mesh(nGeo, coreMat);
      logo.add(core);
      const coreEdges = new THREE.LineSegments(
        new THREE.EdgesGeometry(nGeo, 30),
        new THREE.LineBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.6 }),
      );
      core.add(coreEdges);

      // Halo plane behind the mark
      const haloMat = new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false });
      const halo = new THREE.Mesh(new THREE.CircleGeometry(3.6, 64), haloMat);
      halo.position.z = -1.6;
      scene.add(halo);
      const ringMat = new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(3.3, 0.02, 8, 160), ringMat);
      scene.add(ring);
      const ring2 = new THREE.Mesh(new THREE.TorusGeometry(3.75, 0.012, 8, 160), ringMat);
      scene.add(ring2);

      // Package cubes
      type Cube = { m: InstanceType<typeof THREE.Mesh>; dir: InstanceType<typeof THREE.Vector3>; r: number; a: number; s: number; y: number; spin: number };
      const cubes: Cube[] = [];
      const cubeMats = [
        new THREE.MeshStandardMaterial({ color: "#2a070d", emissive: ruby, emissiveIntensity: 0.9, metalness: 0.4, roughness: 0.3 }),
        new THREE.MeshStandardMaterial({ color: "#2a070d", emissive: bright, emissiveIntensity: 0.9, metalness: 0.4, roughness: 0.3 }),
      ];
      const edgeMat = new THREE.LineBasicMaterial({ color: "#ffd1da", transparent: true, opacity: 0.75 });
      const COUNT = 14;
      for (let i = 0; i < COUNT; i++) {
        const size = 0.18 + (i % 3) * 0.07;
        const g = new THREE.BoxGeometry(size, size, size);
        const m = new THREE.Mesh(g, cubeMats[i % 2]);
        m.add(new THREE.LineSegments(new THREE.EdgesGeometry(g), edgeMat));
        scene.add(m);
        const a = (i / COUNT) * Math.PI * 2;
        cubes.push({
          m, a, r: 3 + (i % 3) * 0.5, s: 0.22 + (i % 4) * 0.05, y: -1.6 + (i % 5) * 0.8, spin: 0.5 + (i % 3) * 0.3,
          dir: new THREE.Vector3(Math.cos(a), ((i % 5) - 2) * 0.35, Math.sin(a)).normalize(),
        });
      }

      // Sparks
      const SP = 260;
      const pos = new Float32Array(SP * 3);
      for (let i = 0; i < SP; i++) {
        const rr = 4 + Math.random() * 6, th = Math.random() * Math.PI * 2, ph = (Math.random() - 0.5) * Math.PI;
        pos[i * 3] = Math.cos(th) * Math.cos(ph) * rr;
        pos[i * 3 + 1] = Math.sin(ph) * rr * 0.6;
        pos[i * 3 + 2] = Math.sin(th) * Math.cos(ph) * rr - 3;
      }
      const sparkGeo = new THREE.BufferGeometry();
      sparkGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      const sparkMat = new THREE.PointsMaterial({ color: "#ff8fa3", size: 0.05, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false });
      const sparks = new THREE.Points(sparkGeo, sparkMat);
      scene.add(sparks);

      scene.add(new THREE.AmbientLight(0xffffff, 0.5));
      const key = new THREE.PointLight(bright, 70, 30); key.position.set(4, 4, 6); scene.add(key);
      const fill = new THREE.PointLight(0xffffff, 25, 30); fill.position.set(-4, 2, 5); scene.add(fill);
      const rimLight = new THREE.PointLight(deep, 60, 30); rimLight.position.set(-5, -3, -4); scene.add(rimLight);

      const resize = () => {
        const w = host.clientWidth, hh = host.clientHeight;
        if (!w || !hh) return;
        renderer.setSize(w, hh, false);
        camera.aspect = w / hh;
        camera.updateProjectionMatrix();
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(host);

      const pointer = { x: 0, y: 0 };
      const onMove = (e: PointerEvent) => {
        pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
        pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
      };
      window.addEventListener("pointermove", onMove, { passive: true });

      const onAccent = (e: Event) => {
        const c = (e as CustomEvent<string>).detail;
        if (c) accentTarget.set(c);
      };
      window.addEventListener("laal:npm-accent", onAccent);

      let scrollP = 0;
      const readScroll = () => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        scrollP = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      };
      readScroll();
      window.addEventListener("scroll", readScroll, { passive: true });

      let visible = true;
      const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; });
      io.observe(host);

      const clock = new THREE.Clock();
      let raf = 0;
      let intro = 0;
      let sp = scrollP; // smoothed scroll
      const tick = () => {
        raf = requestAnimationFrame(tick);
        if (!visible || document.hidden) return;
        const t = clock.getElapsedTime();
        const speed = reduced ? 0.1 : 1;
        intro = Math.min(1, intro + (reduced ? 1 : 0.012));
        const ease = 1 - Math.pow(1 - intro, 4);
        sp += (scrollP - sp) * (reduced ? 1 : 0.07);

        accent.lerp(accentTarget, 0.05);
        haloMat.color.copy(accent);
        ringMat.color.copy(accent);
        frameMat.emissive.copy(ruby).lerp(accent, 0.45);
        key.color.copy(accent);

        // Intro: frame flies in from one side, core from the other, both spinning into place
        frame.position.set((1 - ease) * -6, (1 - ease) * 2, (1 - ease) * -4);
        frame.rotation.set((1 - ease) * 1.5, (1 - ease) * -2.5, 0);

        // Scroll: the core slides out of the block (peaks mid-page) and twists
        const eject = Math.sin(Math.min(1, sp * 1.6) * Math.PI);
        core.position.set((1 - ease) * 6, (1 - ease) * -2, (1 - ease) * 4 + eject * 1.6);
        core.rotation.set((1 - ease) * -1.5, (1 - ease) * 2.5, eject * 0.35);
        coreMat.emissiveIntensity = 0.55 + eject * 0.6;

        // Whole mark: a slow idle sway, plus a full turn and a half over the page
        const idle = reduced ? 0 : Math.sin(t * 0.6) * 0.18;
        logo.rotation.y += ((sp * Math.PI * 3 + idle + pointer.x * 0.35) - logo.rotation.y) * 0.08;
        logo.rotation.x += ((-0.12 + pointer.y * 0.25 + Math.sin(sp * Math.PI * 2) * 0.3) - logo.rotation.x) * 0.08;
        logo.position.y = reduced ? 0 : Math.sin(t * 1.1) * 0.08;
        const sc = (0.6 + ease * 0.4) * (1 - Math.sin(sp * Math.PI) * 0.12);
        logo.scale.setScalar(sc);

        ring.rotation.set(Math.PI / 2.4 + Math.sin(t * 0.3) * 0.1, t * 0.2 * speed + sp * 4, 0);
        ring2.rotation.set(Math.PI / 1.9, -t * 0.15 * speed - sp * 3, 0.3);
        ring.scale.setScalar(ease); ring2.scale.setScalar(ease);
        halo.scale.setScalar(0.8 + Math.sin(t * 1.4) * 0.05 + eject * 0.25);

        // Cubes orbit; mid-scroll they burst out and snap back by the end of the page
        const burst = Math.sin(sp * Math.PI) * 2.2;
        cubes.forEach((c) => {
          const a = c.a + t * c.s * speed + sp * 2;
          c.m.position.set(
            Math.cos(a) * c.r + c.dir.x * burst,
            c.y + Math.sin(t * 0.9 + c.a) * 0.2 + c.dir.y * burst,
            Math.sin(a) * c.r + c.dir.z * burst,
          );
          c.m.rotation.x = t * c.spin * speed + c.a + sp * 6;
          c.m.rotation.y = t * 0.5 * speed + sp * 4;
          c.m.scale.setScalar(ease);
        });

        sparks.rotation.y = t * 0.03 * speed + sp * 1.2;
        sparkMat.opacity = 0.35 + ease * 0.4;

        camera.position.x += (pointer.x * 0.8 - camera.position.x) * 0.04;
        camera.position.z = 11 - Math.sin(sp * Math.PI) * 1.2;
        camera.lookAt(0, 0, 0);
        renderer.domElement.style.opacity = String(ease);
        renderer.render(scene, camera);
      };
      tick();

      cleanup = () => {
        cancelAnimationFrame(raf);
        ro.disconnect();
        io.disconnect();
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("scroll", readScroll);
        window.removeEventListener("laal:npm-accent", onAccent);
        scene.traverse((o) => {
          const m = o as { geometry?: { dispose(): void }; material?: { dispose(): void } | { dispose(): void }[] };
          m.geometry?.dispose();
          if (Array.isArray(m.material)) m.material.forEach((x) => x.dispose());
          else m.material?.dispose();
        });
        renderer.dispose();
        renderer.domElement.remove();
      };
    })();

    return () => { disposed = true; cleanup(); };
  }, []);

  return (
    <div ref={hostRef} aria-hidden="true" className="dc-npm-scene relative aspect-square w-full">
      {/* CSS npm mark while three.js loads, in lite mode, or without WebGL */}
      <div className="dc-npm-fallback absolute inset-0 grid place-items-center">
        <svg viewBox="0 0 24 24" className="dc-npm-fallback-logo h-1/2 w-1/2" aria-hidden="true">
          <path fill="#C8102E" d="M1.763 0C.786 0 0 .786 0 1.763v20.474C0 23.214.786 24 1.763 24h20.474c.977 0 1.763-.786 1.763-1.763V1.763C24 .786 23.214 0 22.237 0zM5.13 5.323l13.837.019-.009 13.836h-3.464l.01-10.382h-3.456L12.04 19.17H5.113z" />
        </svg>
      </div>
    </div>
  );
}
