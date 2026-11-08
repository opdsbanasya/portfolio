"use client";

import { useReducedMotion } from "framer-motion";
import { useDiwali } from "./DiwaliExperience";
import GoldenParticles from "./GoldenParticles";
import DiyaArtwork from "./DiyaArtwork";
import { triggerSparkBurst } from "./SparkBurst";

const SPARKS = [
  { left: "13%", top: "28%", size: 3, delay: "-2s", duration: "13s", dx: "24px" },
  { left: "31%", top: "17%", size: 2, delay: "-7s", duration: "15s", dx: "-18px" },
  { left: "67%", top: "21%", size: 2.5, delay: "-4s", duration: "14s", dx: "20px" },
  { left: "83%", top: "38%", size: 3, delay: "-10s", duration: "16s", dx: "-26px" },
  { left: "47%", top: "72%", size: 2, delay: "-5.5s", duration: "12s", dx: "16px" },
  { left: "75%", top: "66%", size: 2.5, delay: "-1s", duration: "17s", dx: "-20px" },
  { left: "21%", top: "62%", size: 2, delay: "-8.5s", duration: "15s", dx: "22px" },
];

export default function HeroDiwali() {
  const { enabled, ready } = useDiwali();
  const reducedMotion = useReducedMotion();
  const active = ready && enabled;

  const handleDiyaClick = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    triggerSparkBurst(rect.left + rect.width / 2, rect.top + rect.height * 0.3, {
      intensity: 0.8,
    });
  };

  return (
    <div className={`diwali-hero ${active ? "is-active" : ""}`}>
      <div className="diwali-hero-aura" aria-hidden="true" />
      <GoldenParticles active={active && !reducedMotion} />

      <div className="diwali-hero-sparks" aria-hidden="true">
        {SPARKS.map((spark, index) => (
          <span
            key={index}
            style={{
              left: spark.left,
              top: spark.top,
              width: spark.size,
              height: spark.size,
              "--spark-delay": spark.delay,
              "--spark-duration": spark.duration,
              "--spark-dx": spark.dx,
            }}
          />
        ))}
      </div>

      <button
        type="button"
        className="diwali-hero-diya"
        aria-label="Light a Diwali spark"
        title="Light a diya"
        aria-hidden={!active}
        tabIndex={active ? 0 : -1}
        data-diwali-diya
        onClick={handleDiyaClick}
      >
        <DiyaArtwork animated={active && !reducedMotion} flameDuration="3.1s" flameDelay="-1.6s" />
      </button>
    </div>
  );
}
