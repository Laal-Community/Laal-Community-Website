'use client'

import { useEffect, useRef } from "react";
import { liteMode } from "@/lib/lite";

const PIXEL_WOFF2 = "/fonts/LaalPixel-Regular.woff2";

/**
 * The 3D mark for the /fonts page: the word «لعل» set in Laal Pixel, read pixel by pixel from the
 * real font and built from glowing ruby cubes, with Laal's red underline beneath it.
 * The cubes fly in from a cloud, scroll pulls them apart and puts them back, the pointer tilts it.
 * three.js loads lazily and renders only while visible; without WebGL (or in lite mode) the CSS word stays.
 */
export function FontScene() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || liteMode()) return;
    let disposed = false;
    let cleanup = () => {};

    (async () => {
      // Read the word's pixels from Laal Pixel itself (browser shaping joins the letters).
      let cells: [number, number][] = [];
      try {
        const face = new FontFace("Laal Pixel Scene", `url(${PIXEL_WOFF2})`);
        await face.load();
        document.fonts.add(face);
        const c = document.createElement("canvas");
        c.width = 80; c.height = 24;
        const g = c.getContext("2d", { willReadFrequently: true })!;
        g.font = `12px "Laal Pixel Scene"`;
        g.direction = "rtl";
        g.textAlign = "center";
        g.textBaseline = "alphabetic";
        g.fillStyle = "#fff";
        g.fillText("لعل", 40, 16);
        const d = g.getImageData(0, 0, c.width, c.height).data;
        for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 110) cells.push([x, y]);
      } catch {
        cells = [];
      }
      if (disposed || cells.length < 8) return;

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
      renderer.domElement.className = "dc-font-canvas";
      host.appendChild(renderer.domElement);
      host.dataset.ready = "1";

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
      camera.position.set(0, 0.4, 12);

      const ruby = new THREE.Color("#C8102E");
      const bright = new THREE.Color("#FF3B5C");
      const deep = new THREE.Color("#7D0A24");

      // Centre the word and size it to about 4.8 units wide.
      const xs = cells.map((p) => p[0]), ys = cells.map((p) => p[1]);
      const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
      const U = 4.8 / (maxX - minX + 1);
      const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
      const N = cells.length;

      const word = new THREE.Group();
      scene.add(word);

      const box = new THREE.BoxGeometry(U * 0.9, U * 0.9, U * 0.9);
      const mat = new THREE.MeshStandardMaterial({ color: "#a80d26", emissive: ruby, emissiveIntensity: 0.5, metalness: 0.45, roughness: 0.28 });
      const mesh = new THREE.InstancedMesh(box, mat, N);
      word.add(mesh);
      const lit = new THREE.Color("#ffd1da");
      const home: InstanceType<typeof THREE.Vector3>[] = [];
      const from: InstanceType<typeof THREE.Vector3>[] = [];
      const spinAxis: InstanceType<typeof THREE.Vector3>[] = [];
      cells.forEach(([x, y], i) => {
        home.push(new THREE.Vector3((cx - x) * -U, (cy - y) * U, 0));
        const r = 6 + Math.random() * 5, a = Math.random() * Math.PI * 2, b = (Math.random() - 0.5) * Math.PI;
        from.push(new THREE.Vector3(Math.cos(a) * Math.cos(b) * r, Math.sin(b) * r, Math.sin(a) * Math.cos(b) * r));
        spinAxis.push(new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize());
        mesh.setColorAt(i, (i * 7) % 5 === 0 ? lit : new THREE.Color("#ffffff"));
      });
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;

      // Laal's red underline, drawn as a row of small pixels under the word.
      const lineCount = Math.round((maxX - minX + 1) * 1.1);
      const lineGeo = new THREE.BoxGeometry(U * 0.8, U * 0.35, U * 0.5);
      const lineMat = new THREE.MeshStandardMaterial({ color: "#ff3b5c", emissive: bright, emissiveIntensity: 1.4, roughness: 0.4 });
      const line = new THREE.InstancedMesh(lineGeo, lineMat, lineCount);
      word.add(line);
      const lineY = (cy - maxY) * U - U * 1.6;
      const m4 = new THREE.Matrix4();
      const q = new THREE.Quaternion();
      const v = new THREE.Vector3();
      const sc = new THREE.Vector3(1, 1, 1);

      // Halo, rings and sparks, as on the other pages
      const haloMat = new THREE.MeshBasicMaterial({ color: bright, transparent: true, opacity: 0.14, blending: THREE.AdditiveBlending, depthWrite: false });
      const halo = new THREE.Mesh(new THREE.CircleGeometry(3.8, 64), haloMat);
      halo.position.z = -2;
      scene.add(halo);
      const ringMat = new THREE.MeshBasicMaterial({ color: bright, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(3.5, 0.018, 8, 160), ringMat);
      scene.add(ring);
      const ring2 = new THREE.Mesh(new THREE.TorusGeometry(3.95, 0.01, 8, 160), ringMat);
      scene.add(ring2);

      const SP = 240;
      const pos = new Float32Array(SP * 3);
      for (let i = 0; i < SP; i++) {
        const rr = 4 + Math.random() * 6, th = Math.random() * Math.PI * 2, ph = (Math.random() - 0.5) * Math.PI;
        pos[i * 3] = Math.cos(th) * Math.cos(ph) * rr;
        pos[i * 3 + 1] = Math.sin(ph) * rr * 0.6;
        pos[i * 3 + 2] = Math.sin(th) * Math.cos(ph) * rr - 3;
      }
      const sparkGeo = new THREE.BufferGeometry();
      sparkGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      const sparkMat = new THREE.PointsMaterial({ color: "#ff8fa3", size: 0.05, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false });
      const sparks = new THREE.Points(sparkGeo, sparkMat);
      scene.add(sparks);

      scene.add(new THREE.AmbientLight(0xffffff, 0.55));
      const key = new THREE.PointLight(bright, 70, 30); key.position.set(4, 4, 6); scene.add(key);
      const fill = new THREE.PointLight(0xffffff, 28, 30); fill.position.set(-4, 2, 5); scene.add(fill);
      const rim = new THREE.PointLight(deep, 60, 30); rim.position.set(-5, -3, -4); scene.add(rim);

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

      const pointer = { x: 0, y: 0 };
      const onMove = (e: PointerEvent) => {
        pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
        pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
      };
      window.addEventListener("pointermove", onMove, { passive: true });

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
      let sp = scrollP;
      const tick = () => {
        raf = requestAnimationFrame(tick);
        if (!visible || document.hidden) return;
        const t = clock.getElapsedTime();
        const speed = reduced ? 0.1 : 1;
        const intro = reduced ? 1 : Math.min(1, t / 2.2);
        sp += (scrollP - sp) * (reduced ? 1 : 0.07);
        const burst = Math.sin(Math.min(1, sp * 1.4) * Math.PI); // 0 → 1 → 0 over the page

        for (let i = 0; i < N; i++) {
          // Each cube lands on its own beat, so the word builds from right to left like writing.
          const delay = (home[i].x / 6 + 0.5) * -0.35 + 0.35;
          const k = Math.min(1, Math.max(0, (intro - delay * 0.6) / 0.55));
          const e = 1 - Math.pow(1 - k, 3);
          v.copy(from[i]).lerp(home[i], e);
          v.addScaledVector(spinAxis[i], burst * 1.6);
          v.z += burst * (i % 3 - 1) * 0.6;
          if (!reduced) v.y += Math.sin(t * 2 + home[i].x * 2) * 0.03;
          q.setFromAxisAngle(spinAxis[i], (1 - e) * 4 + burst * 2.5);
          m4.compose(v, q, sc.setScalar(0.3 + e * 0.7));
          mesh.setMatrixAt(i, m4);
        }
        mesh.instanceMatrix.needsUpdate = true;

        // The underline draws itself once the word is in, and wobbles like a spell-check squiggle.
        const draw = Math.min(1, Math.max(0, (intro - 0.7) / 0.3));
        for (let i = 0; i < lineCount; i++) {
          const x = ((lineCount - 1) / 2 - i) * U;
          const on = i / lineCount < draw ? 1 : 0;
          v.set(x, lineY + Math.sin(i * 1.3 + t * 3 * speed) * U * 0.35, 0.1);
          q.identity();
          m4.compose(v, q, sc.setScalar(Math.max(0.0001, on * (1 - burst * 0.6))));
          line.setMatrixAt(i, m4);
        }
        line.instanceMatrix.needsUpdate = true;

        const idle = reduced ? 0 : Math.sin(t * 0.5) * 0.35;
        word.rotation.y += ((idle + pointer.x * 0.45 + sp * Math.PI * 2) - word.rotation.y) * 0.07;
        word.rotation.x += ((-0.1 + pointer.y * 0.25) - word.rotation.x) * 0.07;
        word.position.y = reduced ? 0 : Math.sin(t * 1.1) * 0.08;
        mat.emissiveIntensity = 0.45 + burst * 0.5 + Math.sin(t * 2) * 0.05;

        ring.rotation.set(Math.PI / 2.4 + Math.sin(t * 0.3) * 0.1, t * 0.2 * speed + sp * 4, 0);
        ring2.rotation.set(Math.PI / 1.9, -t * 0.15 * speed - sp * 3, 0.3);
        ring.scale.setScalar(intro); ring2.scale.setScalar(intro);
        halo.scale.setScalar(0.8 + Math.sin(t * 1.4) * 0.05 + burst * 0.2);
        sparks.rotation.y = t * 0.03 * speed + sp * 1.2;

        camera.position.x += (pointer.x * 0.8 - camera.position.x) * 0.04;
        camera.position.z = 12 - burst * 1.5;
        camera.lookAt(0, 0, 0);
        renderer.domElement.style.opacity = String(Math.min(1, intro * 2));
        renderer.render(scene, camera);
      };
      tick();

      cleanup = () => {
        cancelAnimationFrame(raf);
        ro.disconnect();
        io.disconnect();
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("scroll", readScroll);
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
    <div ref={hostRef} aria-hidden="true" className="dc-font-scene relative aspect-square w-full">
      {/* The word in Laal Pixel while three.js loads, in lite mode, or without WebGL */}
      <div className="dc-font-fallback absolute inset-0 grid place-items-center">
        <span className="dc-font-fallback-word" style={{ fontFamily: '"Laal Pixel", sans-serif' }}>لعل</span>
      </div>
    </div>
  );
}
