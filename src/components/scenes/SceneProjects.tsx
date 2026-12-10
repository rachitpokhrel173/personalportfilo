import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { Project } from "@/types/content";
import { coverImage, hostOf } from "@/lib/projects";
import { mainMissions, sideMissions } from "@/lib/missions";
import { BrowserFrame } from "@/components/Frames";
import { ExternalLink, StatusBadge, buttonStyles } from "@/components/ui";
import { GithubIcon } from "@/components/icons";
import { MissionRail } from "./MissionRail";
import { SceneLabel, SceneTitle } from "./SceneHeading";

const MAX_TAGS = 6;

function Mission({ project, index }: { project: Project; index: number }) {
  const cover = coverImage(project);
  const extra = project.stack.length - MAX_TAGS;
  return (
    <article
      id={`mission-${project.slug}`}
      data-station={`mission-${index}`}
      data-mission={project.slug}
      aria-labelledby={`mission-${project.slug}-title`}
      className="flex scroll-mt-24 flex-col justify-center py-12 lg:min-h-svh lg:py-24"
    >
      <div data-fade className="max-w-lg border-l border-white/20 bg-black/75 py-6 pl-6 pr-6 sm:pl-8">
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10px] uppercase tracking-[0.24em] text-subtle">
          <span className="text-white">Mission {String(index + 1).padStart(2, "0")}</span>
          <span aria-hidden="true">/</span>
          {project.category}
        </p>
        <h3
          id={`mission-${project.slug}-title`}
          className="mt-5 text-4xl font-extrabold uppercase leading-[0.95] tracking-[-0.04em] sm:text-5xl"
        >
          {project.name}
        </h3>
        <div className="mt-5">
          <StatusBadge status={project.status} note={project.statusNote} />
        </div>
        <p className="mt-6 text-base leading-relaxed text-muted">{project.shortDescription}</p>

        <ul aria-label="Technologies" className="mt-6 flex flex-wrap gap-1.5">
          {project.stack.slice(0, MAX_TAGS).map((t) => (
            <li key={t} className="border border-line px-2 py-1 font-mono text-[10px] text-muted">
              {t}
            </li>
          ))}
          {extra > 0 && (
            <li className="px-2 py-1 font-mono text-[10px] text-subtle">
              +{extra}
              <span className="sr-only"> more</span>
            </li>
          )}
        </ul>

        {cover && (
          <div className="world-2d-only mt-8">
            <BrowserFrame
              image={cover}
              address={project.links.live ? hostOf(project.links.live) : undefined}
              sizes="(min-width: 1024px) 520px, 92vw"
              className="grayscale transition-[filter] duration-700 hover:grayscale-0"
            />
          </div>
        )}

        <div className="mt-8 flex flex-wrap gap-3">
          <Link href={`/projects/${project.slug}`} className={buttonStyles.primary}>
            Mission briefing
            <ArrowRight size={16} aria-hidden="true" />
            <span className="sr-only">: {project.name} case study</span>
          </Link>
          {project.links.live && (
            <ExternalLink href={project.links.live} className={buttonStyles.secondary}>
              Live demo<span className="sr-only">: {hostOf(project.links.live)}</span>
            </ExternalLink>
          )}
          {project.links.github && (
            <ExternalLink href={project.links.github} className={buttonStyles.secondary} showIcon={false}>
              <GithubIcon className="size-4" />
              GitHub
            </ExternalLink>
          )}
        </div>
      </div>
    </article>
  );
}

/* Scene 04: mission select. Each mission has its own space; scrolling moves the
   camera from screen to screen. */
export function SceneProjects() {
  return (
    <section id="projects" aria-labelledby="projects-heading" className="relative pt-28 sm:pt-40">
      <div className="container-page">
        <div className="max-w-3xl">
          <SceneLabel index="04">Mission select</SceneLabel>
          <SceneTitle id="projects-heading" text="Select a mission." className="text-[clamp(3rem,10vw,9rem)]" />
          <p data-fade className="mt-8 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
            {mainMissions.length} builds, from business websites with the admin systems behind them to
            personal web apps. Open any mission for the full briefing.
          </p>
        </div>

        <div className="mt-10 lg:mt-0 lg:grid lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-12 xl:grid-cols-[16rem_minmax(0,1fr)]">
          <div className="hidden lg:block">
            <div className="h-full pt-[40svh]">
              <MissionRail missions={mainMissions.map((p) => ({ slug: p.slug, name: p.name }))} />
            </div>
          </div>
          <div>
            {mainMissions.map((project, i) => (
              <Mission key={project.slug} project={project} index={i} />
            ))}
          </div>
        </div>

        {sideMissions.length > 0 && (
          <div data-station="side" className="py-24 sm:py-32">
            <div className="flex flex-wrap items-end justify-between gap-6 border-t border-line pt-8">
              <div>
                <p className="eyebrow">Side missions</p>
                <h3 className="mt-4 text-3xl font-bold tracking-[-0.03em] sm:text-4xl">More from the archive.</h3>
              </div>
              <Link
                href="/projects"
                className="inline-flex min-h-11 items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-muted transition-colors hover:text-white"
              >
                All projects
                <ArrowUpRight size={15} aria-hidden="true" />
              </Link>
            </div>
            <ul data-stagger className="mt-10 grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
              {sideMissions.map((p) => {
                const cover = coverImage(p);
                return (
                  <li key={p.slug} className="bg-black">
                    <Link
                      href={`/projects/${p.slug}`}
                      className="group flex h-full flex-col p-6 transition-colors duration-500 hover:bg-[#0c0c0c]"
                    >
                      {cover && (
                        <span className="relative mb-6 block aspect-[2/1] overflow-hidden border border-line bg-surface">
                          <Image
                            src={cover.src}
                            alt=""
                            fill
                            sizes="(min-width: 1024px) 380px, (min-width: 640px) 45vw, 90vw"
                            className="object-cover object-top grayscale transition-[filter,scale] duration-700 group-hover:scale-[1.02] group-hover:grayscale-0 motion-reduce:transition-none"
                          />
                        </span>
                      )}
                      <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-subtle">{p.category}</span>
                      <span className="mt-3 inline-flex items-center gap-2 text-lg font-semibold tracking-tight text-white">
                        {p.name}
                        <ArrowRight
                          size={16}
                          aria-hidden="true"
                          className="text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-white"
                        />
                      </span>
                      <span className="mt-3">
                        <StatusBadge status={p.status} note={p.statusNote} />
                      </span>
                      <span className="mt-4 text-sm leading-relaxed text-muted">{p.shortDescription}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
