'use client'

import { useEffect, useRef } from "react";
import { liteMode } from "@/lib/lite";

/**
 * A 3D "database" icon for the datasets page: three ruby glass discs stacked like a
 * classic data cylinder, glowing rims, status lights on each layer, and small data
 * cubes orbiting it. Follows the cursor; renders only while on screen.
 * three.js loads lazily; without WebGL the CSS fallback icon stays.
 */
export function DatasetScene() {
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
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      } catch {
        return;
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setClearColor(0x000000, 0);
      renderer.domElement.className = "dc-dataset-canvas";
      host.appendChild(renderer.domElement);
      host.dataset.ready = "1";

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
      camera.position.set(0, 2.2, 10.5);
      camera.lookAt(0, 0, 0);

      const ruby = new THREE.Color("#C8102E");
      const bright = new THREE.Color("#FF3B5C");
      const deep = new THREE.Color("#7D0A24");

      const stack = new THREE.Group();
      scene.add(stack);

      // Three stacked discs
      const discs: { g: InstanceType<typeof THREE.Group>; base: number; leds: InstanceType<typeof THREE.MeshBasicMaterial>[] }[] = [];
      const R = 1.9, H = 0.82, GAP = 0.22;
      for (let i = 0; i < 3; i++) {
        const g = new THREE.Group();
        const y = (i - 1) * (H + GAP);
        g.position.y = y;

        const body = new THREE.Mesh(
          new THREE.CylinderGeometry(R, R, H, 72, 1, false),
          new THREE.MeshStandardMaterial({
            color: "#3a0a12", emissive: i === 2 ? bright : ruby, emissiveIntensity: 0.28 + i * 0.06,
            metalness: 0.55, roughness: 0.22, transparent: true, opacity: 0.9,
          }),
        );
        g.add(body);

        // Glowing rims top and bottom
        for (const s of [1, -1]) {
          const rim = new THREE.Mesh(
            new THREE.TorusGeometry(R, 0.028, 10, 120),
            new THREE.MeshBasicMaterial({ color: bright, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending }),
          );
          rim.rotation.x = Math.PI / 2;
          rim.position.y = (s * H) / 2;
          g.add(rim);
        }

        // Top face sheen on the top disc
        if (i === 2) {
          const cap = new THREE.Mesh(
            new THREE.CircleGeometry(R * 0.98, 72),
            new THREE.MeshBasicMaterial({ color: bright, transparent: true, opacity: 0.18, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }),
          );
          cap.rotation.x = -Math.PI / 2;
          cap.position.y = H / 2 + 0.001;
          g.add(cap);
          const inner = new THREE.Mesh(
            new THREE.TorusGeometry(R * 0.55, 0.018, 8, 90),
            new THREE.MeshBasicMaterial({ color: bright, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending }),
          );
          inner.rotation.x = Math.PI / 2;
          inner.position.y = H / 2 + 0.01;
          g.add(inner);
        }

        // Status lights and a "data row" line on the front of each disc
        const leds: InstanceType<typeof THREE.MeshBasicMaterial>[] = [];
        for (let k = 0; k < 3; k++) {
          const m = new THREE.MeshBasicMaterial({ color: k === 0 ? "#ffd1da" : bright });
          const led = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 14), m);
          const a = 0.55 + k * 0.26;
          led.position.set(Math.sin(a) * (R + 0.01), 0, Math.cos(a) * (R + 0.01));
          g.add(led);
          leds.push(m);
        }
        const row = new THREE.Mesh(
          new THREE.CylinderGeometry(R + 0.012, R + 0.012, 0.05, 72, 1, true, -0.9, 1.1),
          new THREE.MeshBasicMaterial({ color: deep.clone().lerp(bright, 0.5), transparent: true, opacity: 0.85, side: THREE.DoubleSide }),
        );
        row.position.y = -0.12;
        g.add(row);

        stack.add(g);
        discs.push({ g, base: y, leds });
      }

      // Orbiting data cubes
      const cubes: { m: InstanceType<typeof THREE.Mesh>; r: number; a: number; s: number; y: number }[] = [];
      for (let i = 0; i < 9; i++) {
        const size = 0.16 + (i % 3) * 0.05;
        const m = new THREE.Mesh(
          new THREE.BoxGeometry(size, size, size),
          new THREE.MeshStandardMaterial({ color: "#2a070d", emissive: i % 2 ? bright : ruby, emissiveIntensity: 0.9, metalness: 0.4, roughness: 0.3 }),
        );
        const edges = new THREE.LineSegments(
          new THREE.EdgesGeometry(m.geometry),
          new THREE.LineBasicMaterial({ color: "#ffd1da", transparent: true, opacity: 0.7 }),
        );
        m.add(edges);
        scene.add(m);
        cubes.push({ m, r: 3 + (i % 3) * 0.45, a: (i / 9) * Math.PI * 2, s: 0.25 + (i % 4) * 0.06, y: -1.4 + (i % 5) * 0.7 });
      }

      // Floor glow ring
      const halo = new THREE.Mesh(
        new THREE.RingGeometry(2.3, 3.4, 96),
        new THREE.MeshBasicMaterial({ color: ruby, transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }),
      );
      halo.rotation.x = -Math.PI / 2;
      halo.position.y = -1.95;
      scene.add(halo);

      scene.add(new THREE.AmbientLight(0xffffff, 0.45));
      const key = new THREE.PointLight(bright, 60, 30); key.position.set(4, 5, 6); scene.add(key);
      const rimLight = new THREE.PointLight(deep, 50, 30); rimLight.position.set(-5, -2, -3); scene.add(rimLight);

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

      const target = { x: 0, y: 0 };
      const onMove = (e: PointerEvent) => {
        target.x = (e.clientX / window.innerWidth) * 2 - 1;
        target.y = (e.clientY / window.innerHeight) * 2 - 1;
      };
      window.addEventListener("pointermove", onMove, { passive: true });

      let visible = true;
      const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; });
      io.observe(host);

      const clock = new THREE.Clock();
      let raf = 0;
      let intro = 0;
      const tick = () => {
        raf = requestAnimationFrame(tick);
        if (!visible || document.hidden) return;
        const t = clock.getElapsedTime();
        const sp = reduced ? 0.12 : 1;
        intro = Math.min(1, intro + (reduced ? 1 : 0.014));
        const ease = 1 - Math.pow(1 - intro, 3);

        // Discs drop in one after another, then breathe apart a little
        discs.forEach((d, i) => {
          const local = Math.min(1, Math.max(0, ease * 1.6 - i * 0.3));
          const e2 = 1 - Math.pow(1 - local, 3);
          const breathe = reduced ? 0 : Math.sin(t * 1.1 + i) * 0.04;
          d.g.position.y = d.base + (1 - e2) * 3 + (i - 1) * (0.06 + breathe);
          d.g.rotation.y = t * 0.18 * sp + i * 0.4;
          d.leds.forEach((m, k) => {
            const on = Math.sin(t * 3 * sp + i * 1.7 + k * 2.1) > 0.2;
            m.color.set(on ? (k === 0 ? "#ffd1da" : "#FF3B5C") : "#4a0c16");
          });
        });

        cubes.forEach((c) => {
          const a = c.a + t * c.s * sp;
          c.m.position.set(Math.cos(a) * c.r, c.y + Math.sin(t * 0.9 + c.a) * 0.18, Math.sin(a) * c.r);
          c.m.rotation.x = t * 0.7 * sp + c.a;
          c.m.rotation.y = t * 0.5 * sp;
          c.m.scale.setScalar(ease);
        });

        stack.rotation.z += ((-target.x * 0.12) - stack.rotation.z) * 0.05;
        stack.rotation.x += ((target.y * 0.18) - stack.rotation.x) * 0.05;
        camera.position.x += (target.x * 0.9 - camera.position.x) * 0.04;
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
    <div ref={hostRef} aria-hidden="true" className="dc-dataset-scene relative aspect-square w-full">
      {/* Fallback while three.js loads, or when WebGL is unavailable */}
      <div className="dc-dataset-fallback absolute inset-0 grid place-items-center">
        <div className="flex flex-col items-center gap-2">
          {[0, 1, 2].map((i) => (
            <span key={i} className="block h-10 w-36 rounded-[50%] border-2 border-[#FF3B5C]/50 bg-[#C8102E]/20 shadow-[0_0_30px_#C8102E55]" />
          ))}
        </div>
      </div>
    </div>
  );
}
