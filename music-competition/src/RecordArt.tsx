export function RecordArt() {
  return (
    <div className="echo-art" aria-hidden="true">
      <svg viewBox="0 0 560 560" className="resonance-art">
        <defs>
          <linearGradient id="foil" x2="1" y2="1">
            <stop stopColor="#945820" />
            <stop offset=".35" stopColor="#ffeab6" />
            <stop offset=".65" stopColor="#cc9246" />
            <stop offset="1" stopColor="#fff2c6" />
          </linearGradient>
          <pattern
            id="grooves"
            width="560"
            height="560"
            patternUnits="userSpaceOnUse"
          >
            {Array.from({ length: 78 }, (_, i) => (
              <circle
                key={i}
                cx="280"
                cy="280"
                r={88 + i * 1.8}
                stroke="#f1d5ff"
                fill="none"
                opacity={i % 19 === 0 ? 0.45 : 0.17}
                strokeWidth=".7"
              />
            ))}
          </pattern>
          <path id="labelArc" d="M218 280a62 62 0 1 1 124 0" />
        </defs>
        <circle
          cx="280"
          cy="280"
          r="230"
          stroke="url(#foil)"
          fill="url(#grooves)"
        />
        <circle cx="280" cy="280" r="82" fill="url(#foil)" />
        <circle cx="280" cy="280" r="77" fill="none" stroke="#50311e" />
        <g fill="#231327" textAnchor="middle">
          <text fontSize="10" letterSpacing="3">
            <textPath href="#labelArc" startOffset="50%">
              MUSIC COMPETITION
            </textPath>
          </text>
          <text x="280" y="265" fontSize="36" fontFamily="Georgia,serif">
            Écho
          </text>
          <circle cx="280" cy="280" r="7" />
          {Array.from({ length: 31 }, (_, i) => {
            const height =
              5 +
              Math.abs(Math.cos(i * 0.63)) * Math.sin((i * Math.PI) / 30) * 29;
            return (
              <rect
                key={i}
                x={234 + i * 3}
                y={311 - height / 2}
                width="1.8"
                height={height}
              />
            );
          })}
        </g>
        <g transform="rotate(-24 280 280)" fill="url(#foil)">
          <path
            d="M58 340Q280 510 502 340"
            fill="none"
            stroke="url(#foil)"
            strokeWidth="1.5"
          />
          <circle cx="280" cy="425" r="5" />
        </g>
        <path
          fill="url(#foil)"
          d="M449 68q2 34 32 36-30 2-32 36-2-34-32-36 30-2 32-36M92 390q2 22 20 24-18 2-20 24-2-22-20-24 18-2 20-24"
        />
      </svg>
    </div>
  );
}
