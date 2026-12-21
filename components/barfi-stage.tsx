'use client'

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { liteMode } from "@/lib/lite";

type Move = "wave" | "dance" | "cheer" | "think";
type Labels = { moves: Record<Move, string>; tapHint: string; loading: string; alt: string; play: string; load3d: string };
type Api = { play(name: string, once?: boolean): void; random(prefix: string): void };

const MOVES: Move[] = ["wave", "dance", "cheer", "think"];
const noop = () => () => {};

/**
 * Barfi's real rigged 3D model (the same GLB the app uses), playing its own animation clips.
 * Buttons pick a move; tapping Barfi plays a random celebration. Renders only while on screen;
 * the still picture shows while three.js loads, and stays when WebGL is unavailable.
 */
export function BarfiStage({ labels }: { labels: Labels }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const api = useRef<Api | null>(null);
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState<Move>("wave");
  // On a weak connection the 1.4 MB model waits for a tap; elsewhere it loads right away.
  const lite = useSyncExternalStore(noop, liteMode, () => false);
  const [asked, setAsked] = useState(false);
  const load = !lite || asked;

  useEffect(() => {
    const host = hostRef.current;
    if (!host || !load) return;
    let disposed = false;
    let cleanup = () => {};

    (async () => {
      try {
        const THREE = await import("three");
        const { GLTFLoader } = await import("three/examples/jsm/loaders/GLTFLoader.js");
        const { MeshoptDecoder } = await import("three/examples/jsm/libs/meshopt_decoder.module.js");
        if (disposed) return;
        const gltf = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync("/3d/barfi.glb");
        if (disposed) return;

        const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.setClearColor(0x000000, 0);
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.domElement.className = "lc-barfi3d-canvas";
        host.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        scene.add(new THREE.HemisphereLight(0xffffff, 0xb8c4d8, 2.2));
        const sun = new THREE.DirectionalLight(0xffffff, 2);
        sun.position.set(2, 4, 3);
        scene.add(sun);
        const rim = new THREE.DirectionalLight(0xff3b5c, 1.4);
        rim.position.set(-3, 2, -3);
        scene.add(rim);

        const model = gltf.scene;
        scene.add(model);
        const mixer = new THREE.AnimationMixer(model);
        const clips = new Map(gltf.animations.map((c) => [c.name, c]));
        const idles = gltf.animations.filter((c) => c.name.startsWith("idle_"));

        // Frame from the posed (idle) bounds, not the T-pose
        const rest = idles[0] ?? gltf.animations[0];
        if (rest) { mixer.clipAction(rest).play(); mixer.update(0); }
        model.updateMatrixWorld(true);
        const box = new THREE.Box3().setFromObject(model, true);
        mixer.stopAllAction();
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());
        const camera = new THREE.PerspectiveCamera(30, 1, 0.01, 100);
        const fit = () => {
          const half = (camera.fov * Math.PI) / 360;
          const tall = size.y * 1.1, wide = size.x * 1.5;
          const need = Math.max(tall, wide / Math.max(0.3, camera.aspect)) * 1.08;
          const dist = need / 2 / Math.tan(half) + size.z * 0.3;
          camera.position.set(center.x, center.y + size.y * 0.04, center.z + dist);
          camera.lookAt(center.x, center.y, center.z);
          camera.updateProjectionMatrix();
        };
        const resize = () => {
          const w = Math.max(1, host.clientWidth), h = Math.max(1, host.clientHeight);
          renderer.setSize(w, h, false);
          camera.aspect = w / h;
          fit();
        };
        resize();
        const ro = new ResizeObserver(resize);
        ro.observe(host);

        let current: InstanceType<typeof THREE.AnimationAction> | null = null;
        const play = (name: string, once = true) => {
          const clip = clips.get(name);
          if (!clip) return;
          const next = mixer.clipAction(clip);
          next.reset();
          next.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat, once ? 1 : Infinity);
          next.clampWhenFinished = once;
          next.timeScale = calm ? 0.7 : 1;
          next.play();
          if (current && current !== next) current.crossFadeTo(next, 0.3, false);
          current = next;
        };
        // A move that plays once settles back into a breathing idle
        mixer.addEventListener("finished", (e) => {
          const done = (e as unknown as { action: typeof current }).action;
          if (done !== current || !idles.length) return;
          play(idles[Math.floor(Math.random() * idles.length)].name, false);
        });
        const random = (prefix: string) => {
          const options = gltf.animations.filter((c) => c.name.startsWith(prefix + "_"));
          if (options.length) play(options[Math.floor(Math.random() * options.length)].name);
        };
        api.current = { play, random };
        random("wave");

        // Turn a little toward the pointer
        const target = { x: 0 };
        const onMove = (e: PointerEvent) => { target.x = (e.clientX / window.innerWidth) * 2 - 1; };
        window.addEventListener("pointermove", onMove, { passive: true });

        let visible = true;
        const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; });
        io.observe(host);

        const clock = new THREE.Clock();
        let raf = 0;
        const tick = () => {
          raf = requestAnimationFrame(tick);
          const dt = Math.min(0.05, clock.getDelta());
          if (!visible || document.hidden) return;
          mixer.update(dt);
          model.rotation.y += (target.x * 0.35 - model.rotation.y) * 0.05;
          renderer.render(scene, camera);
        };
        tick();
        setReady(true);

        cleanup = () => {
          cancelAnimationFrame(raf);
          ro.disconnect();
          io.disconnect();
          window.removeEventListener("pointermove", onMove);
          mixer.stopAllAction();
          scene.traverse((o) => {
            const m = o as { geometry?: { dispose(): void }; material?: { dispose(): void } | { dispose(): void }[] };
            m.geometry?.dispose();
            if (Array.isArray(m.material)) m.material.forEach((x) => x.dispose());
            else m.material?.dispose();
          });
          renderer.dispose();
          renderer.domElement.remove();
          api.current = null;
        };
      } catch {
        // No WebGL or the model failed to load: the still picture stays.
      }
    })();

    return () => { disposed = true; cleanup(); };
  }, [load]);

  const choose = (m: Move) => { setActive(m); api.current?.random(m); };
  const tap = () => api.current?.random(Math.random() < 0.5 ? "celebrate" : "cheer");

  return (
    <div className="relative mx-auto w-full max-w-[520px]">
      <div className="lc-barfi3d relative aspect-[4/5] w-full" data-ready={ready ? "1" : "0"}>
        <div className="lc-barfi3d-floor absolute left-1/2 bottom-[6%] h-[18%] w-[70%] -translate-x-1/2 rounded-[50%]" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/barfi-wave.webp" alt={labels.alt} width={420} height={374}
          className="lc-barfi3d-still absolute inset-x-[10%] bottom-[10%] w-[80%] object-contain" />
        <div ref={hostRef} onClick={tap} className="absolute inset-0 cursor-pointer" role="presentation" />
        {!load ? (
          <button type="button" onClick={() => setAsked(true)}
            className="lc-barfi3d-load absolute left-1/2 top-[4%] -translate-x-1/2 rounded-full border border-white/20 bg-[#160B0D]/90 px-4 py-2 text-[11px] font-extrabold text-[#FED1DA]">
            {labels.load3d}
          </button>
        ) : (
          <span className="lc-barfi3d-hint pointer-events-none absolute left-1/2 top-[4%] -translate-x-1/2 rounded-full border border-white/15 bg-[#160B0D]/70 px-4 py-1.5 text-[11px] font-bold text-[#FED1DA] backdrop-blur">
            {ready ? labels.tapHint : labels.loading}
          </span>
        )}
      </div>
      <div role="group" aria-label={labels.play} className="mt-4 grid grid-cols-4 gap-2 rounded-2xl border border-white/10 bg-white/[.03] p-1.5 backdrop-blur">
        {MOVES.map((m) => (
          <button key={m} type="button" onClick={() => choose(m)} disabled={!ready} aria-pressed={active === m}
            className={`rounded-xl px-2 py-2.5 text-xs font-extrabold transition disabled:opacity-50 ${active === m ? "bg-gradient-to-l from-[#C8102E] to-[#e40e27] text-white" : "text-[#BCA5A9] hover:text-white"}`}>
            {labels.moves[m]}
          </button>
        ))}
      </div>
    </div>
  );
}
