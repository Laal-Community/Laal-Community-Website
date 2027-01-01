'use client'

import { useEffect, useRef } from "react";
import { liteMode } from "@/lib/lite";
import { ArticleArt } from "@/components/article-art";
import type { ArticleScene as SceneKey } from "@/lib/articles";

type Three = typeof import("three");
type Pointer = { x: number; y: number };
type Rig = {
  /** Seconds the intro takes. */
  intro: number;
  update: (o: { t: number; ease: number; sp: number; pointer: Pointer; speed: number; reduced: boolean; camera: InstanceType<Three["PerspectiveCamera"]> }) => void;
};

const RUBY = "#C8102E", BRIGHT = "#FF3B5C", DEEP = "#7D0A24", PINK = "#ffd1da";
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** A soft round glow, drawn once on a canvas, for halos and the floor. */
function glowTexture(THREE: Three, inner = "rgba(255,80,110,1)") {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, inner);
  grad.addColorStop(0.35, "rgba(200,16,46,.45)");
  grad.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * "infra": Afghanistan's technology infrastructure, brick by brick. A block city drops into place row by row,
 * glowing nodes rise on the tallest blocks and connect into a network with pulses of data running along it,
 * while sparks drift up. Scroll lifts the city higher and swings the camera around it.
 */
function buildInfra(THREE: Three, scene: InstanceType<Three["Scene"]>, small: boolean, textures: InstanceType<Three["Texture"]>[]): Rig {
  const N = small ? 7 : 9;
  const GAP = 0.64, SIZE = 0.52;
  const half = (N - 1) / 2;
  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  type Cell = { x: number; z: number; h: number; delay: number; phase: number };
  const cells: Cell[] = [];
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const dx = i - half, dz = j - half;
    const r = Math.hypot(dx, dz) / (half * 1.25);
    const base = Math.max(0.12, 1 - r);
    cells.push({ x: dx * GAP, z: dz * GAP, h: 0.2 + base * base * 3 + rnd() * 0.9 * base, delay: (i + j) / (2 * N - 2) + rnd() * 0.12, phase: rnd() * Math.PI * 2 });
  }

  const city = new THREE.Group();
  scene.add(city);

  const geo = new THREE.BoxGeometry(SIZE, 1, SIZE);
  geo.translate(0, 0.5, 0);
  const mat = new THREE.MeshStandardMaterial({ color: "#2a0910", metalness: 0.55, roughness: 0.32, emissive: new THREE.Color(RUBY), emissiveIntensity: 0.16 });
  const blocks = new THREE.InstancedMesh(geo, mat, cells.length);
  city.add(blocks);

  const capGeo = new THREE.BoxGeometry(SIZE * 1.02, 0.05, SIZE * 1.02);
  const capMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95 });
  const caps = new THREE.InstancedMesh(capGeo, capMat, cells.length);
  const c1 = new THREE.Color(RUBY), c2 = new THREE.Color(BRIGHT), c3 = new THREE.Color("#ff9db0");
  cells.forEach((c, i) => {
    const k = c.h / 3.6;
    caps.setColorAt(i, (k > 0.6 ? c3 : k > 0.3 ? c2 : c1).clone().multiplyScalar(0.75 + k * 0.5));
  });
  city.add(caps);

  // Floor: a soft glow and a faint grid
  const glow = glowTexture(THREE);
  textures.push(glow);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(N * GAP * 2.6, N * GAP * 2.6), new THREE.MeshBasicMaterial({ map: glow, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.01;
  city.add(floor);
  const grid = new THREE.GridHelper(N * GAP * 2.2, N * 2, BRIGHT, DEEP);
  const gridMat = grid.material as InstanceType<Three["LineBasicMaterial"]>;
  gridMat.transparent = true;
  gridMat.opacity = 0.16;
  grid.position.y = -0.02;
  city.add(grid);

  // Network nodes on the tallest blocks
  const K = small ? 6 : 9;
  const top = cells.map((c, i) => ({ c, i })).sort((a, b) => b.c.h - a.c.h).slice(0, K);
  const nodeGeo = new THREE.IcosahedronGeometry(0.085, 1);
  const nodeMat = new THREE.MeshBasicMaterial({ color: PINK });
  const haloMat = new THREE.SpriteMaterial({ map: glow, color: BRIGHT, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  const nodes = top.map(({ c, i }) => {
    const m = new THREE.Mesh(nodeGeo, nodeMat);
    const halo = new THREE.Sprite(haloMat);
    halo.scale.setScalar(0.7);
    m.add(halo);
    city.add(m);
    return { m, cell: c, idx: i };
  });
  const edges: [number, number][] = [];
  nodes.forEach((a, ai) => {
    nodes.map((b, bi) => ({ bi, d: Math.hypot(a.cell.x - b.cell.x, a.cell.z - b.cell.z) }))
      .filter((o) => o.bi !== ai).sort((p, q) => p.d - q.d).slice(0, 2)
      .forEach(({ bi }) => { if (!edges.some(([p, q]) => (p === ai && q === bi) || (p === bi && q === ai))) edges.push([ai, bi]); });
  });
  const SEG = 20;
  const linePos = new Float32Array(edges.length * SEG * 2 * 3);
  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute("position", new THREE.BufferAttribute(linePos, 3));
  const lineMat = new THREE.LineBasicMaterial({ color: "#ff6f8a", transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  city.add(new THREE.LineSegments(lineGeo, lineMat));
  const pulsePos = new Float32Array(edges.length * 2 * 3);
  const pulseGeo = new THREE.BufferGeometry();
  pulseGeo.setAttribute("position", new THREE.BufferAttribute(pulsePos, 3));
  const pulseMat = new THREE.PointsMaterial({ color: "#fff1f3", size: small ? 0.16 : 0.13, map: glow, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  city.add(new THREE.Points(pulseGeo, pulseMat));

  // Rising sparks: data going up
  const SP = small ? 70 : 140;
  const sparkPos = new Float32Array(SP * 3);
  const sparkSpeed = new Float32Array(SP);
  for (let i = 0; i < SP; i++) {
    sparkPos[i * 3] = (rnd() - 0.5) * N * GAP * 1.6;
    sparkPos[i * 3 + 1] = rnd() * 6;
    sparkPos[i * 3 + 2] = (rnd() - 0.5) * N * GAP * 1.6;
    sparkSpeed[i] = 0.2 + rnd() * 0.5;
  }
  const sparkGeo = new THREE.BufferGeometry();
  sparkGeo.setAttribute("position", new THREE.BufferAttribute(sparkPos, 3));
  const sparkMat = new THREE.PointsMaterial({ color: "#ff8fa3", size: 0.06, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  city.add(new THREE.Points(sparkGeo, sparkMat));

  const dummy = new THREE.Object3D();
  const heights = new Float32Array(cells.length);
  const drops = new Float32Array(cells.length);
  const a = new THREE.Vector3(), b = new THREE.Vector3(), mid = new THREE.Vector3(), p = new THREE.Vector3();
  const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
  const nodeY = (n: (typeof nodes)[number]) => drops[n.idx] + heights[n.idx] + 0.32;
  let last = 0;

  return {
    intro: 3.2,
    update({ t, ease, sp, pointer, speed, reduced, camera }) {
      const dt = Math.min(0.05, t - last);
      last = t;
      const grow = 1 + Math.sin(Math.min(1, sp) * Math.PI * 0.5) * 0.35;
      cells.forEach((c, i) => {
        const k = clamp01((ease * 1.6 - c.delay) / 0.45);
        const e = 1 - Math.pow(1 - k, 3);
        const breathe = reduced ? 1 : 1 + Math.sin(t * 0.9 + c.phase) * 0.05;
        heights[i] = Math.max(0.001, c.h * breathe * grow);
        drops[i] = (1 - e) * 7;
        dummy.position.set(c.x, drops[i], c.z);
        dummy.scale.set(e < 0.01 ? 0.001 : 1, heights[i], e < 0.01 ? 0.001 : 1);
        dummy.updateMatrix();
        blocks.setMatrixAt(i, dummy.matrix);
        dummy.position.y = drops[i] + heights[i] + 0.025;
        dummy.scale.set(e < 0.01 ? 0.001 : 1, 1, e < 0.01 ? 0.001 : 1);
        dummy.updateMatrix();
        caps.setMatrixAt(i, dummy.matrix);
      });
      blocks.instanceMatrix.needsUpdate = true;
      caps.instanceMatrix.needsUpdate = true;

      // The network lights up once the city has landed
      const net = clamp01((ease - 0.7) / 0.3);
      nodes.forEach((n) => {
        n.m.position.set(n.cell.x, nodeY(n), n.cell.z);
        n.m.scale.setScalar(net * (1 + (reduced ? 0 : Math.sin(t * 3 + n.idx) * 0.15)));
      });
      edges.forEach(([ai, bi], ei) => {
        const A = nodes[ai], B = nodes[bi];
        a.set(A.cell.x, nodeY(A), A.cell.z);
        b.set(B.cell.x, nodeY(B), B.cell.z);
        mid.addVectors(a, b).multiplyScalar(0.5);
        mid.y += 0.5 + a.distanceTo(b) * 0.35;
        for (let s = 0; s < SEG; s++) {
          curve.getPoint(s / SEG, p);
          const o = (ei * SEG + s) * 6;
          linePos[o] = p.x; linePos[o + 1] = p.y; linePos[o + 2] = p.z;
          curve.getPoint((s + 1) / SEG, p);
          linePos[o + 3] = p.x; linePos[o + 4] = p.y; linePos[o + 5] = p.z;
        }
        for (let k = 0; k < 2; k++) {
          const u = ((t * 0.35 * speed + ei * 0.37 + k * 0.5) % 1 + 1) % 1;
          curve.getPoint(k ? 1 - u : u, p);
          const o = (ei * 2 + k) * 3;
          pulsePos[o] = p.x; pulsePos[o + 1] = p.y; pulsePos[o + 2] = p.z;
        }
      });
      lineGeo.attributes.position.needsUpdate = true;
      pulseGeo.attributes.position.needsUpdate = true;
      lineMat.opacity = net * 0.85;
      pulseMat.opacity = net;

      for (let i = 0; i < SP; i++) {
        sparkPos[i * 3 + 1] += dt * sparkSpeed[i] * speed;
        if (sparkPos[i * 3 + 1] > 6) sparkPos[i * 3 + 1] = 0;
      }
      sparkGeo.attributes.position.needsUpdate = true;
      sparkMat.opacity = 0.2 + net * 0.45;
      mat.emissiveIntensity = 0.12 + net * 0.1 + sp * 0.2;

      // Camera circles the city; scroll swings it round and down
      const R = (small ? 14 : 13.5) + (1 - ease) * 4;
      const ang = 0.7 + t * 0.05 * speed + sp * 1.4 + pointer.x * 0.25;
      camera.position.set(Math.sin(ang) * R, 5.4 - sp * 2 - pointer.y * 0.6, Math.cos(ang) * R);
      camera.lookAt(0, 1 + sp * 0.4, 0);
    },
  };
}

/** A page with a title bar and lines of text, drawn on a canvas. */
function pageTexture(THREE: Three, accent: string) {
  const c = document.createElement("canvas");
  c.width = 192; c.height = 256;
  const g = c.getContext("2d")!;
  const r = 18;
  g.fillStyle = "rgba(28,10,14,.92)";
  g.beginPath();
  g.roundRect(4, 4, 184, 248, r);
  g.fill();
  g.strokeStyle = accent; g.lineWidth = 3; g.stroke();
  g.fillStyle = accent; g.fillRect(22, 26, 110, 14);
  g.fillStyle = "rgba(255,209,218,.5)";
  for (let i = 0; i < 9; i++) g.fillRect(22, 62 + i * 19, i % 3 === 2 ? 90 : 148, 7);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * "gem": a cut ruby (Laal means ruby: from raw stone to gem) with the pages of articles orbiting it.
 * Scroll turns the gem and spreads the pages out.
 */
function buildGem(THREE: Three, scene: InstanceType<Three["Scene"]>, small: boolean, textures: InstanceType<Three["Texture"]>[]): Rig {
  const gem = new THREE.Group();
  scene.add(gem);
  const mat = new THREE.MeshStandardMaterial({ color: "#b3102b", emissive: new THREE.Color("#5a0614"), emissiveIntensity: 0.7, metalness: 0.35, roughness: 0.12, flatShading: true });
  const crownGeo = new THREE.CylinderGeometry(0.95, 1.55, 0.55, 8, 1);
  crownGeo.translate(0, 0.275, 0);
  const pavGeo = new THREE.ConeGeometry(1.55, 1.9, 8, 1);
  pavGeo.rotateX(Math.PI);
  pavGeo.translate(0, -0.95, 0);
  const edgeMat = new THREE.LineBasicMaterial({ color: PINK, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending });
  for (const g of [crownGeo, pavGeo]) {
    const m = new THREE.Mesh(g, mat);
    m.add(new THREE.LineSegments(new THREE.EdgesGeometry(g), edgeMat));
    gem.add(m);
  }
  const glow = glowTexture(THREE);
  textures.push(glow);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: BRIGHT, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false }));
  halo.scale.setScalar(6);
  halo.position.z = -1;
  scene.add(halo);

  const ringMat = new THREE.MeshBasicMaterial({ color: BRIGHT, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.018, 8, 160), ringMat);
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(3.7, 0.01, 8, 160), ringMat);
  scene.add(ring, ring2);

  const accents = [BRIGHT, "#ff7a45", "#e8457f", "#fc9cb1", RUBY, "#ffc77a"];
  const COUNT = small ? 5 : 6;
  const pageGeo = new THREE.PlaneGeometry(0.9, 1.2);
  const pages = Array.from({ length: COUNT }, (_, i) => {
    const tex = pageTexture(THREE, accents[i % accents.length]);
    textures.push(tex);
    const m = new THREE.Mesh(pageGeo, new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide, depthWrite: false }));
    scene.add(m);
    return { m, a: (i / COUNT) * Math.PI * 2, y: ((i % 3) - 1) * 0.5 };
  });

  const SP = small ? 120 : 220;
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

  return {
    intro: 2,
    update({ t, ease, sp, pointer, speed, reduced, camera }) {
      gem.scale.setScalar(Math.max(0.001, ease) * (1 + (reduced ? 0 : Math.sin(t * 1.3) * 0.03)));
      gem.rotation.y = t * 0.35 * speed + (1 - ease) * 4 + sp * Math.PI * 2;
      gem.rotation.x = -0.25 + pointer.y * 0.2 + Math.sin(sp * Math.PI) * 0.3;
      gem.rotation.z = 0.12 + pointer.x * 0.12;
      gem.position.y = reduced ? 0 : Math.sin(t * 0.9) * 0.1;
      halo.scale.setScalar(5 + Math.sin(t * 1.4) * 0.3 + sp * 1.5);
      // Tilted orbits that spin within their own plane, so they never turn edge-on into lines
      ring.rotation.set(1.1 + Math.sin(t * 0.3) * 0.05, 0.2, t * 0.2 * speed + sp * 3);
      ring2.rotation.set(0.85, -0.35, -t * 0.15 * speed - sp * 2);
      ring.scale.setScalar(ease); ring2.scale.setScalar(ease);
      const R = 3 + (1 - ease) * 6 + sp * 1.3;
      pages.forEach((pg, i) => {
        const a = pg.a + t * 0.22 * speed + sp * 1.5;
        pg.m.position.set(Math.sin(a) * R, pg.y + (reduced ? 0 : Math.sin(t * 0.8 + i) * 0.25), Math.cos(a) * R);
        pg.m.rotation.set(Math.sin(t * 0.5 + i) * 0.12, a, Math.sin(t * 0.4 + i) * 0.08);
        (pg.m.material as InstanceType<Three["MeshBasicMaterial"]>).opacity = ease;
      });
      sparks.rotation.y = t * 0.03 * speed + sp;
      camera.position.x += (pointer.x * 0.8 - camera.position.x) * 0.05;
      camera.position.y = 0.9 - pointer.y * 0.4;
      camera.position.z = (small ? 11.5 : 10) - Math.sin(sp * Math.PI) * 1.2;
      camera.lookAt(0, 0, 0);
    },
  };
}

/**
 * The 3D scene of an article (and of the articles page). three.js loads lazily and renders only while the scene
 * is on screen; in lite mode (Data Saver, weak connection, small device) or without WebGL the CSS art stays.
 * With reduced motion the scene lands at once and barely moves. Everything is disposed on unmount.
 */
export function ArticleScene({ scene, className = "" }: { scene: SceneKey; className?: string }) {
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
      const small = window.innerWidth < 768;

      let renderer: InstanceType<typeof THREE.WebGLRenderer>;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: !small, alpha: true, powerPreference: small ? "low-power" : "default" });
      } catch {
        return;
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.5 : 2));
      renderer.setClearColor(0x000000, 0);
      renderer.domElement.className = "lc-scene-canvas";
      host.appendChild(renderer.domElement);

      const world = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 200);
      camera.position.set(0, 1, 10);
      const textures: InstanceType<typeof THREE.Texture>[] = [];
      const rig = scene === "gem" ? buildGem(THREE, world, small, textures) : buildInfra(THREE, world, small, textures);

      world.add(new THREE.AmbientLight(0xffffff, 0.45));
      const key = new THREE.PointLight(BRIGHT, 80, 40); key.position.set(5, 7, 6); world.add(key);
      const fill = new THREE.PointLight(0xffffff, 30, 40); fill.position.set(-5, 4, 5); world.add(fill);
      const rim = new THREE.PointLight(DEEP, 70, 40); rim.position.set(-4, -2, -6); world.add(rim);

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

      const pointer = { x: 0, y: 0 }, target = { x: 0, y: 0 };
      const onMove = (e: PointerEvent) => {
        target.x = (e.clientX / window.innerWidth) * 2 - 1;
        target.y = (e.clientY / window.innerHeight) * 2 - 1;
      };
      if (!reduced) window.addEventListener("pointermove", onMove, { passive: true });

      // Scroll progress of the scene itself: 0 while it sits in view, 1 once it has scrolled away.
      let scrollP = 0;
      const readScroll = () => {
        const r = host.getBoundingClientRect();
        scrollP = clamp01(-r.top / Math.max(1, r.height));
      };
      readScroll();
      window.addEventListener("scroll", readScroll, { passive: true });

      let visible = true;
      const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; });
      io.observe(host);

      const t0 = performance.now();
      let raf = 0, sp = scrollP, shown = false;
      const tick = () => {
        raf = requestAnimationFrame(tick);
        if (!visible || document.hidden) return;
        const t = (performance.now() - t0) / 1000;
        const intro = reduced ? 1 : Math.min(1, t / rig.intro);
        const ease = 1 - Math.pow(1 - intro, 3);
        sp += (scrollP - sp) * (reduced ? 1 : 0.08);
        pointer.x += (target.x - pointer.x) * 0.05;
        pointer.y += (target.y - pointer.y) * 0.05;
        rig.update({ t, ease, sp, pointer, speed: reduced ? 0.1 : 1, reduced, camera });
        renderer.render(world, camera);
        if (!shown) { shown = true; host.dataset.ready = "1"; }
      };
      tick();

      cleanup = () => {
        cancelAnimationFrame(raf);
        ro.disconnect();
        io.disconnect();
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("scroll", readScroll);
        world.traverse((o) => {
          const m = o as { geometry?: { dispose(): void }; material?: { dispose(): void } | { dispose(): void }[] };
          m.geometry?.dispose();
          if (Array.isArray(m.material)) m.material.forEach((x) => x.dispose());
          else m.material?.dispose();
        });
        textures.forEach((tx) => tx.dispose());
        renderer.dispose();
        renderer.domElement.remove();
        delete host.dataset.ready;
      };
    })();

    return () => { disposed = true; cleanup(); };
  }, [scene]);

  return (
    <div ref={hostRef} aria-hidden="true" className={`lc-scene relative ${className}`}>
      <div className="lc-scene-fallback absolute inset-0 grid place-items-center">
        <ArticleArt scene={scene} className="lc-art-lg" />
      </div>
    </div>
  );
}
