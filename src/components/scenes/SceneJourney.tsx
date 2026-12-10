import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { journey } from "@/lib/journey";
import { publishedProjects } from "@/lib/projects";
import { SceneLabel, SceneTitle } from "./SceneHeading";

/* Scene 05: the journey. Employment and education are kept on the timeline; the
   development work is listed separately so the two are never confused. */
export function SceneJourney() {
  return (
    <section id="experience" aria-labelledby="journey-heading" className="relative">
      {/* Older links to /#education land here too. */}
      <span id="education" aria-hidden="true" className="absolute top-0" />

      <div data-station="journey-start" className="container-page pt-28 sm:pt-40">
        <div className="max-w-3xl">
          <SceneLabel index="05">My journey</SceneLabel>
          <SceneTitle id="journey-heading" text="The journey so far." className="text-[clamp(3rem,10vw,9rem)]" />
          <p data-fade className="mt-8 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
            Education, employment and milestones in order. My employment so far has been in student
            counseling and documentation; my development work is listed separately so the two are never
            confused.
          </p>
        </div>
      </div>

      <div className="container-page py-20">
        <ol data-journey className="relative ml-1 max-w-3xl">
          <span aria-hidden="true" className="absolute bottom-2 left-0 top-2 w-px bg-white/12" />
          <span
            aria-hidden="true"
            data-journey-line
            className="absolute bottom-2 left-0 top-2 w-px origin-top bg-white"
          />
          {journey.map((entry, i) => (
            <li key={`${entry.title}-${entry.when}-${i}`} data-journey-item className="relative pb-14 pl-10 last:pb-0 sm:pl-14">
              <span
                aria-hidden="true"
                className={`absolute -left-[4px] top-1.5 size-[9px] rotate-45 border ${
                  entry.current ? "border-white bg-white" : "border-white/60 bg-black"
                }`}
              />
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10px] uppercase tracking-[0.22em]">
                <span className="text-white">{entry.when}</span>
                <span aria-hidden="true" className="text-subtle">/</span>
                <span className="text-subtle">{entry.kind}</span>
                {entry.current && (
                  <span className="border border-white/40 px-1.5 py-0.5 text-[9px] text-white">Current</span>
                )}
              </p>
              <h3 className="mt-3 text-2xl font-bold tracking-[-0.03em] sm:text-3xl">
                {entry.href ? (
                  <Link href={entry.href} className="group inline-flex items-center gap-3 hover:text-white/80">
                    {entry.title}
                    <ArrowRight size={20} aria-hidden="true" className="transition-transform group-hover:translate-x-1" />
                  </Link>
                ) : (
                  entry.title
                )}
              </h3>
              <p className="mt-1.5 text-base text-white/85">{entry.subtitle}</p>
              {entry.detail && <p className="text-sm text-subtle">{entry.detail}</p>}
              {entry.bullets && (
                <ul className="mt-4 space-y-1.5 text-sm leading-relaxed text-muted">
                  {entry.bullets.map((b) => (
                    <li key={b} className="flex gap-3">
                      <span aria-hidden="true" className="mt-2.5 h-px w-3 shrink-0 bg-white/30" />
                      {b}
                    </li>
                  ))}
                </ul>
              )}
              {entry.tags && (
                <ul aria-label="Transferable strengths" className="mt-5 flex flex-wrap gap-1.5">
                  {entry.tags.map((t) => (
                    <li key={t} className="border border-line px-2 py-1 font-mono text-[10px] text-muted">
                      {t}
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ol>
      </div>

      <div data-station="journey-end" className="container-page pb-28 sm:pb-40">
        <div className="max-w-3xl border-t border-line pt-10">
          <p className="eyebrow">Alongside: independent development</p>
          <p data-fade className="mt-5 text-2xl font-bold tracking-[-0.03em] sm:text-3xl">
            {publishedProjects.length} published projects, built for businesses, as a team member, as an
            academic project and for myself.
          </p>
          <ul data-stagger className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm">
            {publishedProjects.map((p) => (
              <li key={p.slug}>
                <Link
                  href={`/projects/${p.slug}`}
                  className="text-muted underline decoration-white/20 underline-offset-4 transition-colors hover:text-white hover:decoration-white"
                >
                  {p.name}
                </Link>
              </li>
            ))}
          </ul>
          <Link
            href="/resume"
            className="mt-10 inline-flex min-h-11 items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-muted transition-colors hover:text-white"
          >
            View the full resume
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
