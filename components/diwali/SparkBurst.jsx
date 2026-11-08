"use client";

import { useEffect, useRef } from "react";

const BURST_EVENT = "diwali:spark";
const SKY_EVENT = "diwali:sky-shot";

/** Small spark burst at a point. */
export function triggerSparkBurst(x, y, options = {}) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent(BURST_EVENT, { detail: { x, y, ...options } })
  );
}

/** Launch a rocket from the button to the top of the viewport. */
export function triggerSkyShot(options) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(SKY_EVENT, { detail: options }));
}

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
  gradient.addColorStop(0.16, `rgba(${core}, 0.95)`);
  gradient.addColorStop(0.5, `rgba(${edge}, 0.34)`);
  gradient.addColorStop(1, `rgba(${edge}, 0)`);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 64, 64);
  return sprite;
}

export default function SparkBurst({ active }) {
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
    let rocket = null;
    let rings = [];
    let frame = 0;
    let last = 0;
    let resizeTimer = 0;
    let disposed = false;
    let lastGlobalBurst = 0;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const emit = (x, y, { intensity = 1, count } = {}) => {
      const total = count ?? (width < 768 ? 16 : 28);
      for (let i = 0; i < total; i += 1) {
        const angle = Math.random() * Math.PI * 2;
        const speed = (40 + Math.random() * 120) * intensity;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 18,
          gravity: 34 + Math.random() * 28,
          life: 0,
          maxLife: (0.58 + Math.random() * 0.32) * (intensity > 1.2 ? 1.25 : 1),
          size: 0.9 + Math.random() * 1.9,
          sprite: Math.floor(Math.random() * sprites.length),
        });
      }
    };

    const finale = (x, y, time) => {
      emit(x, y, { intensity: 2.2, count: width < 768 ? 48 : 80 });
      rings.push({
        x,
        y,
        startedAt: time,
        duration: 850,
        maxR: width < 768 ? 110 : 160,
      });

      const delayedBurst = (delay, offsetX, offsetY, intensity, count) => {
        window.setTimeout(() => {
          if (disposed) return;
          emit(x + offsetX, y + offsetY, { intensity, count });
          start();
        }, delay);
      };
      delayedBurst(160, -42, 18, 1.2, width < 768 ? 18 : 30);
      delayedBurst(290, 46, 12, 1.3, width < 768 ? 20 : 34);
    };

    const draw = (time) => {
      if (disposed) return;
      if (!last) last = time;
      const dt = Math.min((time - last) / 1000, 0.05);
      last = time;

      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = "lighter";

      if (rocket) {
        const progress = Math.min(1, (time - rocket.startedAt) / rocket.duration);
        const eased = 1 - Math.pow(1 - progress, 2.2);
        const x =
          rocket.startX +
          (rocket.endX - rocket.startX) * eased +
          Math.sin(progress * Math.PI * 4) * (1 - progress) * 7;
        const y = rocket.startY + (rocket.endY - rocket.startY) * eased;

        rocket.trail.push({ x, y });
        if (rocket.trail.length > 22) rocket.trail.shift();

        for (let i = 1; i < rocket.trail.length; i += 1) {
          const a = rocket.trail[i - 1];
          const b = rocket.trail[i];
          ctx.globalAlpha = (i / rocket.trail.length) * 0.65;
          ctx.strokeStyle = "rgba(255, 204, 112, 1)";
          ctx.lineWidth = 1.8;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }

        ctx.globalAlpha = 1;
        ctx.drawImage(sprites[2], x - 11, y - 11, 22, 22);
        ctx.drawImage(sprites[0], x - 5, y - 5, 10, 10);

        if (Math.random() < 0.65) {
          particles.push({
            x,
            y,
            vx: (Math.random() - 0.5) * 26,
            vy: 20 + Math.random() * 30,
            gravity: 20,
            life: 0,
            maxLife: 0.28 + Math.random() * 0.2,
            size: 0.5 + Math.random() * 0.7,
            sprite: 1,
          });
        }

        if (progress >= 1) {
          const { endX, endY } = rocket;
          rocket = null;
          finale(endX, endY, time);
        }
      }

      particles = particles.filter((p) => {
        p.life += dt;
        if (p.life >= p.maxLife) return false;

        const drag = Math.pow(0.08, dt);
        p.vx *= drag;
        p.vy = p.vy * drag + p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;

        const progress = p.life / p.maxLife;
        const alpha = Math.pow(1 - progress, 1.4);
        const size = p.size * (1 - progress * 0.45) * 7;

        ctx.globalAlpha = alpha;
        ctx.drawImage(sprites[p.sprite], p.x - size / 2, p.y - size / 2, size, size);
        return true;
      });

      rings = rings.filter((ring) => {
        const progress = (time - ring.startedAt) / ring.duration;
        if (progress >= 1) return false;
        ctx.globalAlpha = (1 - progress) * 0.45;
        ctx.strokeStyle = "rgba(255, 204, 112, 1)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(
          ring.x,
          ring.y,
          ring.maxR * (1 - Math.pow(1 - progress, 2)),
          0,
          Math.PI * 2
        );
        ctx.stroke();
        return true;
      });

      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";

      if (particles.length || rocket || rings.length) {
        frame = requestAnimationFrame(draw);
      } else {
        ctx.clearRect(0, 0, width, height);
        frame = 0;
      }
    };

    const start = () => {
      if (disposed || document.hidden) return;
      cancelAnimationFrame(frame);
      last = 0;
      frame = requestAnimationFrame(draw);
    };

    const onBurst = (event) => {
      const { x, y, intensity, count } = event.detail || {};
      if (typeof x !== "number" || typeof y !== "number") return;
      emit(x, y, { intensity: intensity ?? 1, count });
      start();
    };

    const onSkyShot = (event) => {
      const detail = event.detail || {};
      rocket = {
        startX: detail.startX ?? width / 2,
        startY: detail.startY ?? height - 100,
        endX: detail.endX ?? width / 2,
        endY: detail.endY ?? Math.min(180, height * 0.2),
        duration: detail.duration ?? 1900,
        startedAt: performance.now(),
        trail: [],
      };
      start();
    };

    const onGlobalClick = (event) => {
      if (event.button !== 0) return;
      const target = event.target;
      if (target instanceof Element && target.closest("[data-diwali-diya], [data-diwali-sky-button]")) {
        return;
      }
      const now = performance.now();
      if (now - lastGlobalBurst < 180) return;
      lastGlobalBurst = now;
      emit(event.clientX, event.clientY, {
        intensity: 0.5,
        count: width < 768 ? 8 : 12,
      });
      start();
    };

    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(frame);
        frame = 0;
        particles = [];
        rocket = null;
        rings = [];
        ctx.clearRect(0, 0, width, height);
      }
    };

    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resize, 180);
    };

    resize();
    window.addEventListener(BURST_EVENT, onBurst);
    window.addEventListener(SKY_EVENT, onSkyShot);
    document.addEventListener("click", onGlobalClick);
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      clearTimeout(resizeTimer);
      ctx.clearRect(0, 0, width, height);
      window.removeEventListener(BURST_EVENT, onBurst);
      window.removeEventListener(SKY_EVENT, onSkyShot);
      document.removeEventListener("click", onGlobalClick);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [active]);

  return <canvas ref={canvasRef} aria-hidden="true" className="diwali-spark-layer" />;
}
