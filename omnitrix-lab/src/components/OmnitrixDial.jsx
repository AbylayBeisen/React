import { useEffect, useState } from "react";
import { soundEngine } from "../utils/soundEngine";

export function OmnitrixDial({
  forms,
  selectedIndex,
  activeForm,
  isTransformed,
  energy,
  stability,
  onSelectIndex,
  onRotate,
  onToggleTransform
}) {
  const [slamBurstId, setSlamBurstId] = useState(0);
  const [deactivateBurstId, setDeactivateBurstId] = useState(0);
  const [isRedCooldown, setIsRedCooldown] = useState(false);

  const current = forms[selectedIndex] || forms[0];

  useEffect(() => {
    if (!isRedCooldown) {
      return undefined;
    }
    const timer = window.setTimeout(() => {
      setIsRedCooldown(false);
    }, 500);
    return () => window.clearTimeout(timer);
  }, [isRedCooldown]);

  const hourglassColor = isRedCooldown
    ? "#ef4444"
    : isTransformed
      ? activeForm?.accent || "#8ce02c"
      : energy <= 20
        ? "#ef4444"
        : "#8ce02c";

  const radius = 128;

  const handleCoreClick = () => {
    soundEngine.unlock();
    if (isTransformed) {
      setIsRedCooldown(true);
      setDeactivateBurstId((prev) => prev + 1);
      onToggleTransform();
      return;
    }

    if (energy >= 20) {
      setIsRedCooldown(false);
      setSlamBurstId((prev) => prev + 1);
    }
    onToggleTransform();
  };

  return (
    <div className="dial-panel">
      {slamBurstId > 0 && <div key={`sf-${slamBurstId}`} className="screen-green-flash" />}
      {isRedCooldown && <div key={`df-${deactivateBurstId}`} className="screen-red-flash" />}

      <div className="dial-header">
        <span
          className="status-chip"
          style={{
            borderColor: hourglassColor,
            color: hourglassColor,
            backgroundColor: `${hourglassColor}18`
          }}
        >
          {isTransformed
            ? `ACTIVE: ${activeForm?.name.toUpperCase()}`
            : isRedCooldown
              ? "DEACTIVATING"
              : energy <= 20
                ? "RECHARGING"
                : "DIAL READY"}
        </span>
        <span className="dial-code">DNA #{current.code}</span>
      </div>

      <div className="omnitrix-hero-wrap">
        <svg
          viewBox="0 0 360 440"
          className="omnitrix-body-svg"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="omniGreen" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#0f5e16" />
              <stop offset="25%" stopColor="#16a324" />
              <stop offset="75%" stopColor="#16a324" />
              <stop offset="100%" stopColor="#0f5e16" />
            </linearGradient>
            <linearGradient id="metalPin" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#475569" />
              <stop offset="35%" stopColor="#cbd5e1" />
              <stop offset="65%" stopColor="#64748b" />
              <stop offset="100%" stopColor="#334155" />
            </linearGradient>
          </defs>

          <path
            d="M112,8 L248,8 L256,74 L306,118 L292,134 L252,102 L108,102 L68,134 L54,118 L104,74 Z"
            fill="url(#omniGreen)"
            stroke="#040806"
            strokeWidth="5"
            strokeLinejoin="round"
          />
          <rect x="148" y="8" width="64" height="82" fill="#070a09" stroke="#040806" strokeWidth="4" />
          <rect x="112" y="18" width="36" height="10" fill="#22c55e" opacity="0.45" />
          <rect x="212" y="18" width="36" height="10" fill="#22c55e" opacity="0.45" />

          <path
            d="M112,432 L248,432 L256,366 L306,322 L292,306 L252,338 L108,338 L68,306 L54,322 L104,366 Z"
            fill="url(#omniGreen)"
            stroke="#040806"
            strokeWidth="5"
            strokeLinejoin="round"
          />
          <rect x="148" y="350" width="64" height="82" fill="#070a09" stroke="#040806" strokeWidth="4" />
          <rect x="112" y="412" width="36" height="10" fill="#22c55e" opacity="0.45" />
          <rect x="212" y="412" width="36" height="10" fill="#22c55e" opacity="0.45" />

          <path
            d="M44,168 A144,144 0 0,1 316,168 L292,178 A118,118 0 0,0 68,178 Z"
            fill="#16a324"
            stroke="#040806"
            strokeWidth="5"
          />
          <path
            d="M44,272 A144,144 0 0,0 316,272 L292,262 A118,118 0 0,1 68,262 Z"
            fill="#0d6e17"
            stroke="#040806"
            strokeWidth="5"
          />

          <rect x="34" y="204" width="22" height="32" fill="#070a09" stroke="#040806" strokeWidth="4" />
          <rect x="8" y="198" width="28" height="44" rx="5" fill="url(#metalPin)" stroke="#040806" strokeWidth="4" />
          <line x1="16" y1="199" x2="16" y2="241" stroke="#040806" strokeWidth="3" />

          <rect x="304" y="204" width="22" height="32" fill="#070a09" stroke="#040806" strokeWidth="4" />
          <rect x="324" y="198" width="28" height="44" rx="5" fill="url(#metalPin)" stroke="#040806" strokeWidth="4" />
          <line x1="344" y1="199" x2="344" y2="241" stroke="#040806" strokeWidth="3" />

          <rect x="132" y="84" width="96" height="18" rx="6" fill="#64748b" stroke="#040806" strokeWidth="4" />
          <rect x="132" y="338" width="96" height="18" rx="6" fill="#64748b" stroke="#040806" strokeWidth="4" />

          <circle cx="180" cy="220" r="122" fill="#5b6777" stroke="#040806" strokeWidth="6" />
          <path
            d="M84,158 A112,112 0 0,1 154,111 L162,135 A88,88 0 0,0 106,172 Z"
            fill="#cbd5e1"
            opacity="0.7"
          />

          <line x1="180" y1="98" x2="180" y2="128" stroke="#040806" strokeWidth="5" />
          <line x1="180" y1="312" x2="180" y2="342" stroke="#040806" strokeWidth="5" />
          <line x1="58" y1="220" x2="88" y2="220" stroke="#040806" strokeWidth="5" />
          <line x1="272" y1="220" x2="302" y2="220" stroke="#040806" strokeWidth="5" />

          <circle cx="180" cy="220" r="92" fill="#050708" stroke="#040806" strokeWidth="6" />
        </svg>

        <div
          className={`omnitrix-interactive-layer ${isTransformed ? "is-active" : ""} ${
            isRedCooldown ? "is-deactivating" : ""
          }`}
        >
          {slamBurstId > 0 && (
            <>
              <span key={`w1-${slamBurstId}`} className="slam-shockwave" />
              <span key={`w2-${slamBurstId}`} className="slam-shockwave secondary" />
            </>
          )}

          {isRedCooldown && (
            <span key={`dw-${deactivateBurstId}`} className="deactivate-red-implosion" />
          )}

          <div className="orbit-layer">
            {forms.map((form, idx) => {
              const angleDeg = (360 / forms.length) * idx - 90;
              const angleRad = (angleDeg * Math.PI) / 180;
              const x = Math.round(Math.cos(angleRad) * radius);
              const y = Math.round(Math.sin(angleRad) * radius);
              const isSelected = idx === selectedIndex;

              return (
                <button
                  key={form.id}
                  type="button"
                  className={`orbit-slot ${isSelected ? "is-selected" : ""}`}
                  style={{
                    transform: `translate(${x}px, ${y}px)`,
                    borderColor: isSelected ? form.accent : "#040806",
                    backgroundColor: isSelected ? form.accent : "#182226",
                    color: isSelected ? "#040806" : "#f1f5f9",
                    boxShadow: isSelected ? `0 0 14px ${form.accent}` : "0 2px 6px rgba(0,0,0,0.6)"
                  }}
                  onClick={() => {
                    soundEngine.unlock();
                    onSelectIndex(idx);
                  }}
                  title={form.name}
                >
                  {form.code}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            className={`omnitrix-faceplate-btn ${
              isTransformed ? "core-slammed" : isRedCooldown ? "core-deactivated" : ""
            }`}
            onClick={handleCoreClick}
            title={isTransformed ? "Deactivate Omnitrix" : "Slam Down Omnitrix"}
          >
            <svg viewBox="0 0 180 180" className="faceplate-hourglass" aria-hidden="true">
              <defs>
                <clipPath id="coreCircleClip">
                  <circle cx="90" cy="90" r="82" />
                </clipPath>
              </defs>
              <g clipPath="url(#coreCircleClip)">
                <polygon
                  points="18,12 162,12 104,90 162,168 18,168 76,90"
                  fill={hourglassColor}
                  stroke="#040806"
                  strokeWidth="6"
                  strokeLinejoin="round"
                />
              </g>
            </svg>
            <span className="faceplate-label">
              {isTransformed ? "DEACTIVATE" : "SLAM"}
            </span>
          </button>
        </div>
      </div>

      <div className="dial-controls">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => {
            soundEngine.unlock();
            onRotate(-1);
          }}
        >
          ◀ Prev
        </button>
        <div className="selected-readout">
          <strong style={{ color: current.accent }}>{current.name}</strong>
          <span>{current.classType}</span>
        </div>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => {
            soundEngine.unlock();
            onRotate(1);
          }}
        >
          Next ▶
        </button>
      </div>

      <div className="meters-row">
        <div className="meter-box">
          <div className="meter-head">
            <span>Core Energy</span>
            <strong>{Math.round(energy)}%</strong>
          </div>
          <div className="meter-track">
            <div
              className="meter-fill"
              style={{
                width: `${Math.max(0, Math.min(100, energy))}%`,
                background: energy > 25 ? "#8ce02c" : "#ef4444"
              }}
            />
          </div>
        </div>

        <div className="meter-box">
          <div className="meter-head">
            <span>DNA Stability</span>
            <strong>{Math.round(stability)}%</strong>
          </div>
          <div className="meter-track">
            <div
              className="meter-fill"
              style={{
                width: `${Math.max(0, Math.min(100, stability))}%`,
                background: stability > 35 ? "#22d3ee" : "#ef4444"
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}