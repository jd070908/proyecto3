"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

import { HeroTopography } from "./hero-topography";

export function HeroParallaxBackground() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = node.getBoundingClientRect();
      const progress = Math.min(Math.max(-rect.top / Math.max(rect.height, 1), 0), 1);
      node.style.setProperty("--hero-parallax", progress.toFixed(3));
    };
    const schedule = () => {
      if (!frame) {
        frame = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);

    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) {
        window.cancelAnimationFrame(frame);
      }
    };
  }, []);

  return (
    <div
      ref={ref}
      data-testid="hero-parallax"
      aria-hidden
      className="hero-parallax pointer-events-none absolute inset-0 overflow-hidden"
    >
      <div data-testid="hero-backdrop" className="hero-backdrop absolute inset-0" />
      <div className="hero-parallax-topography hero-topography-mask pointer-events-none absolute inset-y-0 right-0 w-full opacity-70 lg:w-[72%]">
        <HeroTopography className="hero-topography-animate h-full w-full" />
      </div>
      <div className="hero-mesh absolute inset-0" />
      <div className="hero-parallax-watermark pointer-events-none absolute inset-0 hidden items-center justify-center mix-blend-screen sm:flex">
        <Image
          src="/img/brand/sesgo-logo.jpg"
          alt=""
          width={720}
          height={720}
          data-testid="hero-brand-watermark"
          className="h-auto w-[min(60vw,38rem)] object-contain opacity-[0.055]"
        />
      </div>
    </div>
  );
}
