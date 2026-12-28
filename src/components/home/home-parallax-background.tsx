"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

import { HeroTopography } from "./hero-topography";

export function HomeParallaxBackground() {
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
      const maxScroll = Math.max(rect.height - window.innerHeight, 1);
      const progress = Math.min(Math.max(-rect.top / maxScroll, 0), 1);
      node.style.setProperty("--home-parallax", progress.toFixed(3));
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
      data-testid="home-parallax"
      aria-hidden
      className="home-parallax pointer-events-none absolute inset-0 overflow-hidden"
    >
      <div data-testid="home-backdrop" className="home-backdrop absolute inset-0" />
      <div className="home-parallax-layer home-parallax-hero-topography">
        <HeroTopography className="hero-topography-animate h-full w-full" />
      </div>
      <div className="home-parallax-layer home-parallax-secondary-topography">
        <HeroTopography
          testId={null}
          gradientId="home-topography-gold-secondary"
          className="h-full w-full"
        />
      </div>
      <div className="hero-mesh absolute inset-0" />
      <div className="home-parallax-layer home-parallax-watermark">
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
