import type { CSSProperties } from "react";
import { ArrowDownRight, Download } from "lucide-react";
import { PROFILE } from "@/data/profile";
import { SITE } from "@/lib/site";
import { ButtonLink, buttonStyles } from "@/components/ui";
import { HERO_TAGLINE } from "./copy";

const delay = (ms: number) => ({ animationDelay: `${ms}ms` }) as CSSProperties;

/* Scene 01: the spawn point. In 3D the name is shown on the laptop's screen; the
   heading below is the accessible (and 2D fallback) version of the same words. */
export function SceneSpawn() {
  return (
    <section
      id="home"
      data-station="spawn"
      aria-labelledby="hero-heading"
      className="relative flex min-h-svh flex-col overflow-hidden pt-16"
    >
      <div className="container-page relative flex flex-1 flex-col">
        <div data-hero-out>
        <p
          className="animate-rise mt-8 font-mono text-[10px] uppercase tracking-[0.3em] text-muted sm:mt-10"
          style={delay(1300)}
        >
          <span className="text-white">01</span>
          <span aria-hidden="true" className="mx-3 inline-block h-px w-8 bg-white/30 align-middle" />
          Spawn · {PROFILE.location}
        </p>
        </div>

        <div className="hero-title flex flex-1 flex-col items-center justify-center py-12 text-center">
          <h1
            id="hero-heading"
            className="display-xl animate-rise text-[clamp(3.2rem,12vw,10rem)]"
            style={delay(1350)}
          >
            {PROFILE.name}
          </h1>
          <p
            className="animate-rise mt-6 font-mono text-xs uppercase tracking-[0.4em] text-white/80 sm:text-sm"
            style={delay(1450)}
          >
            {PROFILE.title}
          </p>
          <p className="animate-rise mt-5 max-w-md text-base text-muted sm:text-lg" style={delay(1550)}>
            {HERO_TAGLINE}
          </p>
        </div>

        <div data-hero-out>
        <div
          className="animate-rise grid gap-8 pb-10 sm:pb-12 lg:grid-cols-[1fr_auto_1fr] lg:items-end"
          style={delay(2200)}
        >
          <p className="max-w-xs text-sm leading-relaxed text-muted">{PROFILE.headline}</p>

          <a
            href="#about"
            className="group order-last flex flex-col items-center gap-3 justify-self-center font-mono text-[10px] uppercase tracking-[0.3em] text-muted transition-colors hover:text-white lg:order-none"
          >
            Scroll to enter
            <span aria-hidden="true" className="relative block h-12 w-px overflow-hidden bg-white/15">
              <span className="scroll-cue absolute inset-0 bg-white" />
            </span>
          </a>

          <div className="flex flex-wrap gap-3 lg:justify-end">
            <ButtonLink href="/#projects">
              Explore missions
              <ArrowDownRight size={16} aria-hidden="true" />
            </ButtonLink>
            <a href={SITE.resumePdf} download={SITE.resumeFileName} className={buttonStyles.secondary}>
              <Download size={15} aria-hidden="true" />
              Resume
              <span className="sr-only">(PDF)</span>
            </a>
          </div>
        </div>
        </div>
      </div>
    </section>
  );
}
