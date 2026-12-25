'use client'

import { useEffect, useRef } from "react";

type Variant = "wave" | "network";

/**
 * Lightweight three.js backgrounds for sections.
 * wave: a living grid of points, like ground being built on.
 * network: a slowly turning globe of connected nodes, like a community.
 * Loads lazily when near the viewport and renders only while visible.
 */
export function BgScene({ variant, className = "" }: { variant: Variant; className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    // Light enough to run everywhere (small screens already draw fewer points); only Data Saver turns it off.
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (saveData) return;
    let cleanup = () => {};
    let started = false;
    let disposed = false;

    const start = async () => {
      started = true;
      const THREE = await import("three");
      if (disposed) return;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const small = window.innerWidth < 768;
      let renderer: InstanceType<typeof THREE.WebGLRenderer>;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: !small, alpha: true, powerPreference: "low-power" });
      } catch { return; }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.25 : 1.75));
      renderer.setClearColor(0x000000, 0);
      renderer.domElement.className = "dc-bg-canvas";
      host.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 200);
      const cyan = new THREE.Color("#FF3B5C"), blue = new THREE.Color("#C8102E"), violet = new THREE.Color("#7D0A24");
      const group = new THREE.Group();
      scene.add(group);
      let update: (t: number) => void;

      if (variant === "wave") {
        const cols = small ? 60 : 110, rows = small ? 34 : 60, gap = 0.42;
        const pos = new Float32Array(cols * rows * 3);
        const col = new Float32Array(cols * rows * 3);
        for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
          const k = (i * rows + j) * 3;
          pos[k] = (i - cols / 2) * gap; pos[k + 2] = (j - rows / 2) * gap;
          const c = blue.clone().lerp(i / cols > 0.5 ? violet : cyan, Math.abs(i / cols - 0.5) * 2);
          col[k] = c.r; col[k + 1] = c.g; col[k + 2] = c.b;
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
        geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
        const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size: small ? 0.06 : 0.05, vertexColors: true, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }));
        group.add(pts);
        camera.position.set(0, 4.2, 11);
        camera.lookAt(0, 0, 0);
        const attr = geo.getAttribute("position") as InstanceType<typeof THREE.BufferAttribute>;
        update = (t) => {
          for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
            const k = i * rows + j;
            const x = (i - cols / 2) * gap, z = (j - rows / 2) * gap;
            attr.setY(k, Math.sin(x * 0.45 + t * 0.9) * 0.55 + Math.cos(z * 0.5 + t * 0.7) * 0.45 + Math.sin((x + z) * 0.25 + t * 0.5) * 0.35);
          }
          attr.needsUpdate = true;
          group.rotation.y = Math.sin(t * 0.08) * 0.25;
        };
      } else {
        const n = small ? 140 : 260, R = 3.4;
        const nodes: InstanceType<typeof THREE.Vector3>[] = [];
        for (let i = 0; i < n; i++) {
          const y = 1 - (i / (n - 1)) * 2, r = Math.sqrt(1 - y * y), th = i * Math.PI * (3 - Math.sqrt(5));
          nodes.push(new THREE.Vector3(Math.cos(th) * r * R, y * R, Math.sin(th) * r * R));
        }
        const pGeo = new THREE.BufferGeometry().setFromPoints(nodes);
        group.add(new THREE.Points(pGeo, new THREE.PointsMaterial({ color: cyan, size: 0.07, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false })));
        const seg: number[] = [];
        for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (nodes[i].distanceTo(nodes[j]) < R * 0.42) seg.push(nodes[i].x, nodes[i].y, nodes[i].z, nodes[j].x, nodes[j].y, nodes[j].z);
        const lGeo = new THREE.BufferGeometry();
        lGeo.setAttribute("position", new THREE.Float32BufferAttribute(seg, 3));
        group.add(new THREE.LineSegments(lGeo, new THREE.LineBasicMaterial({ color: blue, transparent: true, opacity: 0.28, blending: THREE.AdditiveBlending })));
        const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(1.25, 0.03, 220, 12, 2, 3), new THREE.MeshBasicMaterial({ color: violet, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending }));
        group.add(knot);
        const halo = new THREE.Mesh(new THREE.TorusGeometry(R * 1.25, 0.01, 6, 200), new THREE.MeshBasicMaterial({ color: cyan, transparent: true, opacity: 0.35 }));
        halo.rotation.x = 1.25; group.add(halo);
        camera.position.set(0, 0, 10);
        update = (t) => {
          group.rotation.y = t * 0.12;
          group.rotation.x = Math.sin(t * 0.2) * 0.2;
          knot.rotation.z = t * 0.4; knot.rotation.x = t * 0.25;
          halo.rotation.z = -t * 0.1;
        };
      }

      const resize = () => {
        const w = host.clientWidth, h = host.clientHeight;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      };
      resize();
      const ro = new ResizeObserver(resize); ro.observe(host);
      let visible = true;
      const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
      io.observe(host);

      const clock = new THREE.Clock();
      let raf = 0, fade = 0;
      const tick = () => {
        raf = requestAnimationFrame(tick);
        if (!visible || document.hidden) return;
        const t = clock.getElapsedTime() * (reduced ? 0.15 : 1);
        fade = Math.min(1, fade + 0.02);
        renderer.domElement.style.opacity = String(fade);
        update(t);
        renderer.render(scene, camera);
      };
      tick();

      cleanup = () => {
        cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
        scene.traverse((o) => {
          const m = o as { geometry?: { dispose(): void }; material?: { dispose(): void } };
          m.geometry?.dispose(); m.material?.dispose();
        });
        renderer.dispose(); renderer.domElement.remove();
      };
    };

    const near = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !started) { near.disconnect(); start(); }
    }, { rootMargin: "300px" });
    near.observe(host);

    return () => { disposed = true; near.disconnect(); cleanup(); };
  }, [variant]);

  return <div ref={hostRef} aria-hidden="true" className={`pointer-events-none absolute inset-0 ${className}`} />;
}
