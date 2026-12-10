"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { world } from "./state";
import { INTRO_FROM, station, type Station } from "./stations";

type Marker = { from: number; to: number; station: Station };

const smooth = (t: number) => t * t * t * (t * (t * 6 - 15) + 10); // smootherstep

/**
 * Reads the DOM's `[data-station]` markers and works out, for the current scroll
 * position, where the camera should be. While an element fills the viewport the camera
 * holds at its station; between elements it travels to the next one.
 */
export function CameraRig({ parallax }: { parallax: boolean }) {
  const { camera, size } = useThree();
  const markers = useRef<Marker[]>([]);
  const target = useMemo(() => ({ pos: new THREE.Vector3(), look: new THREE.Vector3() }), []);
  const current = useMemo(
    () => ({ pos: new THREE.Vector3(...INTRO_FROM.pos), look: new THREE.Vector3(...INTRO_FROM.look) }),
    [],
  );
  const skipIntro = useRef(false);
  const tmp = useMemo(() => ({ a: new THREE.Vector3(), b: new THREE.Vector3() }), []);

  useEffect(() => {
    world.narrow = size.width / size.height < 0.85;
    const measure = () => {
      const vh = window.innerHeight;
      const max = Math.max(1, document.documentElement.scrollHeight - vh);
      const list: Marker[] = [];
      document.querySelectorAll<HTMLElement>("[data-station]").forEach((el) => {
        const st = station(el.dataset.station ?? "", world.narrow);
        if (!st) return;
        const rect = el.getBoundingClientRect();
        const top = rect.top + window.scrollY;
        const h = rect.height;
        let from: number;
        let to: number;
        if (h > vh) {
          from = top - vh * 0.1;
          to = top + h - vh * 0.9;
        } else {
          from = to = top + h / 2 - vh / 2;
        }
        list.push({ from: THREE.MathUtils.clamp(from, 0, max), to: THREE.MathUtils.clamp(to, 0, max), station: st });
      });
      list.sort((a, b) => a.from - b.from);
      markers.current = list;
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [size.width, size.height]);

  useEffect(() => {
    // Arriving mid-page (reload, deep link): no opening fly-in.
    skipIntro.current = window.scrollY > window.innerHeight * 0.5;
  }, []);

  useFrame((state, delta) => {
    const list = markers.current;
    if (list.length === 0) return;
    const s = window.scrollY;
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    world.progress = THREE.MathUtils.clamp(s / max, 0, 1);

    // Find the stations either side of the scroll position.
    let a = list[0];
    let b = list[0];
    let t = 0;
    if (s <= list[0].to) {
      a = b = list[0];
    } else if (s >= list[list.length - 1].from) {
      a = b = list[list.length - 1];
    } else {
      for (let i = 0; i < list.length - 1; i++) {
        const m = list[i];
        const n = list[i + 1];
        if (s >= m.from && s <= m.to) {
          a = b = m;
          break;
        }
        if (s > m.to && s < n.from) {
          a = m;
          b = n;
          t = (s - m.to) / Math.max(1, n.from - m.to);
          break;
        }
      }
    }
    const e = smooth(THREE.MathUtils.clamp((t - 0.05) / 0.9, 0, 1));
    target.pos.copy(tmp.a.fromArray(a.station.pos)).lerp(tmp.b.fromArray(b.station.pos), e);
    target.look.copy(tmp.a.fromArray(a.station.look)).lerp(tmp.b.fromArray(b.station.look), e);

    // Opening sequence: a slow dolly-in from the darkness.
    const elapsed = state.clock.elapsedTime - world.introStart;
    if (!skipIntro.current && elapsed < 3.4) {
      const p = smooth(THREE.MathUtils.clamp(elapsed / 3.4, 0, 1));
      target.pos.lerpVectors(tmp.a.fromArray(INTRO_FROM.pos), target.pos, p);
      target.look.lerpVectors(tmp.b.fromArray(INTRO_FROM.look), target.look, p);
      current.pos.copy(target.pos);
      current.look.copy(target.look);
    }

    // Subtle mouse parallax on desktop.
    if (parallax) {
      target.pos.x += world.pointer.x * 0.32;
      target.pos.y += world.pointer.y * 0.18;
    }

    const k = 1 - Math.exp(-Math.min(delta, 0.1) * 3);
    current.pos.lerp(target.pos, k);
    current.look.lerp(target.look, k);
    camera.position.copy(current.pos);
    camera.lookAt(current.look);
  });

  return null;
}
