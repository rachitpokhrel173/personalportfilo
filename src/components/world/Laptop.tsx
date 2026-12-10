"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { drawLaptopScreen, type ScreenCopy } from "./textures";
import { world } from "./state";
import { WORLD } from "./stations";

const KEY_COLS = 14;
const KEY_ROWS = 5;

// A minimalist floating laptop, modelled from primitives (no model download).
export function Laptop({ copy, radial }: { copy: ScreenCopy; radial: THREE.Texture }) {
  const group = useRef<THREE.Group>(null);
  const caret = useRef<THREE.Mesh>(null);
  const screenLight = useRef<THREE.PointLight>(null);
  const shadow = useRef<THREE.Mesh>(null);

  const geo = useMemo(
    () => ({
      base: new RoundedBoxGeometry(3.2, 0.1, 2.2, 3, 0.045),
      lid: new RoundedBoxGeometry(3.2, 2.08, 0.06, 3, 0.03),
      key: new THREE.BoxGeometry(0.17, 0.022, 0.15),
    }),
    [],
  );

  const mats = useMemo(
    () => ({
      shell: new THREE.MeshStandardMaterial({ color: "#2a2a2a", metalness: 0.85, roughness: 0.32 }),
      deck: new THREE.MeshStandardMaterial({ color: "#121212", metalness: 0.4, roughness: 0.6 }),
      key: new THREE.MeshStandardMaterial({ color: "#060606", metalness: 0.2, roughness: 0.75 }),
      pad: new THREE.MeshStandardMaterial({ color: "#1c1c1c", metalness: 0.5, roughness: 0.35 }),
    }),
    [],
  );

  // Screen texture: drawn on a canvas so it uses the site's own fonts.
  const screen = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 1600;
    canvas.height = 1000;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    const material = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, transparent: true, opacity: 0 });
    return { canvas, ctx: canvas.getContext("2d")!, tex, material };
  }, []);
  const revealRef = useRef(-1);
  const fontsReady = useRef(false);

  useEffect(() => {
    let cancelled = false;
    document.fonts.ready.then(() => {
      if (!cancelled) fontsReady.current = true;
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Key caps as one instanced mesh.
  const keys = useMemo(() => {
    const mesh = new THREE.InstancedMesh(geo.key, mats.key, KEY_COLS * KEY_ROWS);
    const m = new THREE.Matrix4();
    let i = 0;
    for (let r = 0; r < KEY_ROWS; r++) {
      for (let c = 0; c < KEY_COLS; c++) {
        const x = (c - (KEY_COLS - 1) / 2) * 0.198;
        const z = -0.92 + r * 0.18;
        m.makeTranslation(x, 0.061, z);
        mesh.setMatrixAt(i++, m);
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
    return mesh;
  }, [geo.key, mats.key]);

  useEffect(
    () => () => {
      Object.values(geo).forEach((g) => g.dispose());
      Object.values(mats).forEach((m) => m.dispose());
      screen.tex.dispose();
      screen.material.dispose();
      keys.dispose();
    },
    [geo, mats, screen, keys],
  );

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const intro = Math.min(1, Math.max(0, (t - world.introStart - 0.5) / 2.2));

    if (group.current) {
      group.current.position.y = Math.sin(t * 0.7) * 0.05;
      group.current.rotation.y = Math.sin(t * 0.25) * 0.05 - 0.04;
    }
    if (shadow.current) {
      const m = shadow.current.material as THREE.MeshBasicMaterial;
      m.opacity = 0.75 - Math.sin(t * 0.7) * 0.08;
    }

    // Boot the screen once the fonts are available.
    const reveal = fontsReady.current ? Math.min(1, Math.max(0, (t - world.introStart - 1.1) / 1.8)) : 0;
    if (fontsReady.current && Math.abs(reveal - revealRef.current) > 0.015) {
      const c = drawLaptopScreen(screen.ctx, copy, reveal);
      caret.current?.position.set((c.u - 0.5) * 3.02, 1.04 + (0.5 - c.v) * 1.887, 0.033);
      screen.tex.needsUpdate = true;
      revealRef.current = reveal;
    }
    screen.material.opacity = Math.min(1, intro * 1.4);

    if (caret.current) {
      caret.current.visible = reveal >= 1 && Math.floor(t * 1.9) % 2 === 0;
    }
    if (screenLight.current) screenLight.current.intensity = intro * 3.2;
  });

  const floorOffset = WORLD.floorY + 0.012;

  return (
    <group position={WORLD.laptop}>
      {/* Contact shadow on the floor. */}
      <mesh ref={shadow} rotation-x={-Math.PI / 2} position={[0, floorOffset + 0.004, -0.1]} scale={[5.6, 4.2, 1]}>
        <planeGeometry />
        <meshBasicMaterial color="#000000" alphaMap={radial} transparent depthWrite={false} opacity={0.75} />
      </mesh>
      {/* Light pool. */}
      <mesh rotation-x={-Math.PI / 2} position={[0, floorOffset, 0.4]} scale={[9, 7, 1]}>
        <planeGeometry />
        <meshBasicMaterial map={radial} transparent opacity={0.07} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>

      <group ref={group}>
        <mesh geometry={geo.base} material={mats.shell} />
        <mesh rotation-x={-Math.PI / 2} position={[0, 0.0505, -0.5]} material={mats.deck}>
          <planeGeometry args={[3.0, 1.0]} />
        </mesh>
        <primitive object={keys} />
        <mesh rotation-x={-Math.PI / 2} position={[0, 0.051, 0.55]} material={mats.pad}>
          <planeGeometry args={[1.1, 0.62]} />
        </mesh>

        {/* Lid hinged at the back edge, opened slightly past vertical. */}
        <group position={[0, 0.05, -1.08]} rotation-x={-0.2}>
          <mesh geometry={geo.lid} material={mats.shell} position={[0, 1.04, 0]} />
          <mesh position={[0, 1.04, 0.0315]} material={screen.material}>
            <planeGeometry args={[3.02, 1.887]} />
          </mesh>
          <mesh ref={caret} position={[-1.2, 0.21, 0.033]} visible={false}>
            <planeGeometry args={[0.04, 0.07]} />
            <meshBasicMaterial color="#ffffff" toneMapped={false} />
          </mesh>
          <pointLight ref={screenLight} position={[0, 1.0, 0.9]} intensity={0} distance={4.5} decay={1.6} color="#ffffff" />
        </group>
      </group>
    </group>
  );
}
