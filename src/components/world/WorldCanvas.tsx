"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { CameraRig } from "./CameraRig";
import { Dust, Floor, Lights, StudioEnvironment } from "./Environment";
import { Laptop } from "./Laptop";
import { Corridor, JourneyLine, Portal, SkillField } from "./Landmarks";
import { MissionScreens, type MissionVisual } from "./MissionScreens";
import { INTRO_FROM } from "./stations";
import { world, type Quality } from "./state";
import { makeRadialTexture, makeShaftTexture, type ScreenCopy } from "./textures";

export type WorldCanvasProps = {
  copy: ScreenCopy;
  missions: MissionVisual[];
  journeyNodes: number;
  lite: boolean;
  onReady: () => void;
  onFail: () => void;
};

/** Drops to low quality if the first seconds render slowly. */
function AdaptiveQuality({ onChange }: { onChange: (q: Quality) => void }) {
  const samples = useRef<number[]>([]);
  const done = useRef(false);
  const setDpr = useThree((s) => s.setDpr);
  useFrame((state, delta) => {
    if (done.current) return;
    const t = state.clock.elapsedTime;
    if (t < 1.5) return; // ignore start-up hitches
    samples.current.push(delta);
    if (samples.current.length >= 90) {
      const sorted = [...samples.current].sort((a, b) => a - b);
      const median = sorted[Math.floor(sorted.length / 2)];
      done.current = true;
      if (median > 1 / 40) {
        setDpr(1);
        onChange("low");
      }
    }
  });
  return null;
}

function Ready({ onReady }: { onReady: () => void }) {
  const fired = useRef(false);
  useFrame((state) => {
    if (fired.current) return;
    fired.current = true;
    world.introStart = state.clock.elapsedTime;
    onReady();
  });
  return null;
}

function Scene({ copy, missions, journeyNodes, lite, onReady }: Omit<WorldCanvasProps, "onFail">) {
  const [quality, setQuality] = useState<Quality>(lite ? "low" : "high");
  const textures = useMemo(() => ({ radial: makeRadialTexture(), shaft: makeShaftTexture() }), []);
  useEffect(() => () => Object.values(textures).forEach((t) => t.dispose()), [textures]);
  useEffect(() => {
    world.quality = quality;
  }, [quality]);
  const high = quality === "high";

  return (
    <>
      <color attach="background" args={["#000000"]} />
      <fog attach="fog" args={["#000000", 7, 36]} />
      <StudioEnvironment />
      <Lights />
      <Floor reflective={high} />
      <Dust count={lite ? 260 : 900} />
      <Laptop copy={copy} radial={textures.radial} />
      <Corridor />
      <SkillField count={lite ? 14 : 34} />
      <MissionScreens missions={missions} radial={textures.radial} />
      <JourneyLine nodes={journeyNodes} />
      <Portal radial={textures.radial} shaft={textures.shaft} />
      <CameraRig parallax={!lite} />
      {!lite && <AdaptiveQuality onChange={setQuality} />}
      <Ready onReady={onReady} />
    </>
  );
}

export default function WorldCanvas({ onFail, lite, ...props }: WorldCanvasProps) {
  return (
    <Canvas
      aria-hidden="true"
      dpr={lite ? 1 : [1, 1.6]}
      gl={{ antialias: !lite, alpha: false, powerPreference: "high-performance", stencil: false }}
      camera={{ fov: 40, near: 0.1, far: 90, position: INTRO_FROM.pos }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
        gl.domElement.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          onFail();
        });
      }}
      style={{ position: "absolute", inset: 0 }}
    >
      <Scene lite={lite} {...props} />
    </Canvas>
  );
}
