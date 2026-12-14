"use client";

import { createContext, useContext, useEffect, useState, useCallback } from "react";
import {
  WINTER_THEME_ENABLED,
  WINTER_STORAGE_KEY,
  WINTER_DEFAULT_ENABLED,
} from "./winter-config";

const WinterModeContext = createContext({
  enabled: false,
  isFeatureActive: false,
  mounted: false,
  toggleWinter: () => {},
});

/**
 * [WINTER-THEME] Context provider for Jaipur Winter Evening mode.
 * Hydration-safe: syncs localStorage and <html data-winter="on|off"> in useEffect.
 */
export function WinterModeProvider({ children }) {
  const [enabled, setEnabled] = useState(
    WINTER_THEME_ENABLED ? WINTER_DEFAULT_ENABLED : false
  );
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);

    if (!WINTER_THEME_ENABLED) {
      delete document.documentElement.dataset.winter;
      return;
    }

    let initial = WINTER_DEFAULT_ENABLED;
    try {
      const saved = window.localStorage.getItem(WINTER_STORAGE_KEY);
      if (saved === "true") initial = true;
      else if (saved === "false") initial = false;
    } catch {
      // Ignore storage access errors (e.g., restricted browsing modes)
    }

    setEnabled(initial);
    document.documentElement.dataset.winter = initial ? "on" : "off";

    return () => {
      delete document.documentElement.dataset.winter;
    };
  }, []);

  useEffect(() => {
    if (!mounted || !WINTER_THEME_ENABLED) return;
    document.documentElement.dataset.winter = enabled ? "on" : "off";
  }, [enabled, mounted]);

  const toggleWinter = useCallback(() => {
    if (!WINTER_THEME_ENABLED) return;
    setEnabled((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(WINTER_STORAGE_KEY, String(next));
      } catch {
        // Ignore storage write errors
      }
      return next;
    });
  }, []);

  return (
    <WinterModeContext.Provider
      value={{
        enabled: WINTER_THEME_ENABLED && enabled,
        isFeatureActive: WINTER_THEME_ENABLED,
        mounted,
        toggleWinter,
      }}
    >
      {children}
    </WinterModeContext.Provider>
  );
}

export function useWinterMode() {
  return useContext(WinterModeContext);
}
