import type { SVGProps } from "react";

const INK = "#2c3f72";

type ArtProps = SVGProps<SVGSVGElement>;

export function MiniEnvelopeArt({ className, ...rest }: ArtProps) {
  return (
    <svg className={className} viewBox="0 0 140 94" fill="none" aria-hidden="true" {...rest}>
      <defs>
        <linearGradient id="bdayMiniEnv" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#5672a5" />
          <stop offset="55%" stopColor="#4a6494" />
          <stop offset="100%" stopColor="#3d557f" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="136" height="90" rx="5" fill="url(#bdayMiniEnv)" stroke="rgba(255,255,255,0.14)" />
      <path d="M2 6C2 3.8 3.8 2 6 2H134C136.2 2 138 3.8 138 6V8L70 54L2 8V6Z" fill="rgba(255,255,255,0.07)" />
      <path d="M3 7L70 52L137 7" stroke="rgba(255,255,255,0.22)" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M3 90L52 46M137 90L88 46" stroke="rgba(255,255,255,0.12)" strokeWidth="1.2" />
      <path d="M3 9L70 55L137 9" stroke="rgba(28,43,82,0.2)" strokeWidth="1" />
    </svg>
  );
}

export function BouquetArt({ className, ...rest }: ArtProps) {
  return (
    <svg className={className} viewBox="0 0 120 130" fill="none" aria-hidden="true" {...rest}>
      {/* stems */}
      <path d="M54 68C52 60 51 52 50 44" stroke="#5d7a5b" strokeWidth="2" strokeLinecap="round" />
      <path d="M63 68C64 58 66 46 68 36" stroke="#5d7a5b" strokeWidth="2" strokeLinecap="round" />
      <path d="M73 66C78 60 82 54 86 48" stroke="#5d7a5b" strokeWidth="2" strokeLinecap="round" />
      {/* leaves */}
      <path d="M50 62C42 61 36 56 34 49C42 49 49 54 52 60Z" fill="#8ca888" stroke="#4f6c4f" strokeWidth="1.1" strokeLinejoin="round" />
      <path d="M75 61C82 56 90 55 96 56C92 63 85 66 78 65Z" fill="#8ca888" stroke="#4f6c4f" strokeWidth="1.1" strokeLinejoin="round" />
      {/* tulips */}
      <g transform="translate(50 44) rotate(-10) scale(0.92)">
        <path d="M0 10C-10 6 -11 -6 -4 -12C-1 -7 0 -3 0 -3C0 -3 1 -7 4 -12C11 -6 10 6 0 10Z" fill="#fdfcf8" stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M0 -3V10" stroke={INK} strokeWidth="1" opacity="0.5" strokeLinecap="round" />
      </g>
      <g transform="translate(68 36) rotate(3) scale(1.06)">
        <path d="M0 10C-10 6 -11 -6 -4 -12C-1 -7 0 -3 0 -3C0 -3 1 -7 4 -12C11 -6 10 6 0 10Z" fill="#fdfcf8" stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M0 -3V10" stroke={INK} strokeWidth="1" opacity="0.5" strokeLinecap="round" />
      </g>
      <g transform="translate(86 48) rotate(14) scale(0.88)">
        <path d="M0 10C-10 6 -11 -6 -4 -12C-1 -7 0 -3 0 -3C0 -3 1 -7 4 -12C11 -6 10 6 0 10Z" fill="#fdfcf8" stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M0 -3V10" stroke={INK} strokeWidth="1" opacity="0.5" strokeLinecap="round" />
      </g>
      {/* paper wrap */}
      <path d="M40 66C50 62 62 60 76 62C83 63 89 62 95 60C87 80 74 98 60 112C50 96 44 82 40 66Z" fill="#5874a7" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M43 70C51 82 57 96 62 108" stroke="rgba(255,255,255,0.28)" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M70 66C74 78 71 92 65 104" stroke="rgba(34,50,92,0.22)" strokeWidth="1.1" strokeLinecap="round" />
      {/* ribbon */}
      <path d="M62 96C52 88 44 90 45 98C46 105 55 102 62 98C69 102 78 105 79 98C80 90 72 88 62 96Z" fill="#7b97c9" stroke={INK} strokeWidth="1.3" strokeLinejoin="round" />
      <circle cx="62" cy="97" r="2.3" fill="#486390" stroke={INK} strokeWidth="1" />
      <path d="M60 100C57 106 54 111 51 116M65 100C68 106 71 111 75 116" stroke={INK} strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

export function CakeIllustration({ className, ...rest }: ArtProps) {
  return (
    <svg className={className} viewBox="0 0 240 212" fill="none" aria-hidden="true" {...rest}>
      {/* sparkles */}
      <path d="M34 50L36.4 56.4L42.8 58.8L36.4 61.2L34 67.6L31.6 61.2L25.2 58.8L31.6 56.4Z" fill={INK} opacity="0.55" />
      <path d="M206 118L207.8 122.8L212.6 124.6L207.8 126.4L206 131.2L204.2 126.4L199.4 124.6L204.2 122.8Z" fill={INK} opacity="0.5" />
      <circle cx="41" cy="132" r="2" fill={INK} opacity="0.4" />
      <circle cx="203" cy="60" r="1.8" fill={INK} opacity="0.4" />
      <circle cx="56" cy="28" r="1.4" fill={INK} opacity="0.35" />
      <circle cx="188" cy="38" r="1.5" fill={INK} opacity="0.35" />

      {/* plate */}
      <ellipse cx="120" cy="188" rx="94" ry="9" fill="#f8f5ee" stroke={INK} strokeWidth="2" />
      <path d="M58 195C84 200 156 200 182 195" stroke={INK} strokeWidth="1.5" strokeLinecap="round" opacity="0.75" />

      {/* cake body */}
      <path d="M48 106C52 103 56 102 62 102H178C184 102 188 103 192 106L184 166C183 174 176 179 168 179H72C64 179 57 174 56 166Z" fill="#fbf9f4" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />

      {/* icing waves on top */}
      <path d="M50 110C57 124 65 124 73 110C81 126 90 126 98 110C106 126 114 126 122 110C130 126 138 126 146 110C154 126 163 126 171 110C178 124 185 124 190 110" stroke={INK} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />

      {/* side piping */}
      <path d="M74 126C72 140 73 152 77 163" stroke={INK} strokeWidth="1.2" strokeLinecap="round" opacity="0.5" />
      <path d="M120 128V164" stroke={INK} strokeWidth="1.2" strokeLinecap="round" opacity="0.4" />
      <path d="M166 126C168 140 167 152 163 163" stroke={INK} strokeWidth="1.2" strokeLinecap="round" opacity="0.5" />
      <path d="M58 164C72 171 88 166 102 169C117 172 132 168 146 170C158 171 170 169 182 163" stroke={INK} strokeWidth="1.5" strokeLinecap="round" opacity="0.8" />
      <circle cx="86" cy="146" r="2.2" fill={INK} opacity="0.45" />
      <circle cx="120" cy="150" r="2.2" fill={INK} opacity="0.45" />
      <circle cx="154" cy="146" r="2.2" fill={INK} opacity="0.45" />

      {/* candles */}
      {[94, 120, 146].map((x) => (
        <g key={x}>
          <rect x={x - 3.5} y="58" width="7" height="46" rx="3.5" fill="#fbf9f4" stroke={INK} strokeWidth="1.7" />
          <path d={`M${x - 3} 66L${x + 3} 62M${x - 3} 76L${x + 3} 72M${x - 3} 86L${x + 3} 82M${x - 3} 96L${x + 3} 92`} stroke={INK} strokeWidth="1.1" strokeLinecap="round" opacity="0.75" />
          <path d={`M${x} 58V52`} stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
          <path d={`M${x} 50C${x - 7} 44 ${x - 6} 34 ${x} 27C${x + 6} 34 ${x + 7} 44 ${x} 50Z`} fill="#f1dfb5" stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
          <path d={`M${x} 44C${x - 2} 40 ${x - 2} 36 ${x} 33`} stroke={INK} strokeWidth="1" strokeLinecap="round" opacity="0.5" />
        </g>
      ))}

      {/* tiny bows */}
      <g stroke={INK} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 96C17 91 11 92 12 97C13 101 18 99 22 97C26 99 31 101 32 97C33 92 27 91 22 96Z" />
        <path d="M21 98C19 102 17 105 15 108M23 98C25 102 27 105 29 108" />
        <path d="M218 150C213 145 207 146 208 151C209 155 214 153 218 151C222 153 227 155 228 151C229 146 223 145 218 150Z" />
        <path d="M217 152C215 156 213 159 211 162M219 152C221 156 223 159 225 162" />
      </g>
    </svg>
  );
}

export function CornerFlourish({ className, ...rest }: ArtProps) {
  return (
    <svg className={className} viewBox="0 0 44 44" fill="none" aria-hidden="true" {...rest}>
      <path
        d="M41 3C21 3 7 8 5 25C4 33 9 40 15 40C21 40 23 34 19 31C16 28 11 31 12 36"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M41 3C36 3 31 3.6 27 4.8" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" opacity="0.6" />
    </svg>
  );
}

export function BowArt({ className, ...rest }: ArtProps) {
  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" aria-hidden="true" {...rest}>
      <path
        d="M24 20C18 10 7 11 8 19C9 27 18 26 24 22C30 26 39 27 40 19C41 11 30 10 24 20Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="24" cy="21" r="2.6" fill="currentColor" />
      <path d="M22 23C19 29 16 34 12 40M26 23C29 29 32 34 36 40" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
