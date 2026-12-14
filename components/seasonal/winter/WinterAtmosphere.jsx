"use client";

import { useEffect, useRef, useState } from "react";
import { useWinterMode } from "./WinterModeProvider";
import {
  WINTER_PARTICLE_CONFIG,
  WINTER_SNOWBALL_ENABLED,
} from "./winter-config";

function randomBetween(min, max) {
  return min + Math.random() * (max - min);
}

function createParticle(width, height, startFromTop = false) {
  const isFrost = Math.random() < WINTER_PARTICLE_CONFIG.frostRatio;
  const opacityRange = isFrost
    ? WINTER_PARTICLE_CONFIG.frostOpacityRange
    : WINTER_PARTICLE_CONFIG.emberOpacityRange;

  return {
    x: Math.random() * width,
    y: startFromTop ? -randomBetween(4, 24) : Math.random() * height,
    radius: isFrost ? randomBetween(0.9, 2.1) : randomBetween(0.8, 1.8),
    speedY: isFrost ? randomBetween(0.14, 0.34) : randomBetween(0.08, 0.22),
    swayAmp: randomBetween(0.12, 0.38),
    swaySpeed: randomBetween(0.004, 0.011),
    swayPhase: Math.random() * Math.PI * 2,
    driftX: randomBetween(-0.08, 0.08),
    rgb: isFrost
      ? WINTER_PARTICLE_CONFIG.frostColor
      : WINTER_PARTICLE_CONFIG.emberColor,
    baseOpacity: randomBetween(opacityRange[0], opacityRange[1]),
    twinklePhase: Math.random() * Math.PI * 2,
    twinkleSpeed: randomBetween(0.008, 0.018),
    isFrost,
  };
}

function createSnowball(targetX, targetY, viewportW, viewportH) {
  // Launch from lower opposite/side area so the throw arc is always clearly visible
  const fromLeft = targetX >= viewportW / 2 ? true : targetX < viewportW / 2 ? false : Math.random() < 0.5;
  const startX = fromLeft ? randomBetween(-20, 40) : randomBetween(viewportW - 40, viewportW + 20);
  const startY = Math.min(viewportH + 10, Math.max(targetY + randomBetween(170, 290), viewportH * 0.72));

  const distance = Math.hypot(targetX - startX, targetY - startY);
  const duration = Math.min(540, Math.max(360, distance * 0.62));

  // Parabolic arc lifted smoothly above the straight path
  const ctrlX = (startX + targetX) * 0.5 + (fromLeft ? -25 : 25);
  const ctrlY = Math.min(startY, targetY) - randomBetween(110, 190);

  return {
    startX,
    startY,
    ctrlX,
    ctrlY,
    targetX,
    targetY,
    startTime: performance.now(),
    duration,
    trail: [],
  };
}

function createSplatLobes() {
  const count = 11;
  const lobes = [];
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + randomBetween(-0.18, 0.18);
    lobes.push({
      angle,
      dist: randomBetween(8, 22),
      radius: randomBetween(6, 13),
    });
  }
  return lobes;
}

function evalQuadBezier(p0, p1, p2, t) {
  const inv = 1 - t;
  return inv * inv * p0 + 2 * inv * t * p1 + t * t * p2;
}

/**
 * [WINTER-THEME] Lightweight zero-dependency HTML5 canvas overlay.
 * - Background layer (z-[1]): 32 slow-drifting frost specks & warm golden ember dust.
 * - Interaction layer (z-[60]): Auto-throws a crisp ice ball to any clicked button/link
 *   that hits the exact point and splatters outward in all directions.
 */
export default function WinterAtmosphere() {
  const { enabled, isFeatureActive, mounted } = useWinterMode();
  const canvasRef = useRef(null);
  const fxCanvasRef = useRef(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);

    const handleChange = (e) => setReducedMotion(e.matches);
    if (mq.addEventListener) {
      mq.addEventListener("change", handleChange);
      return () => mq.removeEventListener("change", handleChange);
    }
    mq.addListener(handleChange);
    return () => mq.removeListener(handleChange);
  }, []);

  // Ambient slow-drifting snow & ember particles (behind content)
  useEffect(() => {
    if (!isFeatureActive || !mounted || !enabled || reducedMotion) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = null;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let isPageVisible = !document.hidden;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const particles = Array.from({ length: WINTER_PARTICLE_CONFIG.count }, () =>
      createParticle(width, height, false)
    );

    const drawFrame = () => {
      if (!isPageVisible) return;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.swayPhase += p.swaySpeed;
        p.twinklePhase += p.twinkleSpeed;

        p.y += p.speedY;
        p.x += p.driftX + Math.sin(p.swayPhase) * p.swayAmp;

        if (p.y > height + 10) {
          particles[i] = createParticle(width, height, true);
          continue;
        }
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;

        const twinkle = 0.85 + 0.15 * Math.sin(p.twinklePhase);
        const alpha = p.baseOpacity * twinkle;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.rgb}, ${alpha.toFixed(3)})`;

        if (!p.isFrost) {
          ctx.shadowBlur = 6;
          ctx.shadowColor = `rgba(${p.rgb}, ${(alpha * 0.65).toFixed(3)})`;
        } else {
          ctx.shadowBlur = 3;
          ctx.shadowColor = `rgba(${p.rgb}, ${(alpha * 0.5).toFixed(3)})`;
        }

        ctx.fill();
      }

      ctx.shadowBlur = 0;
      rafId = window.requestAnimationFrame(drawFrame);
    };

    const handleVisibility = () => {
      isPageVisible = !document.hidden;
      if (isPageVisible) {
        if (rafId === null) rafId = window.requestAnimationFrame(drawFrame);
      } else if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    window.addEventListener("resize", resize, { passive: true });
    document.addEventListener("visibilitychange", handleVisibility);

    rafId = window.requestAnimationFrame(drawFrame);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", handleVisibility);
      ctx.clearRect(0, 0, width, height);
    };
  }, [enabled, isFeatureActive, mounted, reducedMotion]);

  // Interactive button-click thrown ice ball + 360° splatter FX
  useEffect(() => {
    if (!isFeatureActive || !WINTER_SNOWBALL_ENABLED || !mounted || !enabled) {
      return;
    }

    const fxCanvas = fxCanvasRef.current;
    if (!fxCanvas) return;

    const ctx = fxCanvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let rafId = null;

    const snowballs = [];
    const bursts = [];
    const rings = [];
    const splats = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      fxCanvas.width = Math.floor(width * dpr);
      fxCanvas.height = Math.floor(height * dpr);
      fxCanvas.style.width = `${width}px`;
      fxCanvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const spawnImpact = (x, y) => {
      // 1. Multi-lobed snow splatter mark at the hit point
      splats.push({
        x,
        y,
        bornAt: performance.now(),
        duration: 1200,
        lobes: createSplatLobes(),
      });

      // 2. Double expanding icy shockwave rings
      rings.push(
        { x, y, radius: 6, maxRadius: 58, alpha: 0.85, lineWidth: 2.2 },
        { x, y, radius: 2, maxRadius: 38, alpha: 0.65, lineWidth: 1.4 }
      );

      // 3. 30 radial snow chunks, mist droplets & ice shards flying outward in all directions
      const count = 30;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + randomBetween(-0.22, 0.22);
        const tier = Math.random();
        const isChunk = tier < 0.35;
        const isShard = tier >= 0.35 && tier < 0.62;
        const isWarmSpark = i % 7 === 0;

        const speed = isChunk
          ? randomBetween(2.2, 5.2)
          : isShard
            ? randomBetween(3.8, 7.6)
            : randomBetween(1.4, 4.4);

        bursts.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - randomBetween(0.2, 1.8),
          radius: isChunk
            ? randomBetween(3.2, 5.8)
            : isShard
              ? randomBetween(2.0, 3.8)
              : randomBetween(1.4, 2.8),
          alpha: isChunk ? 0.95 : isWarmSpark ? 0.85 : 0.9,
          decay: isChunk ? randomBetween(0.016, 0.026) : randomBetween(0.02, 0.032),
          drag: isShard ? 0.93 : 0.91,
          gravity: isChunk ? 0.19 : 0.12,
          kind: isShard ? "shard" : "snow",
          rotation: Math.random() * Math.PI * 2,
          rotSpeed: randomBetween(-0.18, 0.18),
          rgb: isWarmSpark ? "251, 191, 36" : isChunk ? "248, 252, 255" : "224, 242, 254",
        });
      }
    };

    const tick = () => {
      const now = performance.now();
      ctx.clearRect(0, 0, width, height);

      // Draw lingering melted snow splatters on the clicked point
      for (let i = splats.length - 1; i >= 0; i--) {
        const s = splats[i];
        const age = now - s.bornAt;
        const p = age / s.duration;
        if (p >= 1) {
          splats.splice(i, 1);
          continue;
        }

        // Fast expand (0 -> 0.14), brief hold, smooth fade/melt
        const expand = p < 0.14 ? 0.3 + (p / 0.14) * 0.7 : 1 + (p - 0.14) * 0.18;
        const alpha = p < 0.25 ? 0.78 : 0.78 * (1 - (p - 0.25) / 0.75);

        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.scale(expand, expand);

        // Central snow puff
        const centerGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, 20);
        centerGrad.addColorStop(0, `rgba(255, 255, 255, ${(alpha * 0.85).toFixed(3)})`);
        centerGrad.addColorStop(0.55, `rgba(224, 242, 254, ${(alpha * 0.55).toFixed(3)})`);
        centerGrad.addColorStop(1, "rgba(186, 230, 253, 0)");

        ctx.beginPath();
        ctx.arc(0, 0, 20, 0, Math.PI * 2);
        ctx.fillStyle = centerGrad;
        ctx.fill();

        // Irregular outward splash lobes
        for (let j = 0; j < s.lobes.length; j++) {
          const lobe = s.lobes[j];
          const lx = Math.cos(lobe.angle) * lobe.dist;
          const ly = Math.sin(lobe.angle) * lobe.dist;
          ctx.beginPath();
          ctx.arc(lx, ly, lobe.radius, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(240, 249, 255, ${(alpha * 0.52).toFixed(3)})`;
          ctx.fill();
        }

        ctx.restore();
      }

      // Update & draw flying ice balls
      for (let i = snowballs.length - 1; i >= 0; i--) {
        const ball = snowballs[i];
        const t = Math.min(1, Math.max(0, (now - ball.startTime) / ball.duration));
        // Slight ease-in-out / snappy whip into the target
        const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

        const x = evalQuadBezier(ball.startX, ball.ctrlX, ball.targetX, eased);
        const y = evalQuadBezier(ball.startY, ball.ctrlY, ball.targetY, eased);

        ball.trail.push({ x, y, life: 1 });
        if (ball.trail.length > 14) ball.trail.shift();

        // Draw crisp snowy motion trail
        for (let j = 0; j < ball.trail.length; j++) {
          const pt = ball.trail[j];
          pt.life -= 0.075;
          if (pt.life <= 0) continue;
          const progress = (j + 1) / ball.trail.length;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 2 + progress * 6.5, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(224, 242, 254, ${(pt.life * progress * 0.48).toFixed(3)})`;
          ctx.fill();
        }

        // Draw 3D-lit snowball projectile
        const size = 14 - eased * 3;
        ctx.save();
        ctx.shadowBlur = 18;
        ctx.shadowColor = "rgba(186, 230, 253, 0.9)";
        const grad = ctx.createRadialGradient(
          x - size * 0.32,
          y - size * 0.32,
          size * 0.1,
          x,
          y,
          size
        );
        grad.addColorStop(0, "rgba(255, 255, 255, 1)");
        grad.addColorStop(0.6, "rgba(224, 242, 254, 0.96)");
        grad.addColorStop(1, "rgba(125, 211, 252, 0.45)");

        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.restore();

        if (t >= 1) {
          spawnImpact(ball.targetX, ball.targetY);
          snowballs.splice(i, 1);
        }
      }

      // Draw expanding frost impact rings
      for (let i = rings.length - 1; i >= 0; i--) {
        const ring = rings[i];
        ring.radius += (ring.maxRadius - ring.radius) * 0.2 + 0.9;
        ring.alpha -= 0.04;
        if (ring.alpha <= 0) {
          rings.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, ring.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(224, 242, 254, ${ring.alpha.toFixed(3)})`;
        ctx.lineWidth = ring.lineWidth;
        ctx.stroke();
      }

      // Draw radial 360° splatter chunks & ice shards
      for (let i = bursts.length - 1; i >= 0; i--) {
        const d = bursts[i];
        d.x += d.vx;
        d.y += d.vy;
        d.vx *= d.drag;
        d.vy = d.vy * d.drag + d.gravity;
        d.rotation += d.rotSpeed;
        d.alpha -= d.decay;

        if (d.alpha <= 0) {
          bursts.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.translate(d.x, d.y);
        ctx.rotate(d.rotation);
        ctx.fillStyle = `rgba(${d.rgb}, ${d.alpha.toFixed(3)})`;

        if (d.kind === "shard") {
          // Diamond ice crystal shard
          const r = d.radius;
          ctx.beginPath();
          ctx.moveTo(0, -r * 1.4);
          ctx.lineTo(r * 0.8, 0);
          ctx.lineTo(0, r * 1.4);
          ctx.lineTo(-r * 0.8, 0);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, d.radius, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      if (
        snowballs.length > 0 ||
        bursts.length > 0 ||
        rings.length > 0 ||
        splats.length > 0
      ) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = null;
        ctx.clearRect(0, 0, width, height);
      }
    };

    const handlePointerDown = (e) => {
      if (e.button === 2) return;
      const target = e.target;
      if (target instanceof Element && target.closest("input, textarea, select")) {
        return;
      }

      snowballs.push(createSnowball(e.clientX, e.clientY, width, height));
      if (rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pointerdown", handlePointerDown, true);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointerdown", handlePointerDown, true);
      ctx.clearRect(0, 0, width, height);
    };
  }, [enabled, isFeatureActive, mounted]);

  if (!isFeatureActive || !mounted) return null;

  return (
    <>
      {!reducedMotion && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className={`fixed inset-0 pointer-events-none z-[1] transition-opacity duration-700 ${
            enabled ? "opacity-100" : "opacity-0"
          }`}
        />
      )}
      <canvas
        ref={fxCanvasRef}
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none z-[60]"
      />
    </>
  );
}
