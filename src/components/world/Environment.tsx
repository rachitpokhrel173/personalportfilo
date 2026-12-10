"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { seeded, world } from "./state";
import { WORLD } from "./stations";

/** Neutral studio reflections for the metal surfaces (generated, no HDR download). */
export function StudioEnvironment() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const env = pmrem.fromScene(room, 0.04).texture;
    scene.environment = env;
    scene.environmentIntensity = 0.32;
    room.dispose();
    pmrem.dispose();
    return () => {
      scene.environment = null;
      env.dispose();
    };
  }, [gl, scene]);
  return null;
}

/** Mirror floor (high quality) or a plain dark floor, with an architectural grid. */
export function Floor({ reflective }: { reflective: boolean }) {
  const { size } = useThree();
  const reflector = useMemo(() => {
    if (!reflective) return null;
    const r = new Reflector(new THREE.PlaneGeometry(420, 420), {
      textureWidth: Math.round(size.width * 0.5),
      textureHeight: Math.round(size.height * 0.5),
      color: 0x8a8a8a,
      clipBias: 0.003,
    });
    r.rotation.x = -Math.PI / 2;
    r.position.set(0, WORLD.floorY - 0.002, -70);
    return r;
    // The reflection resolution is fixed at creation; it is recreated on resize.
  }, [reflective, size.width, size.height]);

  useEffect(
    () => () => {
      if (!reflector) return;
      reflector.geometry.dispose();
      reflector.dispose();
    },
    [reflector],
  );

  const grid = useMemo(() => {
    const g = new THREE.GridHelper(420, 210, 0x2a2a2a, 0x161616);
    const mat = g.material as THREE.LineBasicMaterial;
    mat.transparent = true;
    mat.opacity = 0.55;
    mat.depthWrite = false;
    g.position.set(0, WORLD.floorY + 0.006, -70);
    return g;
  }, []);
  useEffect(
    () => () => {
      grid.geometry.dispose();
      (grid.material as THREE.Material).dispose();
    },
    [grid],
  );

  return (
    <group>
      {reflector && <primitive object={reflector} />}
      {/* A dark veil over the mirror keeps reflections subtle and the floor matte-black. */}
      <mesh rotation-x={-Math.PI / 2} position={[0, WORLD.floorY, -70]}>
        <planeGeometry args={[420, 420]} />
        {reflective ? (
          <meshBasicMaterial color="#000000" transparent opacity={0.8} depthWrite={false} />
        ) : (
          <meshStandardMaterial color="#060606" roughness={0.55} metalness={0.2} />
        )}
      </mesh>
      <primitive object={grid} />
    </group>
  );
}

/** Slowly drifting dust: gives the darkness depth and makes camera motion legible. */
export function Dust({ count }: { count: number }) {
  const points = useRef<THREE.Points>(null);
  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const random = seeded(7);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (random() - 0.5) * 30;
      pos[i * 3 + 1] = WORLD.floorY + random() * 8;
      pos[i * 3 + 2] = 14 - random() * 180;
    }
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return g;
  }, [count]);
  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((state) => {
    if (!points.current) return;
    const t = state.clock.elapsedTime;
    points.current.position.y = Math.sin(t * 0.15) * 0.25;
    points.current.position.x = Math.cos(t * 0.1) * 0.2;
  });

  return (
    <points ref={points} geometry={geometry}>
      <pointsMaterial color="#ffffff" size={0.028} sizeAttenuation transparent opacity={0.5} depthWrite={false} />
    </points>
  );
}

/** Lights. The key light fades in for the opening; a soft lamp travels with the camera. */
export function Lights() {
  const key = useRef<THREE.SpotLight>(null);
  const ambient = useRef<THREE.AmbientLight>(null);
  const lamp = useRef<THREE.PointLight>(null);
  const target = useMemo(() => new THREE.Object3D(), []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const intro = Math.min(1, Math.max(0, (t - world.introStart - 0.2) / 2.6));
    const eased = 1 - Math.pow(1 - intro, 3);
    if (key.current) key.current.intensity = eased * 55;
    if (ambient.current) ambient.current.intensity = 0.05 + eased * 0.12;
    if (lamp.current) {
      lamp.current.position.copy(state.camera.position);
      lamp.current.position.y += 1.2;
      lamp.current.intensity = eased * (1.6 + world.progress * 1.2);
    }
  });

  return (
    <>
      <ambientLight ref={ambient} intensity={0} />
      <primitive object={target} position={[0, 0, -0.5]} />
      <spotLight
        ref={key}
        position={[0.6, 7.5, 2.4]}
        angle={0.42}
        penumbra={0.9}
        intensity={0}
        distance={16}
        decay={1.4}
        color="#ffffff"
        target={target}
      />
      <pointLight ref={lamp} intensity={0} distance={11} decay={1.5} color="#ffffff" />
    </>
  );
}
