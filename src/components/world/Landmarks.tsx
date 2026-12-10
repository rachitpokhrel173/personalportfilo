"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { WORLD } from "./stations";
import { seeded } from "./state";

const GATE_COUNT = 8;
const white = () => new THREE.MeshBasicMaterial({ color: "#ffffff", toneMapped: false, transparent: true });

/* Scene 02: a corridor of light gates leading from the workstation into the world. */
export function Corridor() {
  const gateMats = useMemo(() => Array.from({ length: GATE_COUNT }, white), []);
  const monolith = useRef<THREE.Group>(null);
  const mono = useMemo(() => {
    const geometry = new RoundedBoxGeometry(1.0, 2.6, 0.28, 2, 0.02);
    return {
      geometry,
      edges: new THREE.EdgesGeometry(new THREE.BoxGeometry(1.0, 2.6, 0.28)),
      body: new THREE.MeshStandardMaterial({ color: "#0b0b0b", metalness: 0.9, roughness: 0.18 }),
      line: new THREE.LineBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.6 }),
    };
  }, []);
  useEffect(
    () => () => {
      gateMats.forEach((m) => m.dispose());
      mono.geometry.dispose();
      mono.edges.dispose();
      mono.body.dispose();
      mono.line.dispose();
    },
    [gateMats, mono],
  );

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const camZ = state.camera.position.z;
    // Gates glow brighter as the camera approaches them.
    gateMats.forEach((m, i) => {
      const d = Math.abs(camZ - (-6 - i * 3.6));
      m.opacity = 0.18 + Math.max(0, 1 - d / 14) * 0.7;
    });
    if (monolith.current) {
      monolith.current.rotation.y = t * 0.12;
      monolith.current.position.y = 1.4 + Math.sin(t * 0.6) * 0.12;
    }
  });

  return (
    <group>
      <group>
        {Array.from({ length: GATE_COUNT }, (_, i) => {
          const z = -6 - i * 3.6;
          return (
            <group key={i} position={[0, 0, z]}>
              <mesh position={[-3.6, 1.35, 0]} material={gateMats[i]}>
                <boxGeometry args={[0.035, 5.5, 0.035]} />
              </mesh>
              <mesh position={[3.6, 1.35, 0]} material={gateMats[i]}>
                <boxGeometry args={[0.035, 5.5, 0.035]} />
              </mesh>
              <mesh position={[0, 4.1, 0]} material={gateMats[i]}>
                <boxGeometry args={[7.235, 0.035, 0.035]} />
              </mesh>
            </group>
          );
        })}
      </group>
      <group ref={monolith} position={[2.1, 1.4, WORLD.corridorZ - 8]}>
        <mesh geometry={mono.geometry} material={mono.body} />
        <lineSegments geometry={mono.edges} material={mono.line} />
      </group>
    </group>
  );
}

/* Scene 03: floating monochrome slabs and cubes around the toolkit. */
export function SkillField({ count }: { count: number }) {
  const group = useRef<THREE.Group>(null);
  const cubes = useRef<THREE.InstancedMesh>(null);
  const res = useMemo(() => {
    const slab = new RoundedBoxGeometry(1.5, 2.1, 0.05, 2, 0.02);
    return {
      slab,
      slabEdges: new THREE.EdgesGeometry(new THREE.BoxGeometry(1.5, 2.1, 0.05)),
      slabMat: new THREE.MeshStandardMaterial({ color: "#0d0d0d", metalness: 0.8, roughness: 0.25 }),
      edgeMat: new THREE.LineBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.45 }),
      cube: new THREE.BoxGeometry(1, 1, 1),
      cubeMat: new THREE.MeshStandardMaterial({ color: "#6b6b6b", metalness: 0.7, roughness: 0.35 }),
    };
  }, []);
  const seeds = useMemo(() => {
    const random = seeded(3);
    return Array.from({ length: count }, () => ({
        r: 4.5 + random() * 4.5,
        a: random() * Math.PI * 2,
        y: -0.6 + random() * 4,
        s: 0.04 + random() * 0.1,
        v: 0.04 + random() * 0.08,
      }));
  }, [count]);
  useEffect(
    () => () => {
      Object.values(res).forEach((r) => r.dispose());
    },
    [res],
  );
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const local = THREE.MathUtils.clamp((WORLD.skillsZ + 20 - state.camera.position.z) / 30, 0, 1);
    group.current?.children.forEach((slab, i) => {
      if (!(slab instanceof THREE.Group)) return;
      const base = (i - 2) * 0.62;
      slab.position.set(Math.sin(base) * 6.5, 1.2 + Math.sin(t * 0.5 + i) * 0.15, -Math.cos(base) * 6.5 + 4);
      // Slabs swing into formation as the camera arrives.
      slab.rotation.y = -base + (1 - local) * (i % 2 ? 0.9 : -0.9);
    });
    if (cubes.current) {
      seeds.forEach((s, i) => {
        const a = s.a + t * s.v;
        dummy.position.set(Math.cos(a) * s.r, s.y + Math.sin(t * 0.4 + i) * 0.2, Math.sin(a) * s.r);
        dummy.rotation.set(t * s.v * 3, t * s.v * 2, 0);
        dummy.scale.setScalar(s.s);
        dummy.updateMatrix();
        cubes.current!.setMatrixAt(i, dummy.matrix);
      });
      cubes.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group position={[1.2, 0, WORLD.skillsZ]}>
      <group ref={group}>
        {Array.from({ length: 5 }, (_, i) => (
          <group key={i}>
            <mesh geometry={res.slab} material={res.slabMat} />
            <lineSegments geometry={res.slabEdges} material={res.edgeMat} />
          </group>
        ))}
      </group>
      <instancedMesh ref={cubes} args={[res.cube, res.cubeMat, count]} />
    </group>
  );
}

/* Scene 05: a horizontal line of light with a node per journey entry. */
export function JourneyLine({ nodes }: { nodes: number }) {
  const group = useRef<THREE.Group>(null);
  const res = useMemo(
    () => ({
      line: white(),
      node: new THREE.OctahedronGeometry(0.11, 0),
      nodeMat: new THREE.MeshStandardMaterial({ color: "#ffffff", emissive: "#ffffff", emissiveIntensity: 0.2, metalness: 0.3, roughness: 0.3 }),
      stem: white(),
    }),
    [],
  );
  useEffect(() => () => Object.values(res).forEach((r) => r.dispose()), [res]);
  const xs = useMemo(
    () => Array.from({ length: nodes }, (_, i) => -WORLD.journeyHalfWidth + 2 + (i * (WORLD.journeyHalfWidth * 2 - 4)) / Math.max(1, nodes - 1)),
    [nodes],
  );

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const camX = state.camera.position.x;
    group.current?.children.forEach((child, i) => {
      if (child.userData.kind !== "node") return;
      const x = xs[child.userData.index as number];
      const near = Math.max(0, 1 - Math.abs(camX + 2 - x) / 5);
      child.rotation.y = t * 0.6 + i;
      child.scale.setScalar(1 + near * 0.9);
    });
    res.line.opacity = 0.65;
  });

  return (
    <group ref={group} position={[0, 0.5, WORLD.journeyZ]}>
      <mesh material={res.line}>
        <boxGeometry args={[WORLD.journeyHalfWidth * 2, 0.012, 0.012]} />
      </mesh>
      {xs.map((x, i) => (
        <mesh key={`n${i}`} position={[x, 0, 0]} geometry={res.node} material={res.nodeMat} userData={{ kind: "node", index: i }} />
      ))}
      {xs.map((x, i) => (
        <mesh key={`s${i}`} position={[x, (WORLD.floorY - 0.5) / 2, 0]} material={res.stem}>
          <boxGeometry args={[0.006, Math.abs(WORLD.floorY - 0.5), 0.006]} />
        </mesh>
      ))}
    </group>
  );
}

/* Scene 06: an illuminated portal, the final destination. */
export function Portal({ radial, shaft }: { radial: THREE.Texture; shaft: THREE.Texture }) {
  const glow = useRef<THREE.Mesh>(null);
  const inner = useRef<THREE.Mesh>(null);
  const light = useRef<THREE.PointLight>(null);
  const ring = useRef<THREE.Mesh>(null);
  const frame = useMemo(() => white(), []);
  useEffect(() => () => frame.dispose(), [frame]);
  const W = 2.3;
  const H = 3.7;

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const near = THREE.MathUtils.clamp(1 - (state.camera.position.z - WORLD.portalZ - 9) / 30, 0, 1);
    const pulse = 0.92 + Math.sin(t * 1.4) * 0.08;
    if (glow.current) (glow.current.material as THREE.MeshBasicMaterial).opacity = (0.12 + near * 0.33) * pulse;
    if (inner.current) (inner.current.material as THREE.MeshBasicMaterial).opacity = (0.25 + near * 0.35) * pulse;
    if (light.current) light.current.intensity = near * 9;
    if (ring.current) ring.current.rotation.z = t * 0.15;
    frame.opacity = 0.5 + near * 0.5;
  });

  return (
    <group position={[0, WORLD.floorY, WORLD.portalZ]}>
      <group position={[0, H / 2 + 0.25, 0]}>
        {/* Frame */}
        <mesh position={[-W / 2, 0, 0]} material={frame}>
          <boxGeometry args={[0.05, H, 0.05]} />
        </mesh>
        <mesh position={[W / 2, 0, 0]} material={frame}>
          <boxGeometry args={[0.05, H, 0.05]} />
        </mesh>
        <mesh position={[0, H / 2, 0]} material={frame}>
          <boxGeometry args={[W + 0.05, 0.05, 0.05]} />
        </mesh>
        <mesh position={[0, -H / 2, 0]} material={frame}>
          <boxGeometry args={[W + 0.05, 0.05, 0.05]} />
        </mesh>
        {/* Light inside the frame */}
        <mesh ref={inner} position={[0, 0, -0.02]}>
          <planeGeometry args={[W, H]} />
          <meshBasicMaterial map={shaft} transparent opacity={0.6} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
        </mesh>
        <mesh ref={glow} position={[0, 0, -0.1]} scale={[11, 11, 1]}>
          <planeGeometry />
          <meshBasicMaterial map={radial} transparent opacity={0.3} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
        </mesh>
        <pointLight ref={light} position={[0, 0, 1.6]} intensity={0} distance={18} decay={1.3} color="#ffffff" />
      </group>
      {/* Floor ring in front of the portal */}
      <mesh ref={ring} rotation-x={-Math.PI / 2} position={[0, 0.01, 1.8]}>
        <ringGeometry args={[1.6, 1.63, 96]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.5} toneMapped={false} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.008, 1.2]} scale={[8, 6, 1]}>
        <planeGeometry />
        <meshBasicMaterial map={radial} transparent opacity={0.22} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
    </group>
  );
}
