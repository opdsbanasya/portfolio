/**
 * [WINTER-THEME] Master configuration for the Jaipur Winter Evening seasonal theme.
 *
 * To pause instantly without deleting files: set WINTER_THEME_ENABLED to false.
 * To remove completely in March: delete components/seasonal/winter/ and search
 * for "[WINTER-THEME]" to clean up the 5 tagged touchpoints.
 */

export const WINTER_THEME_ENABLED = true;

export const WINTER_STORAGE_KEY = "jaipur-winter-mode";
export const WINTER_DEFAULT_ENABLED = true;

export const WINTER_PARTICLE_CONFIG = {
  count: 32,
  frostColor: "224, 242, 254", // #e0f2fe
  frostOpacityRange: [0.25, 0.35],
  emberColor: "251, 191, 36", // #fbbf24
  emberOpacityRange: [0.2, 0.3],
  frostRatio: 0.65, // ~21 frost specks, ~11 warm golden ember dust
};

export const WINTER_SNOWBALL_ENABLED = true;
