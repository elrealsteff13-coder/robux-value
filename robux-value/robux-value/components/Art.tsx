// Ilustraciones originales (no son assets oficiales de Roblox).
export function Coin({ size = 64, className = "", style }: { size?: number; className?: string; style?: React.CSSProperties }) {
  return (
    <div className={`bob ${className}`} style={style} aria-hidden>
      <svg width={size} height={size} viewBox="0 0 64 64" className="coin-spin">
        <defs>
          <linearGradient id="cg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFE46B" /><stop offset="1" stopColor="#FF9A1A" /></linearGradient>
        </defs>
        <circle cx="32" cy="34" r="28" fill="#C96A00" />
        <circle cx="32" cy="30" r="28" fill="url(#cg)" stroke="#FFF3B0" strokeWidth="3" />
        <rect x="20" y="20" width="24" height="24" rx="5" fill="none" stroke="#C96A00" strokeWidth="4" transform="rotate(12 32 32)" />
      </svg>
    </div>
  );
}

export function Sparkle({ className = "", color = "#FFC21A", size = 28 }: { className?: string; color?: string; size?: number }) {
  return (
    <svg className={`bob ${className}`} width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <path d="M12 0l3 9 9 3-9 3-3 9-3-9-9-3 9-3z" fill={color} />
    </svg>
  );
}

type Palette = { skin: string; shirt: string; pants: string; hair: string };
export function Blocky({ p, className = "", style }: { p: Palette; className?: string; style?: React.CSSProperties }) {
  const shade = "rgba(36,27,75,.18)", light = "rgba(255,255,255,.35)";
  return (
    <svg viewBox="0 0 160 260" className={className} style={style} aria-hidden>
      <ellipse cx="80" cy="250" rx="52" ry="8" fill="rgba(36,27,75,.15)" />
      <rect x="52" y="160" width="26" height="82" rx="6" fill={p.pants} />
      <rect x="82" y="160" width="26" height="82" rx="6" fill={p.pants} />
      <rect x="82" y="160" width="10" height="82" rx="4" fill={shade} />
      <rect x="22" y="84" width="26" height="80" rx="8" fill={p.skin} />
      <rect x="112" y="84" width="26" height="80" rx="8" fill={p.skin} />
      <rect x="48" y="80" width="64" height="86" rx="8" fill={p.shirt} />
      <rect x="48" y="80" width="14" height="86" rx="6" fill={light} />
      <rect x="100" y="80" width="12" height="86" rx="6" fill={shade} />
      <rect x="52" y="14" width="56" height="62" rx="16" fill={p.skin} />
      <path d="M48 36c0-26 64-26 64 0v-4c0-20-14-30-32-30S48 12 48 32z" fill={p.hair} />
      <rect x="52" y="14" width="12" height="62" rx="6" fill={light} />
      <circle cx="68" cy="46" r="4.5" fill="#241B4B" /><circle cx="92" cy="46" r="4.5" fill="#241B4B" />
      <path d="M68 60q12 10 24 0" stroke="#241B4B" strokeWidth="4" strokeLinecap="round" fill="none" />
    </svg>
  );
}
