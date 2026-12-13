/**
 * A campus path at night with three lit lamps and one dark gap.
 * The scene is always "night", so it uses fixed colours in both themes.
 */
type Lamp = { x: number; base: number; h: number; lit: boolean };

const lamps: Lamp[] = [
  { x: 445, base: 350, h: 175, lit: true },
  { x: 382, base: 272, h: 108, lit: true },
  { x: 350, base: 230, h: 70, lit: false },
  { x: 332, base: 204, h: 44, lit: true },
];

const stars = [
  [40, 40], [95, 70], [150, 30], [210, 85], [470, 40], [520, 90], [565, 30], [300, 50], [380, 25], [250, 20],
];

export function HeroIllustration({ label }: { label: string }) {
  return (
    <svg viewBox="0 0 600 360" role="img" aria-label={label} className="h-auto w-full rounded-2xl" focusable="false">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#071a20" />
          <stop offset="1" stopColor="#123a43" />
        </linearGradient>
        <radialGradient id="glow">
          <stop offset="0" stopColor="#f6c35c" stopOpacity="0.85" />
          <stop offset="0.4" stopColor="#f2b33d" stopOpacity="0.35" />
          <stop offset="1" stopColor="#f2b33d" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="pool">
          <stop offset="0" stopColor="#f6c35c" stopOpacity="0.7" />
          <stop offset="1" stopColor="#f6c35c" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="path" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#1f3b43" />
          <stop offset="1" stopColor="#15303a" />
        </linearGradient>
      </defs>

      <rect width="600" height="360" fill="url(#sky)" />
      {stars.map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="1.6" fill="#cfe3e6" opacity="0.7" />
      ))}
      <circle cx="510" cy="62" r="18" fill="#e9f1f3" opacity="0.9" />
      <circle cx="518" cy="56" r="16" fill="#0a2229" />

      {/* Campus buildings on the horizon */}
      <g fill="#0b262d">
        <rect x="60" y="120" width="110" height="60" />
        <rect x="90" y="100" width="50" height="20" />
        <rect x="400" y="130" width="140" height="50" />
        <rect x="440" y="110" width="60" height="20" />
      </g>
      <g fill="#f6c35c" opacity="0.6">
        <rect x="75" y="135" width="8" height="10" />
        <rect x="120" y="150" width="8" height="10" />
        <rect x="150" y="135" width="8" height="10" />
        <rect x="420" y="145" width="8" height="10" />
        <rect x="505" y="150" width="8" height="10" />
      </g>

      {/* Ground and path */}
      <rect y="175" width="600" height="185" fill="#0e2c33" />
      <polygon points="175,360 405,360 306,175 294,175" fill="url(#path)" />

      {/* Trees */}
      <g fill="#08201f">
        <ellipse cx="90" cy="250" rx="45" ry="55" />
        <rect x="86" y="290" width="8" height="40" />
        <ellipse cx="205" cy="205" rx="22" ry="28" />
        <ellipse cx="535" cy="235" rx="40" ry="50" />
      </g>

      {/* Lamps: the dark gap has no glow and no pool of light */}
      {lamps.map((lamp, i) => {
        const top = lamp.base - lamp.h;
        const armX = lamp.x - lamp.h * 0.16;
        const head = Math.max(4, lamp.h * 0.06);
        return (
          <g key={i}>
            {lamp.lit && (
              <>
                <ellipse cx={armX - lamp.h * 0.25} cy={lamp.base - lamp.h * 0.02} rx={lamp.h * 0.75} ry={lamp.h * 0.13} fill="url(#pool)" />
                <polygon
                  points={`${armX - head},${top + head} ${armX + head},${top + head} ${armX + lamp.h * 0.32},${lamp.base} ${armX - lamp.h * 0.32},${lamp.base}`}
                  fill="#f6c35c"
                  opacity="0.12"
                />
                <circle cx={armX} cy={top + head} r={lamp.h * 0.22} fill="url(#glow)" />
              </>
            )}
            <line x1={lamp.x} y1={lamp.base} x2={lamp.x} y2={top} stroke="#4d6a72" strokeWidth={Math.max(2, lamp.h * 0.025)} />
            <line x1={lamp.x} y1={top} x2={armX} y2={top} stroke="#4d6a72" strokeWidth={Math.max(2, lamp.h * 0.02)} />
            <rect
              x={armX - head}
              y={top}
              width={head * 2}
              height={head * 1.4}
              rx={head * 0.4}
              fill={lamp.lit ? "#f6c35c" : "#26393f"}
              stroke={lamp.lit ? "none" : "#4d6a72"}
            />
          </g>
        );
      })}
    </svg>
  );
}
