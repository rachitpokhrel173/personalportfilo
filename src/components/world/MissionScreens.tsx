"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { world } from "./state";
import { missionScreen, WORLD } from "./stations";

export type MissionVisual = { slug: string; src: string | null; width: number; height: number };

const SW = 3.0;
const SH = 1.875;

const vertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// Screenshot shown "cover"-fitted and anchored to the top, desaturated until focused.
const fragment = /* glsl */ `
  uniform sampler2D map;
  uniform float uHasMap;
  uniform float uImgAspect;
  uniform float uPlaneAspect;
  uniform float uSat;
  uniform float uBright;
  uniform float uTime;
  varying vec2 vUv;
  void main() {
    vec2 uv = vUv;
    if (uImgAspect > uPlaneAspect) {
      uv.x = (vUv.x - 0.5) * (uPlaneAspect / uImgAspect) + 0.5;
    } else {
      uv.y = 1.0 - (1.0 - vUv.y) * (uImgAspect / uPlaneAspect);
    }
    vec3 col = vec3(0.035);
    if (uHasMap > 0.5) {
      vec3 c = texture2D(map, uv).rgb;
      float g = dot(c, vec3(0.299, 0.587, 0.114));
      col = mix(vec3(g), c, uSat);
    } else {
      // Placeholder scanlines while the screenshot loads.
      col += step(0.5, fract(vUv.y * 90.0 + uTime * 0.6)) * 0.015;
    }
    col *= uBright;
    // Soft inner vignette, like light falling off a display.
    vec2 d = abs(vUv - 0.5) * 2.0;
    col *= 1.0 - 0.25 * pow(max(d.x, d.y), 4.0);
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`;

function Screen({ mission, index, radial }: { mission: MissionVisual; index: number; radial: THREE.Texture }) {
  const group = useRef<THREE.Group>(null);
  const requested = useRef(false);
  const focus = useRef(0);
  const hover = useRef(0);

  const res = useMemo(() => {
    const material = new THREE.ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: fragment,
      uniforms: {
        map: { value: null },
        uHasMap: { value: 0 },
        uImgAspect: { value: mission.width / mission.height },
        uPlaneAspect: { value: SW / SH },
        uSat: { value: 0 },
        uBright: { value: 0.4 },
        uTime: { value: 0 },
      },
    });
    return {
      material,
      bezel: new RoundedBoxGeometry(SW + 0.12, SH + 0.12, 0.07, 2, 0.025),
      bezelMat: new THREE.MeshStandardMaterial({ color: "#151515", metalness: 0.85, roughness: 0.3 }),
      edges: new THREE.EdgesGeometry(new THREE.PlaneGeometry(SW + 0.16, SH + 0.16)),
      edgeMat: new THREE.LineBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.2 }),
      pool: new THREE.MeshBasicMaterial({ map: radial, transparent: true, opacity: 0.05, depthWrite: false, blending: THREE.AdditiveBlending }),
      texture: null as THREE.Texture | null,
    };
  }, [mission.width, mission.height, radial]);

  useEffect(
    () => () => {
      res.material.dispose();
      res.bezel.dispose();
      res.bezelMat.dispose();
      res.edges.dispose();
      res.edgeMat.dispose();
      res.pool.dispose();
      res.texture?.dispose();
    },
    [res],
  );

  const base = useMemo(() => missionScreen(index, false), [index]);

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    const narrow = world.narrow;
    const [x, y, z] = missionScreen(index, narrow);
    const cam = state.camera.position;

    // Lazy-load the screenshot when the camera gets close.
    if (!requested.current && mission.src && cam.z - z < 45) {
      requested.current = true;
      new THREE.TextureLoader().load(mission.src, (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 4;
        tex.generateMipmaps = true;
        res.texture = tex;
        res.material.uniforms.map.value = tex;
        res.material.uniforms.uHasMap.value = 1;
      });
    }

    const isActive = world.active === mission.slug;
    const isHover = world.hovered === mission.slug;
    const k = 1 - Math.exp(-dt * 4);
    focus.current += ((isActive ? 1 : 0) - focus.current) * k;
    hover.current += ((isHover ? 1 : 0) - hover.current) * k;

    const u = res.material.uniforms;
    u.uTime.value = t;
    u.uBright.value = 0.12 + focus.current * 0.8 + hover.current * 0.12;
    u.uSat.value = focus.current * 0.15 + hover.current * 0.85;
    res.edgeMat.opacity = 0.06 + focus.current * 0.4 + hover.current * 0.4;
    res.pool.opacity = narrow ? 0 : 0.03 + focus.current * 0.08;

    // On narrow screens the cards carry their own screenshots; the 3D screens step aside.
    if (group.current) group.current.visible = !narrow;
    if (group.current) {
      group.current.position.set(x, y + Math.sin(t * 0.6 + index) * 0.06, z);
      group.current.rotation.y = narrow ? 0 : -0.22 + Math.sin(t * 0.3 + index) * 0.02;
      const s = 1 + hover.current * 0.03;
      group.current.scale.setScalar(s);
    }
  });

  return (
    <>
      <group ref={group} position={base}>
        <mesh geometry={res.bezel} material={res.bezelMat} position={[0, 0, -0.04]} />
        <mesh material={res.material}>
          <planeGeometry args={[SW, SH]} />
        </mesh>
        <lineSegments geometry={res.edges} material={res.edgeMat} position={[0, 0, 0.002]} />
      </group>
      <mesh rotation-x={-Math.PI / 2} position={[base[0], WORLD.floorY + 0.01, base[2] + 0.6]} scale={[6, 4, 1]} material={res.pool}>
        <planeGeometry />
      </mesh>
    </>
  );
}

export function MissionScreens({ missions, radial }: { missions: MissionVisual[]; radial: THREE.Texture }) {
  return (
    <group>
      {missions.map((m, i) => (
        <Screen key={m.slug} mission={m} index={i} radial={radial} />
      ))}
    </group>
  );
}
