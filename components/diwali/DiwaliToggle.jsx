"use client";

import { useDiwali } from "./DiwaliExperience";
import DiyaArtwork from "./DiyaArtwork";
import { useReducedMotion } from "framer-motion";

export default function DiwaliToggle() {
  const { enabled, toggle } = useDiwali();
  const reducedMotion = useReducedMotion();

  return (
    <button
      type="button"
      className={`diwali-toggle ${enabled ? "is-on" : ""}`}
      onClick={toggle}
      aria-pressed={enabled}
      aria-label={enabled ? "Disable Diwali festive effects" : "Enable Diwali festive effects"}
      title={enabled ? "Diwali mode on" : "Diwali mode off"}
    >
      <span className="diwali-toggle-halo" aria-hidden="true" />
      <DiyaArtwork
        className="diwali-toggle-art"
        animated={enabled && !reducedMotion}
        flameDuration="2.4s"
        flameDelay="-0.7s"
      />
      <span className="diwali-toggle-tip" aria-hidden="true">
        Diwali
      </span>
    </button>
  );
}
