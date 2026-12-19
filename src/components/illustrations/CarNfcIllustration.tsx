"use client";

import { useId } from "react";

interface CarNfcIllustrationProps {
  /** Accessible label for the illustration (localized). */
  label: string;
  className?: string;
}

const WAVE_CSS = `
@keyframes gotapCarNfcPulse {
  0% { transform: scale(0.85); opacity: 0.75; }
  70% { opacity: 0.14; }
  100% { transform: scale(4); opacity: 0; }
}
.gotap-car-nfc-wave {
  transform-box: fill-box;
  transform-origin: center;
  animation: gotapCarNfcPulse 3.2s ease-out infinite;
}
@media (prefers-reduced-motion: reduce) {
  .gotap-car-nfc-wave {
    animation: none;
    opacity: 0.3;
    transform: scale(1.6);
  }
}
`;

export default function CarNfcIllustration({ label, className }: CarNfcIllustrationProps) {
  const uid = useId().replace(/:/g, "");
  const id = (name: string) => `car-nfc-${uid}-${name}`;

  return (
    <svg
      viewBox="0 0 620 400"
      role="img"
      aria-label={label}
      preserveAspectRatio="xMidYMid slice"
      className={className}
    >
      <style>{WAVE_CSS}</style>

      <defs>
        <linearGradient id={id("bg")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#101216" />
          <stop offset="52%" stopColor="#1B1D23" />
          <stop offset="100%" stopColor="#0C0D10" />
        </linearGradient>

        <radialGradient id={id("glow")} cx="0.62" cy="0.42" r="0.6">
          <stop offset="0%" stopColor="#C6A568" stopOpacity="0.28" />
          <stop offset="45%" stopColor="#C6A568" stopOpacity="0.09" />
          <stop offset="100%" stopColor="#C6A568" stopOpacity="0" />
        </radialGradient>

        <radialGradient id={id("tealGlow")} cx="0.18" cy="0.85" r="0.5">
          <stop offset="0%" stopColor="#68B0B7" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#68B0B7" stopOpacity="0" />
        </radialGradient>

        <linearGradient id={id("body")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F4F2ED" />
          <stop offset="26%" stopColor="#C3C6CC" />
          <stop offset="62%" stopColor="#7C8189" />
          <stop offset="100%" stopColor="#3E4249" />
        </linearGradient>

        <linearGradient id={id("bodyShade")} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#000000" stopOpacity="0.42" />
          <stop offset="35%" stopColor="#000000" stopOpacity="0" />
          <stop offset="80%" stopColor="#FFFFFF" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.3" />
        </linearGradient>

        <linearGradient id={id("window")} x1="0" y1="0" x2="0.6" y2="1">
          <stop offset="0%" stopColor="#2D3C49" />
          <stop offset="55%" stopColor="#16212B" />
          <stop offset="100%" stopColor="#0B1117" />
        </linearGradient>

        <linearGradient id={id("gold")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F0DCAB" />
          <stop offset="45%" stopColor="#C6A568" />
          <stop offset="100%" stopColor="#9E7D45" />
        </linearGradient>

        <linearGradient id={id("phone")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#333740" />
          <stop offset="100%" stopColor="#15171C" />
        </linearGradient>

        <linearGradient id={id("screen")} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0%" stopColor="#121A22" />
          <stop offset="100%" stopColor="#0A0E13" />
        </linearGradient>

        <linearGradient id={id("road")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0D0E11" />
          <stop offset="100%" stopColor="#08090B" />
        </linearGradient>

        <filter id={id("blur")} x="-40%" y="-80%" width="180%" height="260%">
          <feGaussianBlur stdDeviation="9" />
        </filter>

        <filter id={id("softGlow")} x="-80%" y="-80%" width="260%" height="260%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
      </defs>

      {/* Background */}
      <rect width="620" height="400" fill={`url(#${id("bg")})`} />
      <rect width="620" height="400" fill={`url(#${id("glow")})`} />
      <rect width="620" height="400" fill={`url(#${id("tealGlow")})`} />

      {/* Subtle backdrop lines */}
      <g stroke="#C6A568" strokeOpacity="0.06" strokeWidth="1" fill="none" aria-hidden="true">
        <path d="M 20 92 L 600 12" />
        <path d="M 20 120 L 600 40" />
      </g>
      <circle
        cx="322"
        cy="214"
        r="182"
        fill="none"
        stroke="#C6A568"
        strokeOpacity="0.09"
        strokeWidth="1.2"
      />

      {/* Road */}
      <rect x="0" y="322" width="620" height="78" fill={`url(#${id("road")})`} />
      <line x1="0" y1="324" x2="620" y2="324" stroke="#C6A568" strokeOpacity="0.22" strokeWidth="1" />
      <line
        x1="0"
        y1="372"
        x2="620"
        y2="372"
        stroke="#2B2E35"
        strokeWidth="2"
        strokeDasharray="26 20"
      />

      {/* Ground shadow */}
      <ellipse
        cx="312"
        cy="331"
        rx="208"
        ry="19"
        fill="#000000"
        opacity="0.62"
        filter={`url(#${id("blur")})`}
      />

      {/* Car */}
      <g aria-hidden="true">
        {/* Body */}
        <path
          d="M 116 296
             C 96 292, 86 272, 88 246
             C 89 236, 94 228, 104 224
             L 176 214
             L 232 160
             C 248 148, 274 144, 305 146
             L 352 150
             C 392 154, 420 168, 444 196
             L 468 218
             L 514 230
             C 532 235, 542 250, 542 270
             C 542 285, 534 294, 518 296
             Z"
          fill={`url(#${id("body")})`}
        />
        <path
          d="M 116 296
             C 96 292, 86 272, 88 246
             C 89 236, 94 228, 104 224
             L 176 214
             L 232 160
             C 248 148, 274 144, 305 146
             L 352 150
             C 392 154, 420 168, 444 196
             L 468 218
             L 514 230
             C 532 235, 542 250, 542 270
             C 542 285, 534 294, 518 296
             Z"
          fill={`url(#${id("bodyShade")})`}
        />
        {/* Body highlight line */}
        <path
          d="M 104 229 L 176 220 L 236 166 C 252 155, 276 151, 305 153 L 350 157 C 388 161, 414 174, 437 199 L 464 223 L 512 235"
          fill="none"
          stroke="#FFFFFF"
          strokeOpacity="0.35"
          strokeWidth="1.6"
          strokeLinecap="round"
        />

        {/* Rear window */}
        <path
          d="M 190 211 L 241 166 C 254 160, 273 158, 298 159 L 298 211 Z"
          fill={`url(#${id("window")})`}
          stroke="#4A5763"
          strokeOpacity="0.7"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        {/* Front window */}
        <path
          d="M 310 159 L 347 162 C 382 166, 404 178, 423 199 L 430 211 L 310 211 Z"
          fill={`url(#${id("window")})`}
          stroke="#4A5763"
          strokeOpacity="0.7"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        {/* Window reflections */}
        <path d="M 214 200 L 246 172" stroke="#8FD3DA" strokeOpacity="0.25" strokeWidth="5" strokeLinecap="round" />
        <path d="M 328 199 L 370 172" stroke="#8FD3DA" strokeOpacity="0.22" strokeWidth="6" strokeLinecap="round" />
        <path d="M 356 199 L 388 179" stroke="#FFFFFF" strokeOpacity="0.12" strokeWidth="3" strokeLinecap="round" />

        {/* B-pillar */}
        <rect x="298" y="158" width="12" height="53" fill="#1A1C20" />
        {/* Door seams */}
        <path d="M 306 216 L 306 288" stroke="#17191D" strokeOpacity="0.5" strokeWidth="1.4" />
        <path d="M 200 216 L 194 290" stroke="#17191D" strokeOpacity="0.35" strokeWidth="1.2" />
        {/* Door handles */}
        <rect x="330" y="235" width="22" height="5" rx="2.5" fill="#181A1E" fillOpacity="0.75" />
        <rect x="214" y="235" width="22" height="5" rx="2.5" fill="#181A1E" fillOpacity="0.75" />
        {/* Side mirror */}
        <path d="M 440 210 C 447 205, 456 206, 460 212 C 460 216, 454 219, 447 218 L 439 216 Z" fill="#2B2E34" />

        {/* Lights */}
        <path d="M 516 234 L 539 245 C 541 249, 540 255, 536 256 L 514 244 Z" fill="#F6E6B8" opacity="0.92" />
        <path d="M 92 247 L 107 236 L 112 244 L 94 255 Z" fill="#E0574A" opacity="0.9" />

        {/* Wheels */}
        <g>
          <circle cx="176" cy="305" r="43" fill="#0D0E11" stroke="#2C3037" strokeWidth="2" />
          <circle cx="176" cy="305" r="25" fill="#1B1E23" stroke="#A9AEB6" strokeWidth="2.2" />
          <circle cx="176" cy="305" r="6" fill={`url(#${id("gold")})`} />
          <path d="M 176 280 L 176 294 M 201 305 L 187 305 M 176 330 L 176 316 M 151 305 L 165 305" stroke="#8E949D" strokeWidth="2" strokeLinecap="round" />
        </g>
        <g>
          <circle cx="420" cy="305" r="43" fill="#0D0E11" stroke="#2C3037" strokeWidth="2" />
          <circle cx="420" cy="305" r="25" fill="#1B1E23" stroke="#A9AEB6" strokeWidth="2.2" />
          <circle cx="420" cy="305" r="6" fill={`url(#${id("gold")})`} />
          <path d="M 420 280 L 420 294 M 445 305 L 431 305 M 420 330 L 420 316 M 395 305 L 409 305" stroke="#8E949D" strokeWidth="2" strokeLinecap="round" />
        </g>
      </g>

      {/* NFC sticker on the window */}
      <g aria-hidden="true">
        <circle
          cx="360"
          cy="188"
          r="24"
          fill="#E4CC94"
          opacity="0.42"
          filter={`url(#${id("softGlow")})`}
        />
        <rect
          x="340"
          y="168"
          width="40"
          height="40"
          rx="11"
          fill={`url(#${id("gold")})`}
          stroke="#F7E9C4"
          strokeOpacity="0.7"
          strokeWidth="1.2"
        />
        <circle cx="351" cy="188" r="2.4" fill="#1A1712" />
        <g fill="none" stroke="#1A1712" strokeWidth="2" strokeLinecap="round">
          <path d="M 356 184.5 A 5.5 5.5 0 0 1 356 191.5" />
          <path d="M 360 182 A 8.5 8.5 0 0 1 360 194" />
          <path d="M 364 179.5 A 11.5 11.5 0 0 1 364 196.5" />
        </g>
      </g>

      {/* Tap waves from the sticker */}
      <g fill="none" stroke="#E4CC94" aria-hidden="true">
        <circle cx="360" cy="188" r="52" strokeOpacity="0.18" strokeWidth="1.2" />
        <circle cx="360" cy="188" r="74" strokeOpacity="0.11" strokeWidth="1.1" />
        <circle cx="360" cy="188" r="96" strokeOpacity="0.07" strokeWidth="1" />

        <circle
          className="gotap-car-nfc-wave"
          cx="360"
          cy="188"
          r="22"
          strokeOpacity="0.8"
          strokeWidth="1.8"
          vectorEffect="non-scaling-stroke"
        />
        <circle
          className="gotap-car-nfc-wave"
          cx="360"
          cy="188"
          r="22"
          strokeOpacity="0.8"
          strokeWidth="1.8"
          vectorEffect="non-scaling-stroke"
          style={{ animationDelay: "1.05s" }}
        />
        <circle
          className="gotap-car-nfc-wave"
          cx="360"
          cy="188"
          r="22"
          strokeOpacity="0.8"
          strokeWidth="1.8"
          vectorEffect="non-scaling-stroke"
          style={{ animationDelay: "2.1s" }}
        />
      </g>

      {/* Phone tapping */}
      <g transform="rotate(12 514 120)" aria-hidden="true">
        <rect
          x="476"
          y="48"
          width="76"
          height="144"
          rx="17"
          fill={`url(#${id("phone")})`}
          stroke="#575C66"
          strokeOpacity="0.75"
          strokeWidth="1.4"
        />
        <rect x="482" y="58" width="64" height="124" rx="11" fill={`url(#${id("screen")})`} />
        <line x1="504" y1="64" x2="524" y2="64" stroke="#3A3F48" strokeWidth="2.4" strokeLinecap="round" />

        {/* Screen contactless mark */}
        <circle cx="506" cy="111" r="2.5" fill="#E4CC94" />
        <g fill="none" stroke="#E4CC94" strokeWidth="2" strokeLinecap="round">
          <path d="M 512 105 A 8 8 0 0 1 512 117" />
          <path d="M 517 101.5 A 12 12 0 0 1 517 120.5" />
          <path d="M 522 98 A 16 16 0 0 1 522 124" />
        </g>
        <text
          x="514"
          y="146"
          textAnchor="middle"
          fill="#E4CC94"
          fontSize="11"
          fontWeight="700"
          letterSpacing="2.4"
          fontFamily="ui-sans-serif, system-ui, sans-serif"
        >
          NFC
        </text>
        <rect x="502" y="168" width="24" height="4" rx="2" fill="#3A3F48" />
      </g>

      {/* Badge */}
      <g aria-hidden="true">
        <rect
          x="48"
          y="46"
          width="112"
          height="32"
          rx="16"
          fill="#C6A568"
          fillOpacity="0.1"
          stroke="#C6A568"
          strokeOpacity="0.38"
        />
        <circle cx="67" cy="62" r="2.3" fill="#E4CC94" />
        <g fill="none" stroke="#E4CC94" strokeWidth="1.8" strokeLinecap="round">
          <path d="M 72 57.5 A 6.5 6.5 0 0 1 72 66.5" />
          <path d="M 77 55 A 10.5 10.5 0 0 1 77 69" />
        </g>
        <text
          x="92"
          y="66"
          fill="#E4CC94"
          fontSize="11"
          fontWeight="700"
          letterSpacing="2.2"
          fontFamily="ui-sans-serif, system-ui, sans-serif"
        >
          NFC
        </text>
      </g>

      {/* Sparkles */}
      <g fill="#E4CC94" aria-hidden="true">
        <circle cx="276" cy="96" r="2" opacity="0.55" />
        <circle cx="566" cy="238" r="2.4" opacity="0.45" />
        <circle cx="590" cy="88" r="1.6" opacity="0.4" />
        <path d="M 420 50 L 422 56 L 428 58 L 422 60 L 420 66 L 418 60 L 412 58 L 418 56 Z" opacity="0.6" />
        <path d="M 86 170 L 87.5 174.5 L 92 176 L 87.5 177.5 L 86 182 L 84.5 177.5 L 80 176 L 84.5 174.5 Z" opacity="0.45" />
      </g>
    </svg>
  );
}
