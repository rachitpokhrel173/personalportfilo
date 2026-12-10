import type { Project } from "@/types/content";
import { coverImage, getProject, publishedProjects } from "@/lib/projects";

// The home page's "Mission select" order. Every other published project is listed
// as a side mission, so nothing from the archive disappears from the home page.
const MAIN_MISSIONS = [
  "discovery-pathway",
  "floral-roots-decor",
  "nagarkot-network",
  "japanese-mastery",
  "gp-pathway-crm",
  "vyapar-erp",
  "rizz-app",
];

export const mainMissions: Project[] = MAIN_MISSIONS.map((slug) => getProject(slug)).filter(
  (p): p is Project => p !== undefined,
);

export const sideMissions: Project[] = publishedProjects.filter((p) => !MAIN_MISSIONS.includes(p.slug));

/** What the 3D scene needs to show each mission's screen. */
export const missionVisuals = mainMissions.map((p) => {
  const cover = coverImage(p);
  return {
    slug: p.slug,
    src: cover?.src ?? null,
    width: cover?.width ?? 16,
    height: cover?.height ?? 10,
  };
});
