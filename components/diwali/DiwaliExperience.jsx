"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { usePathname } from "next/navigation";
import FloatingDiya from "./FloatingDiya";
import SparkBurst from "./SparkBurst";

const STORAGE_KEY = "dharm-diwali-enabled";

const DiwaliContext = createContext({
  enabled: true,
  ready: false,
  reducedMotion: false,
  toggle: () => {},
});

export function useDiwali() {
  return useContext(DiwaliContext);
}

export function DiwaliProvider({ children }) {
  const [enabled, setEnabled] = useState(true);
  const [ready, setReady] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored === "off") setEnabled(false);
    } catch {
      /* localStorage can be unavailable in private modes */
    }

    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => setReducedMotion(media.matches);
    syncMotion();
    media.addEventListener?.("change", syncMotion);
    setReady(true);

    return () => media.removeEventListener?.("change", syncMotion);
  }, []);

  const toggle = useCallback(() => {
    setEnabled((current) => {
      const next = !current;
      try {
        window.localStorage.setItem(STORAGE_KEY, next ? "on" : "off");
      } catch {
        /* ignore storage failures */
      }
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({ enabled, ready, reducedMotion, toggle }),
    [enabled, ready, reducedMotion, toggle]
  );

  return <DiwaliContext.Provider value={value}>{children}</DiwaliContext.Provider>;
}

/**
 * Global festive layer: two floating diyas and the click-triggered spark canvas.
 * The hero particles live inside HeroDiwali so they never drift over project cards.
 */
export default function DiwaliExperience() {
  const { enabled, ready, reducedMotion } = useDiwali();
  const pathname = usePathname();
  const [nearPageEnd, setNearPageEnd] = useState(false);
  const [heroVisible, setHeroVisible] = useState(false);
  const [hasHero, setHasHero] = useState(false);
  const [isWide, setIsWide] = useState(false);
  const active = ready && enabled;

  useEffect(() => {
    const contact = document.getElementById("contact");
    const footer = document.querySelector("footer");
    if (!contact && !footer) {
      setNearPageEnd(false);
      return;
    }

    const visible = new Set();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) visible.add(entry.target);
          else visible.delete(entry.target);
        });
        setNearPageEnd(visible.size > 0);
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.01 }
    );

    if (contact) observer.observe(contact);
    if (footer) observer.observe(footer);

    return () => observer.disconnect();
  }, [pathname]);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1536px)");
    const syncWidth = () => setIsWide(media.matches);
    syncWidth();
    media.addEventListener?.("change", syncWidth);

    const hero = document.getElementById("home");
    let observer = null;
    if (hero) {
      setHasHero(true);
      observer = new IntersectionObserver(
        ([entry]) => setHeroVisible(entry.isIntersecting),
        { threshold: 0.08 }
      );
      observer.observe(hero);
    } else {
      setHasHero(false);
      setHeroVisible(false);
    }

    return () => {
      media.removeEventListener?.("change", syncWidth);
      observer?.disconnect();
    };
  }, [pathname]);

  // On narrower screens the fixed diyas would sit over full-width content,
  // so they only stay visible while the hero is on screen.
  const showFloating =
    active && !nearPageEnd && hasHero && (isWide || heroVisible);

  return (
    <>
      <SparkBurst active={active && !reducedMotion} />
      <FloatingDiya
        side="left"
        visible={showFloating}
        delay={0.2}
        flameDuration="2.9s"
        flameDelay="-0.4s"
      />
      <FloatingDiya
        side="right"
        visible={showFloating}
        delay={0.45}
        flameDuration="2.5s"
        flameDelay="-1.2s"
      />
    </>
  );
}
