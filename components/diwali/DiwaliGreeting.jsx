"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Rocket } from "lucide-react";
import { useLenis } from "@studio-freight/react-lenis";
import { useDiwali } from "./DiwaliExperience";
import DiyaArtwork from "./DiyaArtwork";
import { triggerSparkBurst, triggerSkyShot } from "./SparkBurst";

const GREETING_DIYAS = [
  { width: 32, duration: "3.2s", delay: "-2.1s" },
  { width: 38, duration: "2.7s", delay: "-0.8s" },
  { width: 44, duration: "2.4s", delay: "-1.5s" },
  { width: 38, duration: "2.9s", delay: "-0.3s" },
  { width: 32, duration: "3.4s", delay: "-2.6s" },
];

export default function DiwaliGreeting() {
  const { enabled, ready } = useDiwali();
  const reducedMotion = useReducedMotion();
  const lenis = useLenis();
  const active = ready && enabled;
  const [launching, setLaunching] = useState(false);
  const buttonRef = useRef(null);
  const resetTimer = useRef(null);

  useEffect(() => () => clearTimeout(resetTimer.current), []);

  const handleLaunch = () => {
    if (launching) return;

    if (active && !reducedMotion) {
      const rect = buttonRef.current?.getBoundingClientRect();
      const duration = 1900;

      if (rect) {
        triggerSkyShot({
          startX: rect.left + rect.width / 2,
          startY: rect.top + rect.height / 2,
          endX: window.innerWidth / 2,
          endY: Math.max(110, Math.min(window.innerHeight * 0.18, 190)),
          duration,
        });
      }

      setLaunching(true);
      resetTimer.current = setTimeout(() => setLaunching(false), duration + 700);

      if (lenis) {
        lenis.scrollTo(0, {
          duration: duration / 1000,
          easing: (t) => 1 - Math.pow(1 - t, 3),
        });
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      return;
    }

    if (lenis) lenis.scrollTo(0, { immediate: true });
    else window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
  };

  const handleDiyaClick = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    triggerSparkBurst(rect.left + rect.width / 2, rect.top + rect.height * 0.26, {
      intensity: 0.9,
    });
  };

  return (
    <section
      id="diwali-greeting"
      className={`diwali-greeting ${active ? "is-active" : ""}`}
      aria-labelledby="diwali-greeting-title"
    >
      <div className="diwali-greeting-glow" aria-hidden="true" />
      <motion.div
        className="diwali-greeting-inner"
        initial={reducedMotion ? false : { opacity: 0, y: 22 }}
        whileInView={reducedMotion ? undefined : { opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="diwali-greeting-ornament" aria-hidden="true">
          <span className="diwali-greeting-line" />
          <span className="diwali-greeting-diamond">◆</span>
          <span className="diwali-greeting-line is-reverse" />
        </div>

        <p className="diwali-greeting-eyebrow">DIWALI EDITION · 2026</p>
        <h2 id="diwali-greeting-title" lang="hi" className="diwali-greeting-title">
          शुभ दीपावली <span aria-hidden="true">🪔</span>
        </h2>
        <p className="diwali-greeting-subtitle">Wishing You a Bright &amp; Beautiful Diwali</p>
        <p className="diwali-greeting-message">
          May your life be filled with new opportunities, creativity and endless possibilities.
        </p>

        <div className="diwali-greeting-diyas" aria-hidden={!active}>
          {GREETING_DIYAS.map((diya, index) => (
            <button
              key={index}
              type="button"
              className="diwali-greeting-diya hover-target"
              style={{ width: diya.width }}
              aria-label="Light a Diwali spark"
              aria-hidden={!active}
              tabIndex={active ? 0 : -1}
              data-diwali-diya
              onClick={handleDiyaClick}
            >
              <DiyaArtwork
                animated={active && !reducedMotion}
                flameDuration={diya.duration}
                flameDelay={diya.delay}
              />
            </button>
          ))}
        </div>

        <div className="diwali-launch-wrap">
          <button
            ref={buttonRef}
            type="button"
            className="diwali-launch-button hover-target"
            onClick={handleLaunch}
            disabled={launching}
            aria-busy={launching}
            data-diwali-sky-button
            aria-label={
              active && !reducedMotion
                ? "Launch a sky shot and scroll back to the top"
                : "Scroll back to the top"
            }
          >
            <Rocket
              size={15}
              aria-hidden="true"
              className={launching ? "diwali-launch-icon is-launching" : "diwali-launch-icon"}
            />
            <span>
              {!active || reducedMotion
                ? "Back to Top"
                : launching
                  ? "Sky Shot Away"
                  : "Light Up the Sky"}
            </span>
          </button>
        </div>
      </motion.div>
    </section>
  );
}
