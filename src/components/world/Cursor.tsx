"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";

const QUERY = "(pointer: fine) and (hover: hover) and (prefers-reduced-motion: no-preference)";
function subscribe(cb: () => void) {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

/** Minimal cursor for fine pointers: a dot, and a ring that grows over interactive elements. */
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const enabled = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  );

  useEffect(() => {
    if (!enabled) return;
    const root = document.documentElement;
    root.classList.add("has-cursor");

    const pos = { x: -100, y: -100 };
    const lag = { x: -100, y: -100 };
    let over = false;
    let visible = false;
    let raf = 0;

    const onMove = (e: PointerEvent) => {
      pos.x = e.clientX;
      pos.y = e.clientY;
      if (!visible) {
        visible = true;
        lag.x = pos.x;
        lag.y = pos.y;
        if (dot.current) dot.current.style.opacity = "1";
        if (ring.current) ring.current.style.opacity = "1";
      }
      const target = e.target as Element | null;
      const interactive = !!target?.closest("a, button, [role='button'], label, summary, [data-mission]");
      const typing = !!target?.closest("input, textarea, select");
      if (interactive !== over) {
        over = interactive;
        ring.current?.classList.toggle("scale-[1.9]", over);
        ring.current?.classList.toggle("bg-white/10", over);
      }
      if (dot.current) dot.current.style.visibility = typing ? "hidden" : "visible";
      if (ring.current) ring.current.style.visibility = typing ? "hidden" : "visible";
    };
    const onLeave = () => {
      visible = false;
      if (dot.current) dot.current.style.opacity = "0";
      if (ring.current) ring.current.style.opacity = "0";
    };
    const tick = () => {
      lag.x += (pos.x - lag.x) * 0.18;
      lag.y += (pos.y - lag.y) * 0.18;
      if (dot.current) dot.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
      if (ring.current) ring.current.style.translate = `${lag.x}px ${lag.y}px`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      root.classList.remove("has-cursor");
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <div aria-hidden="true" className="pointer-events-none fixed left-0 top-0 z-[100] mix-blend-difference print:hidden">
      <div
        ref={dot}
        className="absolute -left-[3px] -top-[3px] size-1.5 rounded-full bg-white opacity-0 transition-opacity duration-300"
      />
      <div
        ref={ring}
        className="absolute -left-4 -top-4 size-8 rounded-full border border-white/70 opacity-0 transition-[opacity,scale,background-color] duration-300 ease-out"
      />
    </div>
  );
}
