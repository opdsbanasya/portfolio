"use client";

import { Snowflake } from "lucide-react";
import { useWinterMode } from "./WinterModeProvider";

/**
 * [WINTER-THEME] Sleek navbar toggle button for Jaipur Winter Mode.
 * Automatically renders null when WINTER_THEME_ENABLED is false.
 */
export default function WinterToggle({ className = "", showLabel = false }) {
  const { enabled, isFeatureActive, mounted, toggleWinter } = useWinterMode();

  if (!isFeatureActive) return null;

  const isActive = mounted ? enabled : true;

  return (
    <button
      type="button"
      onClick={toggleWinter}
      aria-label={isActive ? "Disable Winter Mode" : "Enable Winter Mode"}
      aria-pressed={isActive}
      title={isActive ? "Winter Mode: ON" : "Winter Mode: OFF"}
      className={`inline-flex items-center justify-center gap-1.5 rounded-full border transition-all duration-300 backdrop-blur-md ${
        isActive
          ? "border-sky-200/30 bg-sky-200/10 text-sky-200 shadow-[0_0_12px_rgba(186,230,253,0.18)] hover:border-sky-200/50 hover:bg-sky-200/15"
          : "border-white/10 bg-white/5 text-slate-400 hover:border-amber-400/40 hover:text-amber-200"
      } ${showLabel ? "px-3 py-1.5 text-xs font-mono" : "w-8 h-8"} ${className}`}
    >
      <Snowflake
        size={14}
        className={`transition-transform duration-500 ${
          isActive ? "rotate-12 text-sky-200" : "rotate-0 text-slate-400"
        }`}
      />
      {showLabel && <span>Winter Mode: {isActive ? "On" : "Off"}</span>}
    </button>
  );
}
