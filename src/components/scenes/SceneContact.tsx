import { Download, Mail, MapPin } from "lucide-react";
import { PROFILE } from "@/data/profile";
import { SITE } from "@/lib/site";
import { ContactForm } from "@/components/ContactForm";
import { GithubIcon, LinkedinIcon } from "@/components/icons";
import { SceneLabel, SplitWords } from "./SceneHeading";

const AUDIENCES = [
  { who: "Recruiters & hiring teams", what: "Full-stack and web developer opportunities." },
  { who: "Businesses", what: "Websites, booking and inquiry flows, admin dashboards." },
  { who: "Collaborators", what: "Web projects where a full-stack developer can help." },
];

const row =
  "group flex min-h-14 items-center justify-between gap-4 border-b border-line py-4 text-white transition-colors hover:border-white";

/* Scene 06: the final destination, in front of the portal. */
export function SceneContact() {
  return (
    <section
      id="contact"
      data-station="contact"
      aria-labelledby="contact-heading"
      className="relative pb-24 pt-28 sm:pb-32 sm:pt-40"
    >
      <div className="container-page">
        <div className="mx-auto max-w-5xl text-center">
          <div className="flex justify-center">
            <SceneLabel index="06">Final destination</SceneLabel>
          </div>
          <h2 id="contact-heading" data-split className="display-xl mt-8 text-[clamp(2.8rem,9vw,8.5rem)]">
            <SplitWords text="Let’s build something great." />
          </h2>
          <p data-fade className="mx-auto mt-8 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
            Whether you are hiring, need a website or system for your business, or want to collaborate, send me
            a message and I’ll reply by email.
          </p>
        </div>

        <div className="mt-20 grid gap-12 lg:mt-28 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
          <div data-fade>
            <ul className="border-t border-line bg-black/75 text-sm">
              <li>
                <a href={`mailto:${PROFILE.email}`} className={row}>
                  <span className="flex items-center gap-4">
                    <Mail size={17} aria-hidden="true" className="text-muted group-hover:text-white" />
                    {PROFILE.email}
                  </span>
                  <span aria-hidden="true" className="font-mono text-[10px] uppercase tracking-[0.2em] text-subtle">
                    Email
                  </span>
                </a>
              </li>
              <li>
                <a href={PROFILE.github} target="_blank" rel="noopener noreferrer" className={row}>
                  <span className="flex items-center gap-4">
                    <GithubIcon className="size-[17px] text-muted group-hover:text-white" />
                    github.com/{PROFILE.githubHandle}
                    <span className="sr-only">(opens in a new tab)</span>
                  </span>
                  <span aria-hidden="true" className="font-mono text-[10px] uppercase tracking-[0.2em] text-subtle">
                    GitHub
                  </span>
                </a>
              </li>
              {PROFILE.linkedin && (
                <li>
                  <a href={PROFILE.linkedin} target="_blank" rel="noopener noreferrer" className={row}>
                    <span className="flex items-center gap-4">
                      <LinkedinIcon className="size-[17px] text-muted group-hover:text-white" />
                      LinkedIn
                      <span className="sr-only">(opens in a new tab)</span>
                    </span>
                    <span aria-hidden="true" className="font-mono text-[10px] uppercase tracking-[0.2em] text-subtle">
                      LinkedIn
                    </span>
                  </a>
                </li>
              )}
              <li>
                <a href={SITE.resumePdf} download={SITE.resumeFileName} className={row}>
                  <span className="flex items-center gap-4">
                    <Download size={17} aria-hidden="true" className="text-muted group-hover:text-white" />
                    Download resume
                    <span className="sr-only">(PDF)</span>
                  </span>
                  <span aria-hidden="true" className="font-mono text-[10px] uppercase tracking-[0.2em] text-subtle">
                    PDF
                  </span>
                </a>
              </li>
              <li className="flex min-h-14 items-center gap-4 border-b border-line py-4 text-white">
                <MapPin size={17} aria-hidden="true" className="text-muted" />
                {PROFILE.location}
              </li>
            </ul>

            <dl className="mt-12 space-y-5 bg-black/60 py-2">
              {AUDIENCES.map((a) => (
                <div key={a.who} className="border-l border-white/30 pl-4">
                  <dt className="text-sm font-medium text-white">{a.who}</dt>
                  <dd className="mt-0.5 text-sm text-muted">{a.what}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div data-fade>
            <ContactForm />
          </div>
        </div>
      </div>
    </section>
  );
}
