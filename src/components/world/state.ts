// Mutable state shared between the DOM and the WebGL scene. It is read inside the
// render loop, so it is a plain object (no React state, no re-renders).

export type Quality = "high" | "low";

export const world = {
  /** Slug of the mission card under the pointer or focus, if any. */
  hovered: null as string | null,
  /** Slug of the mission currently centred in the viewport, if any. */
  active: null as string | null,
  /** Pointer position in normalised device coordinates (-1..1). */
  pointer: { x: 0, y: 0 },
  /** Whole-page scroll progress, 0..1. */
  progress: 0,
  /** Seconds since the scene mounted, used for the opening sequence. */
  introStart: 0,
  quality: "high" as Quality,
  /** Narrow (portrait) viewports use a different camera framing. */
  narrow: false,
};

/** Mission ids in world order; set by the scene from the server-provided list. */
export const MISSION_SPACING = 7;
export const MISSION_START_Z = -52;
export const missionZ = (i: number) => MISSION_START_Z - i * MISSION_SPACING;

/** Small deterministic PRNG (mulberry32), so scattered objects are stable between renders. */
export function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
