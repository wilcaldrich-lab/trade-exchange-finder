// Decorative vault door: a tall arched frame, a rotating combination dial, a hologram beam with a
// floating ledger, and a gold keystone. Original SVG, no external assets. Hidden from assistive tech.

const TICKS = Array.from({ length: 36 }, (_, i) => i * 10);
const RIVETS = [196, 226, 256, 286, 316, 346, 376, 406];
const LEDGER = [
  { y: 98, w: 62, c: 14 },
  { y: 114, w: 48, c: 22 },
  { y: 130, w: 70, c: 10 },
  { y: 146, w: 40, c: 26 },
  { y: 162, w: 58, c: 16 },
];

export function VaultDoor({ className = "" }: { className?: string }) {
  return (
    <svg
      className={`vault-door ${className}`}
      viewBox="0 0 320 440"
      role="presentation"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="vdMetal" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#dbe5ee" />
          <stop offset="0.35" stopColor="#7b8da0" />
          <stop offset="0.7" stopColor="#2c3a49" />
          <stop offset="1" stopColor="#8fa2b5" />
        </linearGradient>
        <linearGradient id="vdGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff0b8" />
          <stop offset="0.5" stopColor="#f4c95d" />
          <stop offset="1" stopColor="#b8862a" />
        </linearGradient>
        <linearGradient id="vdDoor" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#0a1626" />
          <stop offset="0.5" stopColor="#10243a" />
          <stop offset="1" stopColor="#0a1626" />
        </linearGradient>
        <radialGradient id="vdGlow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fff3c4" stopOpacity="0.95" />
          <stop offset="0.35" stopColor="#f4c95d" stopOpacity="0.55" />
          <stop offset="1" stopColor="#5fd8e8" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="vdBeam" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#5fd8e8" stopOpacity="0.5" />
          <stop offset="1" stopColor="#5fd8e8" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="vdScan" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5fd8e8" stopOpacity="0" />
          <stop offset="0.8" stopColor="#5fd8e8" stopOpacity="0.22" />
          <stop offset="1" stopColor="#bff6ff" stopOpacity="0.5" />
        </linearGradient>
        <clipPath id="vdClip">
          <path d="M50 430V170A110 110 0 0 1 270 170V430Z" />
        </clipPath>
      </defs>

      {/* Outer arched frame */}
      <path d="M20 430V170A140 140 0 0 1 300 170V430Z" fill="#0a1424" stroke="url(#vdMetal)" strokeWidth="7" />
      <path d="M36 430V170A124 124 0 0 1 284 170V430" fill="none" stroke="#5fd8e8" strokeOpacity="0.6" strokeWidth="1.5" strokeDasharray="2 7" />
      <path d="M50 430V170A110 110 0 0 1 270 170V430Z" fill="url(#vdDoor)" stroke="#3b4e61" strokeWidth="2" />

      {/* Door seam and rivets */}
      <path d="M160 62V430" stroke="#3b4e61" strokeWidth="2" />
      <path d="M154 62V430M166 62V430" stroke="#5fd8e8" strokeOpacity="0.15" strokeWidth="1" />
      {RIVETS.map((y) => (
        <g key={y}>
          <circle cx="66" cy={y} r="2.6" fill="url(#vdGold)" />
          <circle cx="254" cy={y} r="2.6" fill="url(#vdGold)" />
        </g>
      ))}

      {/* Hologram beam and floating ledger */}
      <polygon points="128,232 192,232 232,70 88,70" fill="url(#vdBeam)" opacity="0.55" />
      <g className="vd-ledger">
        {LEDGER.map((row) => (
          <g key={row.y}>
            <rect x={160 - row.w / 2 - 12} y={row.y} width={row.w} height="4" rx="2" fill="#5fd8e8" fillOpacity="0.8" />
            <circle cx={160 + row.w / 2 + 4} cy={row.y + 2} r="3.2" fill="#f4c95d" />
            <rect x={160 + row.w / 2 + 12} y={row.y} width={row.c} height="4" rx="2" fill="#f4c95d" fillOpacity="0.7" />
          </g>
        ))}
      </g>

      {/* Combination dial */}
      <circle cx="160" cy="262" r="78" fill="#0b1626" stroke="url(#vdMetal)" strokeWidth="8" />
      <g className="vd-dial">
        {TICKS.map((deg) => (
          <line
            key={deg}
            x1="160"
            y1={deg % 90 === 0 ? 194 : 197}
            x2="160"
            y2="204"
            stroke={deg % 90 === 0 ? "#f4c95d" : "#9fb2c4"}
            strokeWidth={deg % 90 === 0 ? 3 : 1.4}
            transform={`rotate(${deg} 160 262)`}
          />
        ))}
      </g>
      <circle cx="160" cy="262" r="52" fill="none" stroke="#5fd8e8" strokeOpacity="0.7" strokeWidth="1.5" strokeDasharray="4 5" />
      <g className="vd-dial-rev">
        {[0, 60, 120].map((deg) => (
          <rect key={deg} x="154" y="214" width="12" height="96" rx="5" fill="url(#vdMetal)" transform={`rotate(${deg} 160 262)`} />
        ))}
      </g>
      <circle cx="160" cy="262" r="40" fill="url(#vdGlow)" className="vd-core" />
      <circle cx="160" cy="262" r="24" fill="#0b1626" stroke="url(#vdGold)" strokeWidth="3" />
      <circle cx="160" cy="262" r="17" fill="url(#vdGold)" />
      <path d="M160 252l8.7 5v10l-8.7 5-8.7-5v-10Z" fill="none" stroke="#1a1203" strokeWidth="2" />
      <circle cx="160" cy="262" r="3" fill="#1a1203" />

      {/* Scan light across the door */}
      <g clipPath="url(#vdClip)">
        <rect className="vd-scan" x="50" y="40" width="220" height="60" fill="url(#vdScan)" />
      </g>

      {/* Keystone and capitals */}
      <polygon points="143,14 177,14 184,56 136,56" fill="url(#vdGold)" stroke="#fff0b8" strokeWidth="1" />
      <circle cx="160" cy="34" r="6" fill="#5fd8e8" className="vd-gem" />
      <rect x="10" y="164" width="20" height="9" rx="2" fill="url(#vdGold)" />
      <rect x="290" y="164" width="20" height="9" rx="2" fill="url(#vdGold)" />
      <rect x="4" y="428" width="312" height="10" rx="2" fill="url(#vdMetal)" />
      <rect x="4" y="428" width="312" height="2" fill="#f4c95d" opacity="0.8" />
    </svg>
  );
}
