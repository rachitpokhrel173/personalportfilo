"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * Scroll choreography for the DOM layer. Content is fully visible without it: the
 * initial "from" states are only applied here, and only when motion is allowed.
 *
 *   [data-split]       heading whose `.split-word > span` words rise into view
 *   [data-fade]        element that fades up once it enters
 *   [data-stagger]     container whose direct children fade up in sequence
 *   .skill-panel       toolkit panels that fly in from depth, scrubbed by scroll
 *   [data-journey]     timeline whose progress line is drawn by scroll
 *   [data-hero-out]    hero content that drifts away as the journey begins
 */
export function Choreography() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-split]").forEach((el) => {
        gsap.from(el.querySelectorAll(".split-word > span"), {
          yPercent: 110,
          duration: 1.2,
          ease: "expo.out",
          stagger: 0.06,
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-fade]").forEach((el) => {
        gsap.from(el, {
          y: 36,
          autoAlpha: 0,
          duration: 1.1,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 90%", once: true },
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-stagger]").forEach((el) => {
        gsap.from(el.children, {
          y: 30,
          autoAlpha: 0,
          duration: 1,
          ease: "power3.out",
          stagger: 0.09,
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        });
      });

      // Toolkit panels: enter from depth, rotating into place as you scroll.
      const panels = gsap.utils.toArray<HTMLElement>(".skill-panel");
      panels.forEach((panel, i) => {
        gsap.fromTo(
          panel,
          { z: -520, rotateX: 28, rotateY: i % 2 ? -14 : 14, autoAlpha: 0 },
          {
            z: 0,
            rotateX: 0,
            rotateY: 0,
            autoAlpha: 1,
            ease: "none",
            scrollTrigger: { trigger: panel, start: "top bottom", end: "top 62%", scrub: 0.8 },
          },
        );
      });

      gsap.utils.toArray<HTMLElement>("[data-journey]").forEach((el) => {
        const line = el.querySelector("[data-journey-line]");
        if (line) {
          gsap.fromTo(
            line,
            { scaleY: 0 },
            { scaleY: 1, ease: "none", scrollTrigger: { trigger: el, start: "top 65%", end: "bottom 65%", scrub: 0.6 } },
          );
        }
        el.querySelectorAll("[data-journey-item]").forEach((item) => {
          gsap.from(item, {
            x: -24,
            autoAlpha: 0,
            duration: 1,
            ease: "power3.out",
            scrollTrigger: { trigger: item, start: "top 82%", once: true },
          });
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-hero-out]").forEach((el) => {
        gsap.to(el, {
          y: -60,
          autoAlpha: 0,
          ease: "none",
          scrollTrigger: { trigger: "#home", start: "top top", end: "60% top", scrub: true },
        });
      });
    });

    // Images and fonts change layout; keep trigger positions accurate.
    let timer: ReturnType<typeof setTimeout> | undefined;
    const ro = new ResizeObserver(() => {
      clearTimeout(timer);
      timer = setTimeout(() => ScrollTrigger.refresh(), 250);
    });
    ro.observe(document.body);

    return () => {
      clearTimeout(timer);
      ro.disconnect();
      ctx.revert();
    };
  }, []);

  return null;
}
