import { EDUCATION, EMPLOYMENT, TRANSFERABLE_SKILLS } from "@/data/experience";
import { LANGUAGES } from "@/data/profile";
import { getProject } from "@/lib/projects";

// A single chronological timeline assembled from the existing education, employment,
// language and project data. Nothing here is new information: every entry points
// back to a confirmed record in src/data/.

export type JourneyEntry = {
  when: string;
  kind: "Education" | "Employment" | "Language" | "Milestone";
  title: string;
  subtitle: string;
  detail?: string;
  bullets?: string[];
  tags?: string[];
  href?: string;
  current?: boolean;
  sort: number;
};

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

/** Sort key from the first date in a period string, e.g. "Mar 2025 – Present" → 2025.17. */
function startOf(period: string) {
  const m = /([A-Za-z]{3})[a-z]*\s+(\d{4})/.exec(period);
  if (m) {
    const month = MONTHS.indexOf(m[1].toLowerCase());
    return Number(m[2]) + (month >= 0 ? month / 12 : 0);
  }
  const y = /(\d{4})/.exec(period);
  return y ? Number(y[1]) : 0;
}

const entries: JourneyEntry[] = [];

for (const e of EDUCATION) {
  entries.push({
    when: e.period,
    kind: "Education",
    title: e.institution,
    subtitle: e.program,
    detail: e.location,
    current: e.status === "current",
    sort: startOf(e.period),
  });
}

for (const job of EMPLOYMENT) {
  job.roles.forEach((role, i) => {
    entries.push({
      when: role.period,
      kind: "Employment",
      title: job.organization,
      subtitle: role.title,
      detail: role.detail,
      bullets: role.responsibilities,
      // Transferable strengths are listed once, on the earliest role.
      tags: i === job.roles.length - 1 ? TRANSFERABLE_SKILLS : undefined,
      current: /present/i.test(role.period),
      sort: startOf(role.period),
    });
  });
}

const english = LANGUAGES.find((l) => l.name === "English");
if (english?.detail) {
  entries.push({
    when: english.detail,
    kind: "Language",
    title: english.name,
    subtitle: english.level,
    sort: startOf(english.detail),
  });
}

// Project milestones with a confirmed public date.
const floral = getProject("floral-roots-decor");
if (floral?.statusNote && /\d{4}/.test(floral.statusNote)) {
  entries.push({
    when: floral.statusNote.replace(/^Handed over\s+/i, ""),
    kind: "Milestone",
    title: floral.name,
    subtitle: "Website and admin system handed over to the client",
    href: `/projects/${floral.slug}`,
    sort: startOf(floral.statusNote) + 0.001,
  });
}

export const journey = entries.sort((a, b) => a.sort - b.sort);
