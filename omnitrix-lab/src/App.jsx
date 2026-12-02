import { useEffect, useState, useCallback } from "react";
import { INITIAL_FORMS, ANOMALY_EVENTS } from "./data/presets";
import { soundEngine } from "./utils/soundEngine";
import { OmnitrixDial } from "./components/OmnitrixDial";
import { CustomFormBuilder } from "./components/CustomFormBuilder";
import { AlienPortrait } from "./components/AlienPortrait";

const STORAGE_KEY = "omnitrix_lab_state_v1";

function loadSavedForms() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return INITIAL_FORMS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed.forms) && parsed.forms.length > 0 ? parsed.forms : INITIAL_FORMS;
  } catch {
    return INITIAL_FORMS;
  }
}

function loadHighScore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return 0;
    }
    const parsed = JSON.parse(raw);
    return Number(parsed.highScore) || 0;
  } catch {
    return 0;
  }
}

function getOperatorRank(score) {
  if (score >= 4000) {
    return { title: "GALVAN ARCHITECT", color: "#8ce02c" };
  }
  if (score >= 2000) {
    return { title: "PLUMBER MAGISTER", color: "#38bdf8" };
  }
  if (score >= 700) {
    return { title: "FIELD OPERATIVE", color: "#f59e0b" };
  }
  return { title: "CADET TRAINEE", color: "#94a3b8" };
}

export function App() {
  const [forms, setForms] = useState(loadSavedForms);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [activeFormId, setActiveFormId] = useState(null);
  const [energy, setEnergy] = useState(100);
  const [stability, setStability] = useState(100);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(loadHighScore);
  const [combo, setCombo] = useState(1);
  const [anomaly, setAnomaly] = useState(null);
  const [muted, setMuted] = useState(false);
  const [activeTab, setActiveTab] = useState("console");
  const [codexFilter, setCodexFilter] = useState("ALL");
  const [popupBanner, setPopupBanner] = useState(null);
  const [screenShake, setScreenShake] = useState(false);
  const [logs, setLogs] = useState([
    "Omnitrix Core initialized. Rotate dial and press SLAM to begin."
  ]);

  const activeForm = forms.find((f) => f.id === activeFormId) || null;
  const isTransformed = Boolean(activeForm);
  const previewForm = forms[selectedIndex] || forms[0];
  const displayForm = activeForm || previewForm;
  const rank = getOperatorRank(Math.max(score, highScore));

  const pushLog = useCallback((message) => {
    const stamp = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit"
    });
    setLogs((prev) => [`[${stamp}] ${message}`, ...prev.slice(0, 14)]);
  }, []);

  const triggerPopup = useCallback((text, accent = "#8ce02c") => {
    const id = Date.now() + Math.random();
    setPopupBanner({ id, text, accent });
    window.setTimeout(() => {
      setPopupBanner((curr) => (curr && curr.id === id ? null : curr));
    }, 1500);
  }, []);

  const triggerShake = useCallback(() => {
    setScreenShake(true);
    window.setTimeout(() => {
      setScreenShake(false);
    }, 340);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          forms,
          highScore
        })
      );
    } catch {}
  }, [forms, highScore]);

  useEffect(() => {
    if (score > highScore) {
      setHighScore(score);
    }
  }, [score, highScore]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (isTransformed && activeForm) {
        setEnergy((prev) => {
          const next = prev - activeForm.energyDrain * 0.45;
          if (next <= 0) {
            setActiveFormId(null);
            setAnomaly(null);
            soundEngine.playDeactivate();
            pushLog(`Energy depleted! Forced detransformation from ${activeForm.name}.`);
            triggerPopup("ENERGY DEPLETED", "#ef4444");
            return 0;
          }
          return next;
        });

        setStability((prev) => {
          const next = prev - activeForm.stabilityCost * 0.25;
          if (next <= 15) {
            pushLog("Warning: DNA stability critical! Calibrate core immediately.");
          }
          return Math.max(0, next);
        });
      } else {
        setEnergy((prev) => Math.min(100, prev + 6));
        setStability((prev) => Math.min(100, prev + 4));
      }
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isTransformed, activeForm, pushLog, triggerPopup]);

  useEffect(() => {
    if (!isTransformed || anomaly) {
      return undefined;
    }
    const triggerTimer = window.setTimeout(() => {
      const randomEvent = ANOMALY_EVENTS[Math.floor(Math.random() * ANOMALY_EVENTS.length)];
      setAnomaly(randomEvent);
      setStability((prev) => Math.max(0, prev + randomEvent.stabilityDelta));
      setEnergy((prev) => Math.max(0, prev + randomEvent.energyDelta));
      triggerShake();
      triggerPopup(`ANOMALY: ${randomEvent.bestClass} x2`, "#f43f5e");
      pushLog(`ANOMALY: ${randomEvent.title} — ${randomEvent.detail}`);
    }, 4500);

    return () => window.clearTimeout(triggerTimer);
  }, [isTransformed, anomaly, pushLog, triggerPopup, triggerShake]);

  const handleSelectIndex = useCallback((idx) => {
    setSelectedIndex(idx);
    soundEngine.playDialTick();
  }, []);

  const handleRotate = useCallback(
    (delta) => {
      setSelectedIndex((prev) => (prev + delta + forms.length) % forms.length);
      soundEngine.playDialTick();
    },
    [forms.length]
  );

  const handleToggleTransform = useCallback(() => {
    if (isTransformed) {
      pushLog(`Detransformed from ${activeForm.name}. Core entering recharge.`);
      setActiveFormId(null);
      setAnomaly(null);
      soundEngine.playDeactivate();
      triggerPopup("DEACTIVATED", "#ef4444");
      return;
    }

    if (energy < 20) {
      pushLog("Insufficient core energy (minimum 20% required to engage).");
      triggerPopup("LOW ENERGY", "#ef4444");
      return;
    }

    setActiveFormId(previewForm.id);
    soundEngine.playActivate();
    triggerShake();
    triggerPopup(`${previewForm.name.toUpperCase()}!`, previewForm.accent);
    pushLog(`Transformation locked: ${previewForm.name} (${previewForm.classType}).`);
  }, [isTransformed, activeForm, energy, previewForm, pushLog, triggerPopup, triggerShake]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (activeTab !== "console") {
        return;
      }
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === "input" || tag === "select" || tag === "textarea") {
        return;
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        soundEngine.unlock();
        handleRotate(-1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        soundEngine.unlock();
        handleRotate(1);
      } else if (e.code === "Space") {
        e.preventDefault();
        soundEngine.unlock();
        handleToggleTransform();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeTab, handleRotate, handleToggleTransform]);

  const handleTriggerSignature = () => {
    if (!activeForm) {
      return;
    }
    if (energy < 15) {
      pushLog("Not enough energy for signature move.");
      triggerPopup("NEED 15% ENERGY", "#ef4444");
      return;
    }

    const bonusMultiplier = anomaly && anomaly.bestClass === activeForm.classType ? 2 : 1;
    const gained = Math.round((activeForm.power * 2 + activeForm.speed) * combo * bonusMultiplier);

    setEnergy((prev) => Math.max(0, prev - 14));
    setScore((prev) => prev + gained);
    setCombo((prev) => Math.min(5, prev + 1));
    soundEngine.playStabilize();
    triggerShake();
    triggerPopup(`+${gained} PTS${bonusMultiplier > 1 ? " (x2 MATCH)" : ""}`, activeForm.accent);

    if (anomaly) {
      setAnomaly(null);
      setStability((prev) => Math.min(100, prev + 16));
      pushLog(
        `Resolved "${anomaly.title}" using ${activeForm.signatureMove}! +${gained} PTS${bonusMultiplier > 1 ? " (CLASS MATCH x2)" : ""}.`
      );
    } else {
      pushLog(`Executed ${activeForm.signatureMove}! +${gained} PTS (Combo x${combo}).`);
    }
  };

  const handleCalibrate = () => {
    setStability((prev) => Math.min(100, prev + 24));
    setScore((prev) => prev + 50);
    soundEngine.playStabilize();
    triggerPopup("+24% STABILITY · +50 PTS", "#22d3ee");
    pushLog("Manual DNA calibration complete (+24% stability).");
  };

  const handleRandomizeSlot = () => {
    const randomIdx = Math.floor(Math.random() * forms.length);
    setSelectedIndex(randomIdx);
    soundEngine.playDialTick();
    triggerPopup(`LOCKED #${forms[randomIdx].code}`, forms[randomIdx].accent);
  };

  const handleAddForm = (newFormData) => {
    const nextCode = String(forms.length + 1).padStart(2, "0");
    const created = {
      ...newFormData,
      id: `custom-${Date.now()}`,
      code: nextCode,
      stabilityCost: 10,
      energyDrain: 10
    };
    const nextForms = [...forms, created];
    setForms(nextForms);
    setSelectedIndex(nextForms.length - 1);
    setActiveTab("console");
    soundEngine.playActivate();
    triggerPopup(`NEW DNA: ${created.name}`, created.accent);
    pushLog(`New DNA sample "${created.name}" injected into slot #${nextCode}.`);
  };

  const handleToggleMute = () => {
    const nextMuted = !muted;
    soundEngine.muted = nextMuted;
    setMuted(nextMuted);
  };

  const handleResetProgress = () => {
    setForms(INITIAL_FORMS);
    setSelectedIndex(0);
    setActiveFormId(null);
    setEnergy(100);
    setStability(100);
    setScore(0);
    setCombo(1);
    setAnomaly(null);
    localStorage.removeItem(STORAGE_KEY);
    triggerPopup("LAB RESET", "#8ce02c");
    pushLog("Lab state reset to factory DNA presets.");
  };

  const classList = ["ALL", ...new Set(forms.map((f) => f.classType))];
  const filteredForms =
    codexFilter === "ALL" ? forms : forms.filter((f) => f.classType === codexFilter);

  const combatRating = Math.round(displayForm.power * 0.6 + displayForm.speed * 0.4);

  return (
    <div
      className={`lab-shell ${screenShake ? "screen-shake" : ""}`}
      style={{ "--theme-accent": displayForm.accent }}
    >
      <div
        className="ambient-stage-glow"
        style={{
          background: `radial-gradient(circle at 72% 28%, ${displayForm.accent}1f 0%, transparent 55%)`
        }}
      />

      {popupBanner && (
        <div
          key={popupBanner.id}
          className="floating-callouts"
          style={{
            borderColor: popupBanner.accent,
            color: popupBanner.accent,
            boxShadow: `0 0 24px ${popupBanner.accent}44`
          }}
        >
          {popupBanner.text}
        </div>
      )}

      <header className="topbar">
        <div className="brand-block">
          <div className="brand-meta">
            <span className="live-dot" />
            <span className="eyebrow">GALVAN PRIME LAB · SECTOR 10</span>
            <span
              className="rank-badge"
              style={{ borderColor: rank.color, color: rank.color }}
            >
              {rank.title}
            </span>
          </div>
          <h1>Omnitrix Core Lab</h1>
        </div>

        <div className="hud-stats">
          <div className="stat-pill">
            <span>SCORE</span>
            <strong>{score}</strong>
          </div>
          <div className="stat-pill">
            <span>BEST</span>
            <strong>{highScore}</strong>
          </div>
          <div className="stat-pill">
            <span>COMBO</span>
            <strong>x{combo}</strong>
          </div>
          <button type="button" className="btn btn-outline" onClick={handleToggleMute}>
            {muted ? "🔇 Muted" : "🔊 Audio"}
          </button>
        </div>
      </header>

      <div className="nav-strip">
        <nav className="tab-bar">
          <button
            type="button"
            className={`tab-btn ${activeTab === "console" ? "active" : ""}`}
            onClick={() => setActiveTab("console")}
          >
            Core Simulator
          </button>
          <button
            type="button"
            className={`tab-btn ${activeTab === "builder" ? "active" : ""}`}
            onClick={() => setActiveTab("builder")}
          >
            DNA Synthesizer ({forms.length})
          </button>
          <button
            type="button"
            className={`tab-btn ${activeTab === "codex" ? "active" : ""}`}
            onClick={() => setActiveTab("codex")}
          >
            Form Codex
          </button>
        </nav>

        <div className="system-readout">
          <span>STREAM: {isTransformed ? "LINKED" : "STANDBY"}</span>
          <span>SAMPLES: {forms.length}</span>
        </div>
      </div>

      {activeTab === "console" && (
        <main className="main-grid">
          <OmnitrixDial
            forms={forms}
            selectedIndex={selectedIndex}
            activeForm={activeForm}
            isTransformed={isTransformed}
            energy={energy}
            stability={stability}
            anomaly={anomaly}
            onSelectIndex={handleSelectIndex}
            onRotate={handleRotate}
            onToggleTransform={handleToggleTransform}
          />

          <section className="side-column">
            {anomaly && (
              <div className="anomaly-card" role="alert">
                <div>
                  <span className="anomaly-badge">CORE ANOMALY DETECTED</span>
                  <h3>{anomaly.title}</h3>
                  <p>{anomaly.detail}</p>
                  <p className="hint-line">
                    Optimal counter class: <strong>{anomaly.bestClass}</strong> (x2 bonus)
                  </p>
                </div>
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={!isTransformed}
                  onClick={handleTriggerSignature}
                >
                  Counter With Ability
                </button>
              </div>
            )}

            <div
              className="card bio-card"
              style={{
                borderColor: isTransformed ? displayForm.accent : undefined,
                boxShadow: isTransformed
                  ? `0 18px 42px rgba(0, 0, 0, 0.55), 0 0 32px ${displayForm.accent}28`
                  : undefined
              }}
            >
              <div className="bio-top-accent" style={{ background: displayForm.accent }} />

              <div className="bio-hero-row">
                <AlienPortrait form={displayForm} size={86} />

                <div className="bio-header bio-header-grow">
                  <div>
                    <span className="class-tag" style={{ color: displayForm.accent }}>
                      #{displayForm.code} · {displayForm.classType} Class{" "}
                      {isTransformed ? "· ACTIVE LINK" : "· PREVIEW"}
                    </span>
                    <h2>{displayForm.name}</h2>
                  </div>
                  <div className="bio-badges">
                    <span className="rating-chip" style={{ color: displayForm.accent }}>
                      IDX {combatRating}
                    </span>
                    <span className="move-pill">{displayForm.signatureMove}</span>
                  </div>
                </div>
              </div>

              <p className="bio-desc">{displayForm.description}</p>

              <div className="dna-wave-box">
                <div className="dna-wave-bars" aria-hidden="true">
                  {[42, 78, 56, 94, 68, 88, 50, 96, 72, 62, 84, 48].map((h, i) => (
                    <span
                      key={i}
                      style={{
                        height: `${Math.max(24, Math.round((h * combatRating) / 100))}%`,
                        background: displayForm.accent,
                        animationDelay: `${i * 0.08}s`
                      }}
                    />
                  ))}
                </div>
                <span className="dna-wave-label">BIO-SIGNATURE HARMONICS</span>
              </div>

              <div className="bars-list">
                <div className="mini-stat">
                  <span>Power Output</span>
                  <div className="meter-track">
                    <div
                      className="meter-fill"
                      style={{
                        width: `${displayForm.power}%`,
                        background: displayForm.accent,
                        boxShadow: `0 0 10px ${displayForm.accent}88`
                      }}
                    />
                  </div>
                  <strong>{displayForm.power}</strong>
                </div>

                <div className="mini-stat">
                  <span>Agility / Speed</span>
                  <div className="meter-track">
                    <div
                      className="meter-fill"
                      style={{
                        width: `${displayForm.speed}%`,
                        background: displayForm.accent,
                        boxShadow: `0 0 10px ${displayForm.accent}88`
                      }}
                    />
                  </div>
                  <strong>{displayForm.speed}</strong>
                </div>
              </div>

              <div className="action-row">
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={!isTransformed}
                  onClick={handleTriggerSignature}
                >
                  ⚡ Trigger {activeForm ? activeForm.signatureMove : "Signature Move"}
                </button>
                <button type="button" className="btn btn-secondary" onClick={handleCalibrate}>
                  🛠 Calibrate Stability
                </button>
                <button type="button" className="btn btn-outline" onClick={handleRandomizeSlot}>
                  🎲 Random DNA
                </button>
              </div>
            </div>

            <div className="card log-card">
              <div className="log-header">
                <div className="log-title-wrap">
                  <span className="terminal-dots">
                    <i />
                    <i />
                    <i />
                  </span>
                  <h3>Telemetry Log</h3>
                </div>
                <button type="button" className="btn btn-outline" onClick={handleResetProgress}>
                  Reset Lab
                </button>
              </div>
              <div className="log-stream">
                {logs.map((entry, idx) => (
                  <div key={`${entry}-${idx}`} className="log-item">
                    {entry}
                  </div>
                ))}
              </div>
            </div>
          </section>
        </main>
      )}

      {activeTab === "builder" && (
        <main className="single-column">
          <CustomFormBuilder onAddForm={handleAddForm} />
        </main>
      )}

      {activeTab === "codex" && (
        <section className="codex-section">
          <div className="filter-bar">
            {classList.map((cls) => (
              <button
                key={cls}
                type="button"
                className={`filter-pill ${codexFilter === cls ? "active" : ""}`}
                onClick={() => setCodexFilter(cls)}
              >
                {cls}
              </button>
            ))}
          </div>

          <main className="codex-grid">
            {filteredForms.map((form) => {
              const realIdx = forms.findIndex((item) => item.id === form.id);
              return (
                <article
                  key={form.id}
                  className="card codex-card"
                  style={{ borderTop: `3px solid ${form.accent}` }}
                >
                  <div className="codex-card-top">
                    <AlienPortrait form={form} size={64} />
                    <div className="bio-header bio-header-grow">
                      <div>
                        <span className="class-tag" style={{ color: form.accent }}>
                          #{form.code} · {form.classType}
                        </span>
                        <h3>{form.name}</h3>
                      </div>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => {
                          handleSelectIndex(realIdx);
                          setActiveTab("console");
                        }}
                      >
                        Load Dial
                      </button>
                    </div>
                  </div>
                  <p className="bio-desc">{form.description}</p>
                  <div className="codex-mini-bars">
                    <div>
                      <span>PWR {form.power}</span>
                      <div className="meter-track">
                        <div
                          className="meter-fill"
                          style={{ width: `${form.power}%`, background: form.accent }}
                        />
                      </div>
                    </div>
                    <div>
                      <span>SPD {form.speed}</span>
                      <div className="meter-track">
                        <div
                          className="meter-fill"
                          style={{ width: `${form.speed}%`, background: form.accent }}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="codex-footer">
                    <span>Ability: {form.signatureMove}</span>
                    <span>Drain: -{form.energyDrain}/s</span>
                  </div>
                </article>
              );
            })}
          </main>
        </section>
      )}
    </div>
  );
}

export default App;