function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function AlienPortrait({ form, size = 84 }) {
  const accent = form.accent || "#8ce02c";
  const seed = hashString(form.id || form.name);
  const eyeStyle = seed % 4;
  const hornStyle = (seed >> 2) % 3;

  return (
    <div
      className="alien-portrait-frame"
      style={{
        width: size,
        height: size,
        borderColor: `${accent}88`,
        boxShadow: `0 0 20px ${accent}2e`
      }}
    >
      <svg viewBox="0 0 120 120" className="alien-portrait-svg" aria-hidden="true">
        <defs>
          <radialGradient id={`bg-${form.id}`} cx="50%" cy="35%" r="65%">
            <stop offset="0%" stopColor={accent} stopOpacity="0.34" />
            <stop offset="100%" stopColor="#070b0e" stopOpacity="0.96" />
          </radialGradient>
        </defs>

        <rect width="120" height="120" rx="18" fill={`url(#bg-${form.id})`} />
        <circle
          cx="60"
          cy="64"
          r="42"
          fill="none"
          stroke={accent}
          strokeOpacity="0.22"
          strokeWidth="1.5"
          strokeDasharray="4 4"
        />

        {hornStyle === 0 && (
          <>
            <polygon points="34,42 22,14 46,32" fill={accent} stroke="#05080a" strokeWidth="3" />
            <polygon points="86,42 98,14 74,32" fill={accent} stroke="#05080a" strokeWidth="3" />
          </>
        )}
        {hornStyle === 1 && (
          <>
            <path
              d="M36,38 Q24,14 48,30 Z"
              fill={accent}
              stroke="#05080a"
              strokeWidth="3"
            />
            <path
              d="M84,38 Q96,14 72,30 Z"
              fill={accent}
              stroke="#05080a"
              strokeWidth="3"
            />
          </>
        )}
        {hornStyle === 2 && (
          <polygon points="60,12 48,34 72,34" fill={accent} stroke="#05080a" strokeWidth="3" />
        )}

        <path
          d="M32,108 C34,82 44,74 60,74 C76,74 86,82 88,108 Z"
          fill="#131c23"
          stroke={accent}
          strokeWidth="2.5"
        />
        <polygon points="50,76 70,76 60,96" fill={accent} opacity="0.85" />

        <ellipse
          cx="60"
          cy="54"
          rx="25"
          ry="28"
          fill="#18232b"
          stroke={accent}
          strokeWidth="3"
        />

        {eyeStyle === 0 && (
          <>
            <ellipse cx="49" cy="52" rx="6.5" ry="4.5" transform="rotate(-10 49 52)" fill={accent} />
            <ellipse cx="71" cy="52" rx="6.5" ry="4.5" transform="rotate(10 71 52)" fill={accent} />
          </>
        )}
        {eyeStyle === 1 && (
          <>
            <polygon points="41,48 56,51 44,57" fill={accent} />
            <polygon points="79,48 64,51 76,57" fill={accent} />
          </>
        )}
        {eyeStyle === 2 && (
          <>
            <circle cx="48" cy="52" r="5.5" fill={accent} />
            <circle cx="72" cy="52" r="5.5" fill={accent} />
            <circle cx="60" cy="43" r="3.5" fill="#ffffff" />
          </>
        )}
        {eyeStyle === 3 && (
          <rect x="41" y="48" width="38" height="8" rx="4" fill={accent} />
        )}

        <path
          d="M48,67 Q60,73 72,67"
          fill="none"
          stroke={accent}
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}