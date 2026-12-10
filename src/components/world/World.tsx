"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { world } from "./state";
import type { MissionVisual } from "./MissionScreens";
import type { ScreenCopy } from "./textures";
import { ScrollHud } from "./ScrollHud";
import { Cursor } from "./Cursor";
import { Choreography } from "./Choreography";

// three.js and the scene are only downloaded when the device can use them.
const WorldCanvas = dynamic(() => import("./WorldCanvas"), { ssr: false });

type Mode = "pending" | "3d" | "lite" | "off";

function detectMode(): Mode {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return "off";
  const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
  if (nav.connection?.saveData) return "off";
  if (nav.deviceMemory !== undefined && nav.deviceMemory <= 2) return "off";
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
    if (!gl) return "off";
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    return "off";
  }
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const small = window.innerWidth < 768;
  return coarse || small ? "lite" : "3d";
}

export function World({
  copy,
  missions,
  journeyNodes,
}: {
  copy: ScreenCopy;
  missions: MissionVisual[];
  journeyNodes: number;
}) {
  const [mode, setMode] = useState<Mode>("pending");

  // Decide after the page is idle so the 3D scene never competes with first paint.
  useEffect(() => {
    const decide = () => setMode(detectMode());
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(decide, { timeout: 900 });
      return () => window.cancelIdleCallback(id);
    }
    const id = setTimeout(decide, 200);
    return () => clearTimeout(id);
  }, []);

  // Pointer, hovered and active mission: shared with the scene through `world`.
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      world.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      world.pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    const missionOf = (e: Event) => (e.target as Element | null)?.closest<HTMLElement>("[data-mission]")?.dataset.mission ?? null;
    const onOver = (e: Event) => {
      world.hovered = missionOf(e);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerover", onOver);
    document.addEventListener("focusin", onOver);

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const slug = (entry.target as HTMLElement).dataset.mission ?? null;
          if (entry.isIntersecting) world.active = slug;
          else if (world.active === slug) world.active = null;
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    document.querySelectorAll("article[data-mission]").forEach((el) => observer.observe(el));

    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("focusin", onOver);
      observer.disconnect();
      world.hovered = world.active = null;
    };
  }, []);

  useEffect(
    () => () => {
      delete document.documentElement.dataset.world;
    },
    [],
  );

  const running = mode === "3d" || mode === "lite";

  return (
    <>
      {running && (
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10">
          <WorldCanvas
            copy={copy}
            missions={missions}
            journeyNodes={journeyNodes}
            lite={mode === "lite"}
            onReady={() => {
              document.documentElement.dataset.world = "on";
            }}
            onFail={() => {
              delete document.documentElement.dataset.world;
              setMode("off");
            }}
          />
        </div>
      )}
      {mode === "off" && (
        <div aria-hidden="true" className="bg-grid pointer-events-none fixed inset-0 -z-10 opacity-40" />
      )}
      <ScrollHud />
      <Cursor />
      <Choreography />
    </>
  );
}
