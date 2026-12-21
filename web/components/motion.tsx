"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** Smooth scrolling plus a few quiet fades. People who ask for less motion get none of it. */
export function Motion() {
  const path = usePathname();
  const lenis = useRef<Lenis>(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const scroll = new Lenis({ lerp: 0.1, anchors: { offset: -96 } });
    lenis.current = scroll;
    const tick = (time: number) => scroll.raf(time * 1000);
    scroll.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      scroll.destroy();
      lenis.current = null;
    };
  }, []);

  // A new page must not inherit the glide of the previous one.
  useEffect(() => {
    lenis.current?.scrollTo(window.scrollY, { immediate: true, force: true });
  }, [path]);

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          "[data-intro]",
          { opacity: 0, y: 10 },
          {
            opacity: 1,
            y: 0,
            duration: 0.9,
            ease: "power2.out",
            stagger: 0.09,
            clearProps: "transform",
            onStart: () => gsap.set("[data-intro]", { animation: "none" }),
          },
        );

        // Only what is still below the screen, so nothing visible ever blinks.
        const hidden = gsap.utils
          .toArray<HTMLElement>("[data-reveal]")
          .filter((el) => el.getBoundingClientRect().top > window.innerHeight);
        gsap.set(hidden, { opacity: 0, y: 12 });
        ScrollTrigger.batch(hidden, {
          start: "top 92%",
          once: true,
          onEnter: (items) =>
            gsap.to(items, {
              opacity: 1,
              y: 0,
              duration: 0.7,
              ease: "power2.out",
              stagger: 0.06,
              clearProps: "transform",
            }),
        });

        // The opening picture scrolls a little slower than the page.
        const picture = document.querySelector<HTMLElement>("[data-parallax]");
        if (picture?.parentElement) {
          const section = picture.parentElement;
          gsap.to(picture, {
            y: () => section.offsetHeight * 0.16,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: () => `top ${section.offsetTop}px`,
              end: "bottom top",
              scrub: true,
              invalidateOnRefresh: true,
            },
          });
        }

        const drift = document.querySelector("[data-drift]");
        if (drift) {
          gsap.to(drift, {
            y: 36,
            ease: "none",
            scrollTrigger: { trigger: drift, start: "top top", scrub: true },
          });
        }
      });
      return () => media.revert();
    },
    { dependencies: [path], revertOnUpdate: true },
  );

  return null;
}
