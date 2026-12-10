import Image from "next/image";
import { PROFILE } from "@/data/profile";
import { PROCESS } from "@/data/process";
import { SceneLabel, SceneTitle } from "./SceneHeading";

const FACTS = [
  { label: "Based in", value: PROFILE.location },
  { label: "From", value: PROFILE.origin },
  { label: "Studying", value: "Japanese, ISI Language School (Osaka)" },
  { label: "Focus", value: PROFILE.focus.join(" · ") },
];

/* Scene 02: the camera moves past the workstation and into the world. */
export function SceneAbout() {
  const [lead, ...rest] = PROFILE.about;
  return (
    <section id="about" aria-labelledby="about-heading" className="relative">
      <div data-station="about" className="container-page relative py-28 sm:py-40">
        <div aria-hidden="true" className="scrim-left pointer-events-none absolute inset-y-0 left-0 -z-10 w-full lg:w-[70%]" />
        <SceneLabel index="02">Enter the world</SceneLabel>
        <SceneTitle id="about-heading" text="Behind the code." className="text-[clamp(3rem,10vw,9rem)]" />

        <div className="mt-16 grid gap-12 lg:mt-24 lg:max-w-[62%] lg:grid-cols-[180px_1fr] lg:gap-12">
          <div data-fade className="relative aspect-[4/5] w-40 overflow-hidden border border-line lg:w-full">
            <Image
              src="/images/about.webp"
              alt="Portrait of Rachit Pokhrel"
              fill
              sizes="(min-width: 1024px) 180px, 160px"
              className="object-cover grayscale"
            />
          </div>
          <div>
            <p data-fade className="text-xl leading-snug text-white sm:text-2xl">
              {lead}
            </p>
            <div data-stagger className="mt-8 space-y-5 text-base leading-relaxed text-muted">
              {rest.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </div>
        </div>

        <dl data-stagger className="mt-16 grid border-t border-line sm:grid-cols-2 lg:max-w-[62%] lg:grid-cols-4">
          {FACTS.map((fact) => (
            <div key={fact.label} className="border-b border-line py-5 pr-6">
              <dt className="font-mono text-[10px] uppercase tracking-[0.24em] text-subtle">{fact.label}</dt>
              <dd className="mt-2 text-sm text-white">{fact.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      {/* The corridor of light: how I work, one gate per step. */}
      <div data-station="process" className="container-page relative py-28 sm:py-36">
        <div className="max-w-2xl">
          <p className="eyebrow" data-fade>
            How I work
          </p>
          <h3 data-fade className="mt-5 text-3xl font-bold tracking-[-0.03em] sm:text-5xl">
            Five steps, each tied to real work.
          </h3>
        </div>
        <ol data-stagger className="mt-14 grid border-l border-t border-line bg-black/70 md:grid-cols-2 lg:grid-cols-5">
          {PROCESS.map((step, i) => (
            <li key={step.title} className="flex flex-col border-b border-r border-line p-6">
              <span className="font-mono text-xs text-white">{String(i + 1).padStart(2, "0")}</span>
              <h4 className="mt-8 text-lg font-semibold leading-snug tracking-tight">{step.title}</h4>
              <p className="mt-3 text-sm leading-relaxed text-muted">{step.body}</p>
              <p className="mt-auto pt-6 text-xs leading-relaxed text-subtle">
                <span className="block border-t border-line pt-4 font-mono uppercase tracking-[0.18em] text-muted">
                  In practice
                </span>
                <span className="mt-1.5 block">{step.evidence}</span>
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
