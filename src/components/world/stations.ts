import { missionZ } from "./state";

// Camera "stations". Each DOM element with a `data-station` attribute maps to one of
// these; the camera rig interpolates between stations as the page scrolls, so the
// 3D journey always matches the content on screen.

export type Vec3 = [number, number, number];
export type Station = { pos: Vec3; look: Vec3 };

export const WORLD = {
  floorY: -1.4,
  laptop: [0, 0, 0] as Vec3,
  corridorZ: -20,
  skillsZ: -38,
  sideZ: -106,
  journeyZ: -122,
  journeyHalfWidth: 13,
  portalZ: -152,
};

/** Screen position of mission `i`; screens alternate sides on narrow screens too. */
export function missionScreen(i: number, narrow: boolean): Vec3 {
  return [narrow ? 0 : 2.3, 1.05, missionZ(i)];
}

export function station(key: string, narrow: boolean): Station | null {
  const n = narrow;
  if (key.startsWith("mission-")) {
    const i = Number(key.slice("mission-".length));
    if (!Number.isFinite(i)) return null;
    const [x, y, z] = missionScreen(i, n);
    return n
      ? { pos: [x, y + 0.5, z + 7.6], look: [x, y + 0.55, z] }
      : { pos: [x - 2.5, y + 0.25, z + 6.8], look: [x - 2.5, y + 0.1, z] };
  }
  switch (key) {
    case "spawn":
      return n
        ? { pos: [0, 1.35, 10.5], look: [0, 0.2, -0.6] }
        : { pos: [0, 1.2, 5.3], look: [0, 0.9, -0.7] };
    case "about":
      return n
        ? { pos: [-2.6, 2.4, 6.5], look: [0, 0.6, -1] }
        : { pos: [-3.6, 1.9, 3.6], look: [-1.1, 0.7, -0.8] };
    case "process":
      return { pos: [0, 1.3, WORLD.corridorZ + 9], look: [0, 1.3, WORLD.corridorZ - 6] };
    case "skills":
      return n
        ? { pos: [0, 1.4, WORLD.skillsZ + 10], look: [0, 1, WORLD.skillsZ] }
        : { pos: [-1.2, 1.5, WORLD.skillsZ + 8], look: [1.2, 1, WORLD.skillsZ] };
    case "side":
      return { pos: [0, 3.2, WORLD.sideZ + 9], look: [0, 0.8, WORLD.sideZ] };
    case "journey-start":
      return n
        ? { pos: [-WORLD.journeyHalfWidth + 2, 1.6, WORLD.journeyZ + 8], look: [-WORLD.journeyHalfWidth + 2, 0.6, WORLD.journeyZ] }
        : { pos: [-WORLD.journeyHalfWidth + 1, 1.8, WORLD.journeyZ + 7], look: [-WORLD.journeyHalfWidth + 4, 0.5, WORLD.journeyZ] };
    case "journey-end":
      return n
        ? { pos: [WORLD.journeyHalfWidth - 2, 1.6, WORLD.journeyZ + 8], look: [WORLD.journeyHalfWidth - 2, 0.6, WORLD.journeyZ] }
        : { pos: [WORLD.journeyHalfWidth - 3, 1.8, WORLD.journeyZ + 7], look: [WORLD.journeyHalfWidth, 0.5, WORLD.journeyZ] };
    case "contact":
      return n
        ? { pos: [0, 1.2, WORLD.portalZ + 24], look: [0, 3.2, WORLD.portalZ] }
        : { pos: [0, 1.3, WORLD.portalZ + 10], look: [0, 1.9, WORLD.portalZ] };
    default:
      return null;
  }
}

/** Where the camera starts before the opening dolly-in. */
export const INTRO_FROM: Station = { pos: [0, 3.4, 17], look: [0, 0.6, -0.7] };
