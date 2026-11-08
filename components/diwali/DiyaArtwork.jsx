"use client";

import { useId } from "react";

/**
 * Hand-built brass diya illustration.
 * SVG stays crisp at every size, weighs a few KB, and needs no external asset.
 */
export default function DiyaArtwork({
  className = "",
  animated = true,
  title,
  flameDuration = "2.8s",
  flameDelay = "0s",
}) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const id = (name) => `${name}-${uid}`;

  return (
    <svg
      viewBox="0 0 140 170"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`diya-artwork ${animated ? "is-animated" : ""} ${className}`.trim()}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : "true"}
      focusable="false"
      style={{ "--flicker-duration": flameDuration, "--flicker-delay": flameDelay }}
    >
      {title ? <title>{title}</title> : null}

      <defs>
        <radialGradient id={id("flame-glow")} cx="50%" cy="50%" r="50%">
          <stop stopColor="#FFCC70" stopOpacity="0.5" />
          <stop offset="0.42" stopColor="#F5A623" stopOpacity="0.16" />
          <stop offset="1" stopColor="#F5A623" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={id("flame-outer")} cx="50%" cy="74%" r="62%">
          <stop offset="0" stopColor="#FFF4CB" />
          <stop offset="0.32" stopColor="#FFCC70" />
          <stop offset="0.7" stopColor="#F5A623" />
          <stop offset="1" stopColor="#E6771B" stopOpacity="0.92" />
        </radialGradient>
        <linearGradient id={id("flame-inner")} x1="70" y1="51" x2="70" y2="92" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFFEF8" />
          <stop offset="0.46" stopColor="#FFEDBA" />
          <stop offset="1" stopColor="#FFB347" />
        </linearGradient>
        <linearGradient id={id("brass")} x1="18" y1="92" x2="122" y2="138" gradientUnits="userSpaceOnUse">
          <stop stopColor="#5C3A16" />
          <stop offset="0.18" stopColor="#B97A2E" />
          <stop offset="0.42" stopColor="#F3D18A" />
          <stop offset="0.58" stopColor="#C98C3A" />
          <stop offset="0.82" stopColor="#8A5A20" />
          <stop offset="1" stopColor="#3E260F" />
        </linearGradient>
        <linearGradient id={id("rim")} x1="20" y1="88" x2="120" y2="106" gradientUnits="userSpaceOnUse">
          <stop stopColor="#7A4E1C" />
          <stop offset="0.3" stopColor="#F7DB9D" />
          <stop offset="0.55" stopColor="#B77B2E" />
          <stop offset="0.78" stopColor="#F0C979" />
          <stop offset="1" stopColor="#583512" />
        </linearGradient>
        <linearGradient id={id("saucer")} x1="30" y1="141" x2="110" y2="155" gradientUnits="userSpaceOnUse">
          <stop stopColor="#C98C3A" />
          <stop offset="0.55" stopColor="#84521E" />
          <stop offset="1" stopColor="#3D250F" />
        </linearGradient>
        <radialGradient id={id("oil")} cx="50%" cy="50%" r="50%">
          <stop stopColor="#8C5A1C" />
          <stop offset="0.62" stopColor="#5A3510" />
          <stop offset="1" stopColor="#2E1908" />
        </radialGradient>
        <filter id={id("soft")} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2.6" />
        </filter>
      </defs>

      <ellipse cx="70" cy="153" rx="45" ry="8" fill="#000" opacity="0.55" filter={`url(#${id("soft")})`} />
      <ellipse className="diya-flame-glow" cx="70" cy="62" rx="51" ry="58" fill={`url(#${id("flame-glow")})`} />

      <ellipse cx="70" cy="148" rx="40" ry="9" fill={`url(#${id("saucer")})`} stroke="#3B2410" strokeWidth="0.8" />
      <ellipse cx="70" cy="146.5" rx="31" ry="6.5" fill="none" stroke="#F4D28C" strokeOpacity="0.18" />

      <path
        d="M18 97C22 120 43 135 70 135C97 135 118 120 122 97C111 108 92 114 70 114C48 114 29 108 18 97Z"
        fill={`url(#${id("brass")})`}
        stroke="#3A230E"
        strokeWidth="0.7"
      />
      <path d="M57 135C57 142 62 145 70 145C78 145 83 142 83 135" fill="#6E4619" stroke="#3A230E" strokeWidth="0.7" />
      <ellipse cx="70" cy="97" rx="52" ry="12" fill={`url(#${id("rim")})`} stroke="#3A230E" strokeWidth="0.8" />
      <ellipse cx="70" cy="95.5" rx="43" ry="8" fill="#2B1608" />
      <ellipse cx="70" cy="95" rx="35" ry="5.5" fill={`url(#${id("oil")})`} />
      <ellipse cx="63" cy="93.6" rx="13" ry="2" fill="#FFE29A" opacity="0.14" />

      <path d="M28 106C38 119 53 125 70 125C87 125 102 119 112 106" stroke="#FFE6A6" strokeOpacity="0.22" />
      <path d="M36 111C45 119 57 122 70 122C83 122 95 119 104 111" stroke="#3A230E" strokeOpacity="0.35" strokeWidth="0.8" />
      <path d="M70 117L73.2 121.2L70 126L66.8 121.2L70 117Z" fill="#F4D28C" opacity="0.28" />
      <path d="M62 118.5C64.2 120.9 65 122.5 65 124M78 118.5C75.8 120.9 75 122.5 75 124" stroke="#F4D28C" strokeOpacity="0.25" strokeWidth="0.8" strokeLinecap="round" />
      <path d="M28 90.5C38 86 53 83.8 70 83.8C87 83.8 102 86 112 90.5" stroke="#FFF0C4" strokeOpacity="0.35" />
      <path d="M24 101C29 106 40 110 52 112" stroke="#FFE7AC" strokeOpacity="0.2" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M27 101C33 112 46 121 62 126" stroke="#FFF1C7" strokeOpacity="0.14" strokeWidth="2" strokeLinecap="round" />

      <path d="M69 94C69 91 70.4 88.5 71.5 86.5" stroke="#332114" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="71.5" cy="86.5" r="1.5" fill="#FFCC70" />

      <g className="diya-flame-group">
        <path
          d="M70 34C61 55 54 66 58 80C60 88 65 93 70 93C75 93 80 88 82 80C86 66 79 55 70 34Z"
          fill={`url(#${id("flame-outer")})`}
          opacity="0.95"
        />
        <g className="diya-flame-core">
          <path
            d="M70 52C66 64 62 72 64 82C65 88 68 91 70 91C72 91 75 88 76 82C78 72 74 64 70 52Z"
            fill={`url(#${id("flame-inner")})`}
          />
          <path d="M70 68C68 74 67.2 79 69 84C69.8 86.5 71.8 84.5 71.2 80.5C70.8 76 70.4 72 70 68Z" fill="#FFFDF5" opacity="0.9" />
          <ellipse cx="70" cy="90" rx="4.6" ry="1.8" fill="#6FB8FF" opacity="0.35" />
        </g>
      </g>
      <circle cx="64" cy="81" r="1" fill="#FFE7A8" opacity="0.8" />
    </svg>
  );
}
