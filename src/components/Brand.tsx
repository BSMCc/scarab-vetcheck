import { CATEGORY_META } from '../data/parasites'
import type { Category } from '../data/types'

export function Logo({ size = 40, tile = false, className }: { size?: number; tile?: boolean; className?: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 512 512" fill="none" aria-hidden="true">
      {tile && (
        <>
          <defs>
            <linearGradient id="scarabTile" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#12335f" />
              <stop offset="0.55" stopColor="#0a2144" />
              <stop offset="1" stopColor="#061730" />
            </linearGradient>
          </defs>
          <rect width="512" height="512" rx="112" fill="url(#scarabTile)" />
          <rect x="7" y="7" width="498" height="498" rx="106" stroke="#ffffff" strokeOpacity="0.07" strokeWidth="2" />
        </>
      )}
      {/* orbit ring */}
      <circle cx="256" cy="270" r="170" stroke="#1fae6b" strokeWidth="18" />
      {/* sun disc */}
      <circle cx="256" cy="148" r="22" fill="#3fd897" />
      {/* scarab legs */}
      <g stroke="#ffffff" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round">
        <path d="M203 226 C 186 212 176 196 172 172" />
        <path d="M309 226 C 326 212 336 196 340 172" />
        <path d="M190 276 C 164 272 146 262 131 245" />
        <path d="M322 276 C 348 272 366 262 381 245" />
        <path d="M207 331 C 184 334 168 345 158 362 C 151 375 150 387 155 399" />
        <path d="M305 331 C 328 334 344 345 354 362 C 361 375 362 387 357 399" />
      </g>
      {/* head + wing cases */}
      <path d="M234 188 C 241 180 271 180 278 188 L 288 214 C 275 221 237 221 224 214 Z" fill="#ffffff" />
      <path d="M248 304 C 216 305 190 325 184 353 C 178 384 195 409 230 419 C 238 421 244 422 248 422 Z" fill="#ffffff" />
      <path d="M264 304 C 296 305 322 325 328 353 C 334 384 317 409 282 419 C 274 421 268 422 264 422 Z" fill="#ffffff" />
      <g fill="none" stroke="#0a1f3c" strokeOpacity="0.52" strokeWidth="5" strokeLinecap="round">
        <path d="M234 326 C 218 341 211 362 216 386" />
        <path d="M243 322 C 232 337 226 353 228 368" />
        <path d="M278 326 C 294 341 301 362 296 386" />
        <path d="M269 322 C 280 337 286 353 284 368" />
      </g>
      {/* thorax + medical cross */}
      <path d="M256 208 C 292 208 322 224 330 252 C 335 272 322 290 300 298 C 280 303 232 303 212 298 C 190 290 177 272 182 252 C 190 224 220 208 256 208 Z" fill="#ffffff" />
      <g fill="#0c7c46">
        <rect x="248" y="232" width="16" height="44" rx="5" />
        <rect x="234" y="246" width="44" height="16" rx="5" />
      </g>
    </svg>
  )
}

const GLYPH_STROKE = 2.2

/** Small schematic “specimen tile” — deliberately illustrative, never a diagnostic image. */
export function ParasiteGlyph({ category, size = 64, className }: { category: Category; size?: number; className?: string }) {
  const meta = CATEGORY_META[category]
  const accent = meta.accent
  const common = {
    stroke: accent,
    strokeWidth: GLYPH_STROKE,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  }
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 72 72" fill="none" aria-hidden="true">
      <circle cx="36" cy="36" r="34" fill={meta.soft} />
      {category === 'nematode' && (
        <g {...common}>
          <ellipse cx="36" cy="36" rx="15" ry="20" fill="#ffffff" strokeWidth="2.6" />
          <ellipse cx="36" cy="36" rx="9" ry="13" fill={accent} fillOpacity="0.13" stroke="none" />
          <path d="M30 31c2-2 4-2 6 0M36 31c2-2 4-2 6 0M30 38c2-2 4-2 6 0M36 38c2-2 4-2 6 0M32 44c2-1 6-1 8 0" strokeWidth="1.6" />
          <path d="M26 23c-2 1.5-3 3-3.5 5M46 23c2 1.5 3 3 3.5 5M23 36h3M46 36h3M26 48c2 2 4 3 6 3.5" strokeWidth="1.5" opacity="0.55" />
        </g>
      )}
      {category === 'cestode' && (
        <g {...common}>
          <circle cx="36" cy="36" r="16.5" fill="#ffffff" strokeWidth="2.6" />
          <circle cx="36" cy="36" r="10.5" strokeWidth="1.7" />
          {Array.from({ length: 14 }).map((_, i) => {
            const angle = (i / 14) * Math.PI * 2
            return (
              <line
                key={i}
                x1={36 + Math.cos(angle) * 10.8}
                y1={36 + Math.sin(angle) * 10.8}
                x2={36 + Math.cos(angle) * 15.8}
                y2={36 + Math.sin(angle) * 15.8}
                strokeWidth="1.5"
              />
            )
          })}
          <circle cx="36" cy="36" r="4.3" fill={accent} fillOpacity="0.16" stroke="none" />
          <circle cx="33.2" cy="34.4" r="1.1" fill={accent} stroke="none" />
          <circle cx="38.6" cy="34.8" r="1.1" fill={accent} stroke="none" />
          <circle cx="36" cy="39.2" r="1.1" fill={accent} stroke="none" />
        </g>
      )}
      {category === 'trematode' && (
        <g {...common}>
          <path d="M37 16c9 3 15 13 11 24-3 8-9 13-12 16-3-3-9-8-12-16-4-11 3-21 13-24Z" fill="#ffffff" strokeWidth="2.6" />
          <ellipse cx="36.5" cy="25" rx="3.6" ry="2.7" fill={accent} fillOpacity="0.18" strokeWidth="1.7" />
          <circle cx="35" cy="37" r="3.7" fill={accent} fillOpacity="0.14" strokeWidth="1.7" />
          <path d="M36.5 28v5.5M36.5 41c2 5 1 9-1 13M31 32c-3 3-4 7-3 11M42 32c3 3 4 7 3 11" strokeWidth="1.5" opacity="0.7" />
        </g>
      )}
      {category === 'protozoa' && (
        <g {...common}>
          <ellipse cx="28" cy="32" rx="9.5" ry="12.5" fill="#ffffff" strokeWidth="2.4" transform="rotate(-18 28 32)" />
          <ellipse cx="28" cy="32" rx="4.4" ry="5.6" fill={accent} fillOpacity="0.18" stroke="none" />
          <circle cx="26.2" cy="30" r="1.2" fill={accent} stroke="none" />
          <circle cx="30.5" cy="34.8" r="1.2" fill={accent} stroke="none" />
          <ellipse cx="46" cy="38" rx="7" ry="9" fill="#ffffff" strokeWidth="2.2" transform="rotate(22 46 38)" />
          <ellipse cx="46" cy="38" rx="3" ry="4" fill={accent} fillOpacity="0.2" stroke="none" />
          <ellipse cx="35" cy="48.5" rx="6" ry="7.5" fill="#ffffff" strokeWidth="2.2" transform="rotate(-8 35 48.5)" />
          <path d="M35 44v8M31.5 48.5h7" strokeWidth="1.4" opacity="0.65" />
        </g>
      )}
      {category === 'arthropod' && (
        <g {...common}>
          <ellipse cx="37" cy="39" rx="13" ry="15" fill="#ffffff" strokeWidth="2.6" />
          <circle cx="37" cy="22.5" r="6" fill="#ffffff" strokeWidth="2.4" />
          <path d="M37 28.5v-1M35.5 17.5l-1.5-2.8M38.5 17.5l1.5-2.8M27 30c-5-3-8-3-11-2M24 35c-5-2-8-2-11-1M24.5 40c-5-1-8 0-11 2M26 45c-4 0-7 2-9 4M47 30c5-3 8-3 11-2M50 35c5-2 8-2 11-1M49.5 40c5-1 8 0 11 2M48 45c4 0 7 2 9 4" strokeWidth="2" />
          <path d="M32 34c3-2 7-2 10 0M32 40c3-2 7-2 10 0M34 46c2-1 4-1 6 0" strokeWidth="1.5" opacity="0.55" />
        </g>
      )}
    </svg>
  )
}

/** Hero illustration: a stylised microscopy field with a green magnifier. */
export function HeroArt() {
  return (
    <svg className="hero-art-svg" viewBox="0 0 460 340" fill="none" role="img" aria-label="显微镜视野示意图：放大镜下的寄生虫卵形态">
      <defs>
        <radialGradient id="heroGlow" cx="0.5" cy="0.45" r="0.65">
          <stop offset="0" stopColor="#2c69c4" stopOpacity="0.55" />
          <stop offset="1" stopColor="#0a1f3c" stopOpacity="0" />
        </radialGradient>
        <pattern id="heroDots" width="18" height="18" patternUnits="userSpaceOnUse">
          <circle cx="1.5" cy="1.5" r="1.2" fill="#cfe2ff" fillOpacity="0.16" />
        </pattern>
        <linearGradient id="eggBrown" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#e9b976" />
          <stop offset="1" stopColor="#a66a30" />
        </linearGradient>
        <linearGradient id="eggPale" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f2ecd8" />
          <stop offset="1" stopColor="#c7bd9e" />
        </linearGradient>
        <linearGradient id="lens" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#9ff0c8" stopOpacity="0.18" />
          <stop offset="1" stopColor="#1fae6b" stopOpacity="0.03" />
        </linearGradient>
      </defs>

      <circle cx="245" cy="160" r="175" fill="url(#heroGlow)" />
      <rect x="42" y="34" width="380" height="274" rx="28" fill="url(#heroDots)" opacity="0.8" />

      {/* outer orbit rings */}
      <circle cx="238" cy="164" r="142" stroke="#a8c8ff" strokeOpacity="0.16" strokeWidth="1.4" />
      <circle cx="238" cy="164" r="123" stroke="#a8c8ff" strokeOpacity="0.22" strokeWidth="1.2" strokeDasharray="3 8" />

      {/* petri dish */}
      <ellipse cx="236" cy="168" rx="126" ry="104" fill="#7fb0ff" fillOpacity="0.07" stroke="#d7e7ff" strokeOpacity="0.32" strokeWidth="2" />
      <ellipse cx="236" cy="168" rx="106" ry="86" stroke="#9dc5ff" strokeOpacity="0.28" strokeWidth="1.2" />

      {/* round thick-shelled egg */}
      <g transform="translate(186 142)">
        <circle r="31" fill="url(#eggBrown)" stroke="#ffe4be" strokeWidth="2.4" />
        <circle r="31" stroke="#6d4521" strokeWidth="5" strokeOpacity="0.45" strokeDasharray="2 6" />
        <circle r="21" fill="#8a572b" fillOpacity="0.72" />
        <circle r="21" stroke="#f2c58e" strokeOpacity="0.45" strokeWidth="1.5" />
        <circle cx="-4" cy="-3" r="3.2" fill="#e7b67e" fillOpacity="0.8" />
        <circle cx="6" cy="4" r="3.8" fill="#6b3f1e" fillOpacity="0.8" />
        <circle cx="4" cy="-7" r="2.4" fill="#e7b67e" fillOpacity="0.75" />
        <circle cx="-7" cy="7" r="2.2" fill="#f3cc9b" fillOpacity="0.65" />
        <path d="M-25 -11c6-9 16-14 27-14" stroke="#fff1d9" strokeOpacity="0.7" strokeWidth="2.4" strokeLinecap="round" />
      </g>

      {/* oval thin-shelled egg with morula */}
      <g transform="translate(284 118) rotate(24)">
        <ellipse rx="16" ry="22" fill="url(#eggPale)" stroke="#ffffff" strokeOpacity="0.75" strokeWidth="1.8" />
        <g fill="#8f896b">
          <circle cx="-4" cy="-8" r="3" />
          <circle cx="4" cy="-8" r="3" />
          <circle cx="-4" cy="0" r="3" />
          <circle cx="4" cy="0" r="3" />
          <circle cx="-4" cy="8" r="3" />
          <circle cx="4" cy="8" r="3" />
        </g>
        <path d="M0 -17v-2M0 17v2" stroke="#ffffff" strokeOpacity="0.8" strokeWidth="1.8" strokeLinecap="round" />
      </g>

      {/* barrel-shaped egg with bipolar plugs */}
      <g transform="translate(326 178) rotate(34)">
        <rect x="-15" y="-22" width="30" height="44" rx="15" fill="#b97b41" stroke="#ffdcb1" strokeOpacity="0.8" strokeWidth="1.8" />
        <rect x="-9" y="-15" width="18" height="30" rx="9" fill="#e0a869" fillOpacity="0.65" />
        <ellipse cx="0" cy="-22" rx="8.5" ry="4.8" fill="#f1c58f" stroke="#6f4b27" strokeOpacity="0.55" strokeWidth="1.2" />
        <ellipse cx="0" cy="22" rx="8.5" ry="4.8" fill="#f1c58f" stroke="#6f4b27" strokeOpacity="0.55" strokeWidth="1.2" />
        <path d="M-12 -6c5-2 10-2 15 0M-12 2c5-2 10-2 15 0M-12 10c5-2 10-2 15 0" stroke="#7d5329" strokeOpacity="0.45" strokeWidth="1.3" />
      </g>

      {/* small oocysts */}
      <g transform="translate(186 234)">
        <ellipse rx="10" ry="13" fill="#d8d5b4" stroke="#fff" strokeOpacity="0.65" strokeWidth="1.4" />
        <circle cx="0" cy="1" r="4.2" fill="#98a17a" fillOpacity="0.8" />
      </g>
      <g transform="translate(208 251) rotate(-18)">
        <ellipse rx="7" ry="9" fill="#d8d5b4" stroke="#fff" strokeOpacity="0.55" strokeWidth="1.2" />
        <circle cx="0" cy="1" r="3" fill="#98a17a" fillOpacity="0.8" />
      </g>
      <g transform="translate(142 204) rotate(28)">
        <ellipse rx="7" ry="9" fill="#d8d5b4" stroke="#fff" strokeOpacity="0.5" strokeWidth="1.1" />
        <circle cx="0" cy="1" r="2.8" fill="#98a17a" fillOpacity="0.75" />
      </g>

      {/* background debris */}
      <g fill="#cfe2ff" fillOpacity="0.25">
        <circle cx="110" cy="122" r="3" />
        <circle cx="334" cy="86" r="2" />
        <circle cx="368" cy="244" r="2.4" />
        <circle cx="116" cy="252" r="2" />
        <circle cx="252" cy="72" r="1.8" />
        <circle cx="152" cy="286" r="3.2" />
        <circle cx="312" cy="274" r="1.5" />
      </g>

      {/* magnifier over the field */}
      <g>
        <circle cx="296" cy="214" r="55" fill="url(#lens)" stroke="#2bbf7a" strokeWidth="4.5" />
        <circle cx="296" cy="214" r="55" stroke="#a3f1cc" strokeOpacity="0.4" strokeWidth="1.4" />
        <path d="M280 182c10-11 25-15 39-11" stroke="#ffffff" strokeOpacity="0.55" strokeWidth="3" strokeLinecap="round" />
        <line x1="336" y1="254" x2="376" y2="298" stroke="#13794f" strokeWidth="14" strokeLinecap="round" />
        <line x1="337" y1="254" x2="375" y2="296" stroke="#49d59b" strokeOpacity="0.5" strokeWidth="3" strokeLinecap="round" />
      </g>

      {/* chips */}
      <g>
        <rect x="34" y="88" width="136" height="34" rx="17" fill="#ffffff" fillOpacity="0.1" stroke="#ffffff" strokeOpacity="0.16" />
        <circle cx="54" cy="105" r="4" fill="#36d391" />
        <text x="65" y="110" fill="#eaf2ff" fontSize="13" fontWeight="600" letterSpacing="0.5">本地形态初筛</text>
      </g>
      <g>
        <rect x="318" y="40" width="108" height="32" rx="16" fill="#ffffff" fillOpacity="0.1" stroke="#ffffff" strokeOpacity="0.16" />
        <path d="M335 50l3.2 6.5 7.1 1-5.1 5 1.2 7-6.4-3.3-6.4 3.3 1.2-7-5.1-5 7.1-1L335 50Z" fill="#5bdda5" transform="translate(0 2) scale(0.88)" />
        <text x="353" y="61" fill="#eaf2ff" fontSize="13" fontWeight="600" letterSpacing="0.4">辅助识别</text>
      </g>
      <g>
        <rect x="42" y="272" width="152" height="32" rx="16" fill="#ffffff" fillOpacity="0.08" stroke="#ffffff" strokeOpacity="0.14" />
        <text x="60" y="293" fill="#cfe2ff" fontSize="12.5" letterSpacing="0.4">示意视野 · 非诊断图像</text>
      </g>
    </svg>
  )
}
