'use client'

import { useEffect, useRef } from "react";
import { liteMode } from "@/lib/lite";

/**
 * Interactive WebGL scene behind the hero logo: a glowing crystal,
 * orbiting rings and a drifting particle field that follow the cursor.
 * three.js is loaded lazily so it never blocks the first paint.
 */
export function HeroScene() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || liteMode()) return; // weak connection or small device: the CSS look stays
    let disposed = false;
    let cleanup = () => {};

    (async () => {
      const THREE = await import("three");
      if (disposed) return;

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      let renderer: InstanceType<typeof THREE.WebGLRenderer>;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
      } catch {
        return; // No WebGL: the CSS glow behind the logo still shows.
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, window.innerWidth < 768 ? 1.5 : 2));
      renderer.setClearColor(0x000000, 0);
      renderer.domElement.className = "dc-scene-canvas";
      host.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
      camera.position.set(0, 0, 9);

      const blue = new THREE.Color("#C8102E");
      const cyan = new THREE.Color("#FF3B5C");
      const violet = new THREE.Color("#7D0A24");

      const world = new THREE.Group();
      scene.add(world);

      // Crystal core
      const core = new THREE.Group();
      world.add(core);
      const coreGeo = new THREE.IcosahedronGeometry(2.05, 1);
      const coreMat = new THREE.MeshStandardMaterial({
        color: "#3f0b14", emissive: blue, emissiveIntensity: 0.35, metalness: 0.6, roughness: 0.25,
        transparent: true, opacity: 0.38, flatShading: true,
      });
      core.add(new THREE.Mesh(coreGeo, coreMat));
      const wire = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(2.12, 1)),
        new THREE.LineBasicMaterial({ color: cyan, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending }),
      );
      core.add(wire);
      const outerWire = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(2.9, 0)),
        new THREE.LineBasicMaterial({ color: violet, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending }),
      );
      world.add(outerWire);

      // Vertex sparks on the crystal
      const sparkGeo = new THREE.BufferGeometry();
      sparkGeo.setAttribute("position", coreGeo.getAttribute("position").clone());
      const sparks = new THREE.Points(sparkGeo, new THREE.PointsMaterial({
        color: cyan, size: 0.09, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false,
      }));
      core.add(sparks);

      // Orbit rings
      const rings: { mesh: InstanceType<typeof THREE.Mesh>; speed: number }[] = [];
      const ringDefs = [
        { r: 3.35, color: cyan, tilt: [1.2, 0.25, 0], speed: 0.18, op: 0.55 },
        { r: 3.75, color: violet, tilt: [0.4, -0.9, 0.3], speed: -0.12, op: 0.45 },
        { r: 4.15, color: blue, tilt: [-0.6, 0.6, 0.9], speed: 0.08, op: 0.35 },
      ];
      for (const d of ringDefs) {
        const mesh = new THREE.Mesh(
          new THREE.TorusGeometry(d.r, 0.012, 8, 220),
          new THREE.MeshBasicMaterial({ color: d.color, transparent: true, opacity: d.op, blending: THREE.AdditiveBlending }),
        );
        mesh.rotation.set(d.tilt[0], d.tilt[1], d.tilt[2]);
        // a bright satellite riding each ring
        const sat = new THREE.Mesh(
          new THREE.SphereGeometry(0.07, 16, 16),
          new THREE.MeshBasicMaterial({ color: d.color }),
        );
        sat.position.set(d.r, 0, 0);
        mesh.add(sat);
        world.add(mesh);
        rings.push({ mesh, speed: d.speed });
      }

      // Particle nebula
      const count = window.innerWidth < 640 ? 900 : 1800;
      const pos = new Float32Array(count * 3);
      const col = new Float32Array(count * 3);
      const palette = [blue, cyan, violet];
      for (let i = 0; i < count; i++) {
        const r = 4.6 + Math.random() * 6;
        const th = Math.random() * Math.PI * 2;
        const ph = Math.acos(2 * Math.random() - 1);
        pos[i * 3] = r * Math.sin(ph) * Math.cos(th);
        pos[i * 3 + 1] = r * Math.sin(ph) * Math.sin(th) * 0.7;
        pos[i * 3 + 2] = r * Math.cos(ph);
        const c = palette[i % 3];
        col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
      }
      const dustGeo = new THREE.BufferGeometry();
      dustGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      dustGeo.setAttribute("color", new THREE.BufferAttribute(col, 3));
      const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({
        size: 0.035, vertexColors: true, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false,
      }));
      scene.add(dust);

      // Lights
      scene.add(new THREE.AmbientLight(0xffffff, 0.35));
      const l1 = new THREE.PointLight(cyan, 40, 30); l1.position.set(5, 4, 6); scene.add(l1);
      const l2 = new THREE.PointLight(violet, 40, 30); l2.position.set(-6, -3, 4); scene.add(l2);

      // Sizing
      const resize = () => {
        const w = host.clientWidth, h = host.clientHeight;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(host);

      // Cursor + scroll
      const target = { x: 0, y: 0 };
      const onMove = (e: PointerEvent) => {
        target.x = (e.clientX / window.innerWidth) * 2 - 1;
        target.y = (e.clientY / window.innerHeight) * 2 - 1;
      };
      window.addEventListener("pointermove", onMove, { passive: true });

      // Only render while visible
      let visible = true;
      const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; }, { threshold: 0 });
      io.observe(host);

      const clock = new THREE.Clock();
      let raf = 0;
      let intro = 0;
      const tick = () => {
        raf = requestAnimationFrame(tick);
        if (!visible || document.hidden) return;
        const t = clock.getElapsedTime();
        const speed = reduced ? 0.15 : 1;
        intro = Math.min(1, intro + 0.012);
        const ease = 1 - Math.pow(1 - intro, 3);

        world.scale.setScalar(0.6 + 0.4 * ease);
        core.rotation.y = t * 0.25 * speed;
        core.rotation.x = Math.sin(t * 0.3) * 0.25;
        outerWire.rotation.y = -t * 0.12 * speed;
        outerWire.rotation.z = t * 0.06 * speed;
        coreMat.emissiveIntensity = 0.3 + Math.sin(t * 1.6) * 0.12;
        for (const r of rings) r.mesh.rotation.z += r.speed * 0.016 * speed;
        dust.rotation.y = t * 0.03 * speed;
        dust.rotation.x = Math.sin(t * 0.1) * 0.05;

        const scrollFade = Math.max(0, 1 - window.scrollY / (window.innerHeight * 0.9));
        world.position.y = (1 - scrollFade) * 1.6 + Math.sin(t * 0.8) * 0.12;

        world.rotation.y += ((target.x * 0.45) - world.rotation.y) * 0.05;
        world.rotation.x += ((target.y * 0.3) - world.rotation.x) * 0.05;
        camera.position.x += (-target.x * 0.6 - camera.position.x) * 0.04;
        camera.position.y += (target.y * 0.4 - camera.position.y) * 0.04;
        camera.lookAt(0, 0, 0);
        renderer.domElement.style.opacity = String(ease * (0.35 + 0.65 * scrollFade));
        renderer.render(scene, camera);
      };
      tick();

      cleanup = () => {
        cancelAnimationFrame(raf);
        ro.disconnect();
        io.disconnect();
        window.removeEventListener("pointermove", onMove);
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

  return <div ref={hostRef} aria-hidden="true" className="dc-scene pointer-events-none absolute inset-[-18%] -z-[1]" />;
}
