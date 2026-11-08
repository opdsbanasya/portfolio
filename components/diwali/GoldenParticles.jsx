"use client";

import { useEffect, useRef } from "react";

const PALETTE = [
  ["255, 238, 178", "245, 166, 35"],
  ["255, 204, 112", "214, 173, 96"],
  ["255, 247, 224", "255, 179, 71"],
];

function makeSprite([core, edge]) {
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = 64;
  const ctx = sprite.getContext("2d");
  const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, "rgba(255, 252, 240, 1)");
  gradient.addColorStop(0.16, `rgba(${core}, 0.92)`);
  gradient.addColorStop(0.5, `rgba(${edge}, 0.3)`);
  gradient.addColorStop(1, `rgba(${edge}, 0)`);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 64, 64);
  return sprite;
}

/** Lightweight golden dust that stays inside the hero. */
export default function GoldenParticles({ active }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!active) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const sprites = PALETTE.map(makeSprite);
    let width = 0;
    let height = 0;
    let dpr = 1;
    let particles = [];
    let frame = 0;
    let lastTime = 0;
    let resizeTimer = 0;
    let onScreen = true;
    let observer = null;

    const setup = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width || window.innerWidth);
      height = Math.max(1, rect.height || window.innerHeight);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const isMobile = width < 768;
      const count = isMobile ? 7 : Math.min(22, Math.max(17, Math.round(width / 72)));

      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: (isMobile ? 0.8 : 1.05) + Math.random() * 1.5,
        vx: (Math.random() - 0.5) * 0.08,
        vy: -(0.05 + Math.random() * 0.09),
        sway: 0.0004 + Math.random() * 0.0009,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.16 + Math.random() * 0.26,
        twinkle: 0.0008 + Math.random() * 0.0016,
        sprite: Math.floor(Math.random() * sprites.length),
      }));
    };

    const draw = (time) => {
      if (!lastTime) lastTime = time;
      const delta = Math.min(time - lastTime, 48);
      lastTime = time;

      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = "lighter";

      particles.forEach((p) => {
        p.x += (p.vx + Math.sin(time * p.sway + p.phase) * 0.055) * (delta / 16);
        p.y += p.vy * (delta / 16);

        if (p.y < -24) {
          p.y = height + 18;
          p.x = Math.random() * width;
        }
        if (p.x < -24) p.x = width + 18;
        if (p.x > width + 24) p.x = -18;

        const opacity = p.alpha * (0.55 + 0.45 * Math.sin(time * p.twinkle + p.phase));
        const size = p.r * 8;
        ctx.globalAlpha = Math.max(0.03, opacity);
        ctx.drawImage(sprites[p.sprite], p.x - size / 2, p.y - size / 2, size, size);
      });

      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
      frame = requestAnimationFrame(draw);
    };

    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };

    const start = () => {
      if (document.hidden || !onScreen) return;
      stop();
      lastTime = 0;
      frame = requestAnimationFrame(draw);
    };

    const onVisibility = () => {
      if (document.hidden) stop();
      else start();
    };

    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        stop();
        setup();
        start();
      }, 180);
    };

    setup();
    start();

    observer = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry.isIntersecting;
        if (onScreen) start();
        else stop();
      },
      { threshold: 0 }
    );
    observer.observe(canvas);

    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      stop();
      clearTimeout(resizeTimer);
      observer?.disconnect();
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [active]);

  return <canvas ref={canvasRef} aria-hidden="true" className={`diwali-particles ${active ? "is-active" : ""}`} />;
}
