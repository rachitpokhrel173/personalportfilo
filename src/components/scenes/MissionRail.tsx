"use client";

import { useEffect, useState } from "react";

/** Sticky mission list for desktop: shows which mission is in view and jumps to any of them. */
export function MissionRail({ missions }: { missions: { slug: string; name: string }[] }) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive((entry.target as HTMLElement).dataset.mission ?? null);
        }
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    missions.forEach((m) => {
      const el = document.getElementById(`mission-${m.slug}`);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [missions]);

  return (
    <nav aria-label="Missions" className="sticky top-28">
      <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-subtle">Select mission</p>
      <ol className="mt-5 border-l border-line">
        {missions.map((m, i) => {
          const current = m.slug === active;
          return (
            <li key={m.slug}>
              <a
                href={`#mission-${m.slug}`}
                aria-current={current ? "location" : undefined}
                data-mission={m.slug}
                className={`-ml-px flex items-baseline gap-3 border-l py-2 pl-4 text-sm transition-colors duration-300 ${
                  current ? "border-white text-white" : "border-transparent text-muted hover:text-white"
                }`}
              >
                <span className="font-mono text-[10px] tracking-[0.2em] text-subtle">
                  {String(i + 1).padStart(2, "0")}
                </span>
                {m.name}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
