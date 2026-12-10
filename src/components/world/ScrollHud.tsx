"use client";

import { useEffect, useRef, useState } from "react";

export const SCENES = [
  { id: "home", label: "Spawn" },
  { id: "about", label: "Behind the code" },
  { id: "skills", label: "Toolkit" },
  { id: "projects", label: "Mission select" },
  { id: "experience", label: "Journey" },
  { id: "contact", label: "Final destination" },
] as const;

/**
 * Game-style progress HUD. It duplicates the primary navigation, so it is hidden from
 * assistive technology and kept out of the tab order.
 */
export function ScrollHud() {
  const bar = useRef<HTMLSpanElement>(null);
  const mobileBar = useRef<HTMLSpanElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const p = Math.min(1, Math.max(0, window.scrollY / max));
      if (bar.current) bar.current.style.transform = `scaleY(${p})`;
      if (mobileBar.current) mobileBar.current.style.transform = `scaleX(${p})`;
      const mid = window.innerHeight * 0.5;
      let idx = 0;
      SCENES.forEach((s, i) => {
        const el = document.getElementById(s.id);
        if (el && el.getBoundingClientRect().top <= mid) idx = i;
      });
      setActive(idx);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const current = SCENES[active];

  return (
    <div aria-hidden="true" className="print:hidden">
      {/* Mobile: thin progress line under the header. */}
      <span className="fixed inset-x-0 top-16 z-40 h-px bg-white/10 lg:hidden">
        <span ref={mobileBar} className="block h-full origin-left scale-x-0 bg-white" />
      </span>

      {/* Desktop: scene rail on the right edge. */}
      <div className="fixed right-6 top-1/2 z-40 hidden -translate-y-1/2 items-center gap-4 lg:flex xl:right-8">
        <ol className="flex flex-col items-end gap-3.5">
          {SCENES.map((s, i) => (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                tabIndex={-1}
                className="group flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.2em]"
              >
                <span
                  className="translate-x-1 text-white opacity-0 transition-all duration-500 group-hover:translate-x-0 group-hover:opacity-100"
                >
                  {s.label}
                </span>
                <span className={`transition-colors duration-500 ${i === active ? "text-white" : "text-subtle group-hover:text-white"}`}>
                  {String(i + 1).padStart(2, "0")}
                </span>
              </a>
            </li>
          ))}
        </ol>
        <span className="relative h-44 w-px bg-white/15">
          <span ref={bar} className="absolute inset-0 origin-top scale-y-0 bg-white" />
        </span>
      </div>

      {/* Desktop: current scene readout, bottom left. */}
      <p className="fixed bottom-6 left-8 z-40 hidden font-mono text-[10px] uppercase tracking-[0.24em] text-muted min-[1700px]:block">
        <span className="text-white">Scene {String(active + 1).padStart(2, "0")}</span>
        <span className="mx-2 inline-block h-px w-6 bg-white/30 align-middle" />
        {current.label}
      </p>
    </div>
  );
}
