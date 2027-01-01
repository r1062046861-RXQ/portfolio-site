"use client";

import { useEffect, useRef } from "react";

interface DarkroomEffectsProps {
  overlayOpen: boolean;
  lensStageRef: React.RefObject<HTMLDivElement | null>;
  lensImageUrl: string;
}

export function DarkroomEffects({
  overlayOpen,
  lensStageRef,
  lensImageUrl,
}: DarkroomEffectsProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cursorLayerRef = useRef<HTMLDivElement | null>(null);
  const cursorRingRef = useRef<HTMLDivElement | null>(null);
  const overlayRef = useRef(overlayOpen);
  const lensUrlRef = useRef(lensImageUrl);

  useEffect(() => {
    overlayRef.current = overlayOpen;
    if (overlayOpen && cursorLayerRef.current) {
      cursorLayerRef.current.classList.remove("visible", "is-lens", "is-hover");
    }
  }, [overlayOpen]);

  useEffect(() => {
    lensUrlRef.current = lensImageUrl;
  }, [lensImageUrl]);

  // 1. Non-synchronous Dust Motes Canvas (24fps cinema cadence, 1x dpr for zero GPU jank)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let w = window.innerWidth;
    let h = window.innerHeight;

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w);
      canvas.height = Math.floor(h);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const count = 24;
    const motes = Array.from({ length: count }, (_, idx) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 0.8 + Math.random() * 1.4,
      vx: (Math.random() - 0.5) * 0.28,
      vy: -0.22 - Math.random() * 0.45,
      phase: Math.random() * Math.PI * 2,
      freq: 0.45 + ((idx * 17) % 13) * 0.11,
      warm: idx % 3 === 0,
    }));

    const start = performance.now();
    let lastDraw = 0;
    const render = (now: number) => {
      rafId = requestAnimationFrame(render);
      if (document.hidden || overlayRef.current) return;
      if (now - lastDraw < 42) return; // ~24fps cinema cadence
      lastDraw = now;
      ctx.clearRect(0, 0, w, h);
      const t = (now - start) * 0.001;
      for (const m of motes) {
        m.x += m.vx + Math.sin(t * m.freq + m.phase) * 0.12;
        m.y += m.vy;
        if (m.y < -12) {
          m.y = h + 12;
          m.x = Math.random() * w;
        }
        if (m.x < -12) m.x = w + 12;
        if (m.x > w + 12) m.x = -12;
        const alpha = 0.14 + 0.36 * (0.5 + 0.5 * Math.sin(t * m.freq + m.phase));
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fillStyle = m.warm
          ? `rgba(219, 134, 72, ${alpha.toFixed(3)})`
          : `rgba(234, 224, 208, ${(alpha * 0.72).toFixed(3)})`;
        ctx.fill();
      }
    };
    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  // 2. Composite Pointer + 88px Real-Time Circular Magnifying Lens + Click Star Ripple
  useEffect(() => {
    const fine =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(pointer: fine)").matches;
    if (!fine) return;

    const rootEl = document.querySelector(".dr-root");
    const layer = cursorLayerRef.current;
    const ring = cursorRingRef.current;
    if (!layer || !ring) return;

    let mx = -160;
    let my = -160;
    let rx = -160;
    let ry = -160;
    let rafId = 0;

    const onMove = (e: PointerEvent) => {
      if (overlayRef.current) {
        rootEl?.classList.remove("dr-custom-cursor");
        layer.classList.remove("visible", "is-lens", "is-hover");
        return;
      }
      rootEl?.classList.add("dr-custom-cursor");
      mx = e.clientX;
      my = e.clientY;
      layer.classList.add("visible");

      const stage = lensStageRef.current;
      let inLens = false;
      if (stage) {
        const rect = stage.getBoundingClientRect();
        if (
          e.clientX >= rect.left &&
          e.clientX <= rect.right &&
          e.clientY >= rect.top &&
          e.clientY <= rect.bottom &&
          rect.width > 120
        ) {
          inLens = true;
          const zoom = 2.05;
          const lensR = 44;
          const px = e.clientX - rect.left;
          const py = e.clientY - rect.top;
          ring.style.backgroundImage = `url("${lensUrlRef.current}")`;
          ring.style.backgroundSize = `${(rect.width * zoom).toFixed(1)}px ${(rect.height * zoom).toFixed(1)}px`;
          ring.style.backgroundPosition = `${(-(px * zoom) + lensR).toFixed(1)}px ${(-(py * zoom) + lensR).toFixed(1)}px`;
        }
      }

      if (inLens) {
        layer.classList.add("is-lens");
        layer.classList.remove("is-hover");
      } else {
        layer.classList.remove("is-lens");
        ring.style.backgroundImage = "none";
        const target = e.target as HTMLElement | null;
        const interactive = target?.closest("a, button, [role='button']");
        layer.classList.toggle("is-hover", Boolean(interactive));
      }
    };

    const onLeave = () => {
      layer.classList.remove("visible");
    };

    const onDown = (e: PointerEvent) => {
      if (overlayRef.current) return;
      const fx = document.createElement("div");
      fx.className = "dr-click-fx";
      fx.style.left = `${e.clientX}px`;
      fx.style.top = `${e.clientY}px`;
      fx.innerHTML =
        '<div class="dr-click-ripple"></div>' +
        '<svg class="dr-click-star" viewBox="0 0 24 24" fill="none">' +
        '<path d="M12 1L14.2 9.8L23 12L14.2 14.2L12 23L9.8 14.2L1 12L9.8 9.8L12 1Z" fill="#DB6F39"/>' +
        "</svg>";
      document.body.appendChild(fx);
      window.setTimeout(() => fx.remove(), 620);
    };

    const tick = () => {
      rx += (mx - rx) * 0.24;
      ry += (my - ry) * 0.24;
      layer.style.transform = `translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0)`;
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    window.addEventListener("pointerdown", onDown, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      rootEl?.classList.remove("dr-custom-cursor");
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [lensStageRef]);

  return (
    <>
      <canvas ref={canvasRef} className="dr-dust-canvas" aria-hidden="true" />
      <div ref={cursorLayerRef} className="dr-cursor-layer" aria-hidden="true">
        <div className="dr-cursor-dot" />
        <div ref={cursorRingRef} className="dr-cursor-ring" />
      </div>
    </>
  );
}
