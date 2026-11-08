"use client";

import { motion, useReducedMotion } from "framer-motion";
import DiyaArtwork from "./DiyaArtwork";
import { triggerSparkBurst } from "./SparkBurst";

export default function FloatingDiya({
  side = "left",
  visible = true,
  delay = 0,
  flameDuration = "2.8s",
  flameDelay = "0s",
}) {
  const reducedMotion = useReducedMotion();

  const handleClick = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    triggerSparkBurst(rect.left + rect.width / 2, rect.top + rect.height * 0.26, {
      intensity: 1,
    });
  };

  return (
    <motion.button
      type="button"
      className={`diwali-floating-diya side-${side}`}
      aria-label="Light a Diwali spark"
      title="Light a diya"
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      data-diwali-diya
      initial={{ opacity: 0, y: 26, scale: 0.92 }}
      animate={
        visible
          ? { opacity: 0.9, y: 0, scale: 1 }
          : { opacity: 0, y: 26, scale: 0.92 }
      }
      transition={
        reducedMotion
          ? { duration: 0 }
          : { duration: 1.2, ease: [0.16, 1, 0.3, 1], delay: visible ? delay : 0 }
      }
      onClick={handleClick}
      style={{ pointerEvents: visible ? "auto" : "none" }}
    >
      <DiyaArtwork
        animated={visible && !reducedMotion}
        flameDuration={flameDuration}
        flameDelay={flameDelay}
      />
    </motion.button>
  );
}
