import { learning, skillGroups, type Skill } from "@/lib/skills";
import { SceneLabel, SceneTitle } from "./SceneHeading";

// The brief's five toolkit categories, mapped onto the existing evidence-linked groups
// in src/data/skills.ts (databases and deployment share one panel).
const PANELS: { title: string; groups: string[] }[] = [
  { title: "Frontend Development", groups: ["Frontend"] },
  { title: "Backend Development", groups: ["Backend"] },
  { title: "Database & Infrastructure", groups: ["Databases", "Deployment & infrastructure"] },
  { title: "Programming Languages", groups: ["Languages"] },
  { title: "Tools & Technologies", groups: ["Tools & workflow"] },
];

function Marker({ inProgress }: { inProgress: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`mt-[7px] size-[7px] shrink-0 ${inProgress ? "border border-white/70" : "bg-white"}`}
    />
  );
}

/* Scene 03: the toolkit panels fly in from depth around floating objects. */
export function SceneSkills() {
  const panels = PANELS.map((panel) => ({
    title: panel.title,
    skills: panel.groups.flatMap((label) => skillGroups.find((g) => g.label === label)?.skills ?? []) as Skill[],
  })).filter((p) => p.skills.length > 0);

  return (
    <section id="skills" data-station="skills" aria-labelledby="skills-heading" className="relative py-28 sm:py-40">
      <div className="container-page">
        <div className="max-w-3xl">
          <SceneLabel index="03">My toolkit</SceneLabel>
          <SceneTitle id="skills-heading" text="The toolkit." className="text-[clamp(3rem,10vw,9rem)]" />
          <p data-fade className="mt-8 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
            Every technology is linked to the projects that use it. No percentages, no self-ratings.
          </p>
          <div data-fade className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-xs text-muted">
            <span className="inline-flex items-center gap-2">
              <Marker inProgress={false} /> Used in live or completed projects
            </span>
            <span className="inline-flex items-center gap-2">
              <Marker inProgress /> Used only in a project still in development
            </span>
          </div>
        </div>

        <div className="skill-stage mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {panels.map((panel, i) => (
            <article
              key={panel.title}
              className="skill-panel group border border-line bg-black/75 p-6 hover:border-white/60 hover:bg-[#0c0c0c]"
            >
              <div className="flex items-baseline justify-between gap-3">
                <span className="font-mono text-[10px] tracking-[0.24em] text-subtle">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span
                  aria-hidden="true"
                  className="h-px flex-1 origin-left scale-x-50 bg-white/20 transition-transform duration-500 group-hover:scale-x-100 group-hover:bg-white/60"
                />
              </div>
              <h3 className="mt-5 text-lg font-semibold leading-tight tracking-tight">{panel.title}</h3>
              <ul className="mt-6 space-y-3">
                {panel.skills.map((skill) => (
                  <li key={skill.name} className="flex gap-3">
                    <Marker inProgress={skill.status === "in-progress"} />
                    <span className="min-w-0">
                      <span className="block text-[14px] text-white">
                        {skill.name}
                        <span className="sr-only">
                          {skill.status === "in-progress"
                            ? " (used in a project still in development)"
                            : " (used in live or completed projects)"}
                        </span>
                      </span>
                      <span className="block font-mono text-[10px] leading-relaxed text-subtle">
                        {skill.projects.map((p) => p.shortName).join(" · ")}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        {learning.length > 0 && (
          <p className="mt-8 text-sm text-muted">
            <span className="text-white">Currently learning:</span> {learning.join(", ")}
          </p>
        )}
      </div>
    </section>
  );
}
