import type { Metadata } from "next";
import { SceneSpawn } from "@/components/scenes/SceneSpawn";
import { SceneAbout } from "@/components/scenes/SceneAbout";
import { SceneSkills } from "@/components/scenes/SceneSkills";
import { SceneProjects } from "@/components/scenes/SceneProjects";
import { SceneJourney } from "@/components/scenes/SceneJourney";
import { SceneContact } from "@/components/scenes/SceneContact";
import { HERO_TAGLINE } from "@/components/scenes/copy";
import { Testimonials } from "@/components/Testimonials";
import { World } from "@/components/world/World";
import { jsonLdScript, personJsonLd, websiteJsonLd } from "@/lib/jsonld";
import { pageMetadata } from "@/lib/metadata";
import { missionVisuals } from "@/lib/missions";
import { journey } from "@/lib/journey";
import { PROFILE } from "@/data/profile";

export const metadata: Metadata = pageMetadata({
  title: `${PROFILE.name} | ${PROFILE.title}`,
  absoluteTitle: true,
  description: `${PROFILE.name} is a full-stack developer based in Japan who builds business websites and the admin systems behind them, using Next.js, React, TypeScript and Supabase.`,
  path: "/",
});

// The home page is a single scroll-driven journey through six scenes. All content is
// server-rendered HTML; <World> adds the 3D scene behind it when the device supports it.
export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript([personJsonLd, websiteJsonLd])} />
      <div aria-hidden="true" className="spawn-loader">
        <div className="flex flex-col items-center gap-5">
          <span className="font-mono text-[10px] uppercase tracking-[0.4em] text-white/60">Entering</span>
          <span className="spawn-loader__bar" />
        </div>
      </div>
      <World
        copy={{ name: PROFILE.name, title: PROFILE.title, tagline: HERO_TAGLINE, prompt: "> scroll to enter" }}
        missions={missionVisuals}
        journeyNodes={journey.length}
      />
      <SceneSpawn />
      <SceneAbout />
      <SceneSkills />
      <SceneProjects />
      <SceneJourney />
      <Testimonials />
      <SceneContact />
    </>
  );
}
