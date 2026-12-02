import { useState } from "react";

const ACCENT_OPTIONS = ["#84cc16", "#38bdf8", "#ff6b2b", "#a855f7", "#f43f5e", "#facc15"];

export function CustomFormBuilder({ onAddForm }) {
  const [name, setName] = useState("");
  const [classType, setClassType] = useState("Thermal");
  const [signatureMove, setSignatureMove] = useState("");
  const [power, setPower] = useState(80);
  const [speed, setSpeed] = useState(75);
  const [accent, setAccent] = useState("#84cc16");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (name.trim().length < 3) {
      setError("Form name must be at least 3 characters.");
      return;
    }
    if (signatureMove.trim().length < 3) {
      setError("Signature move must be at least 3 characters.");
      return;
    }

    onAddForm({
      name: name.trim(),
      classType,
      signatureMove: signatureMove.trim(),
      power: Number(power),
      speed: Number(speed),
      accent,
      description:
        description.trim() ||
        `Custom synthesized ${classType.toLowerCase()} bio-form calibrated in Omnitrix Lab.`
    });

    setName("");
    setSignatureMove("");
    setDescription("");
    setError("");
  };

  return (
    <form className="card builder-form" onSubmit={handleSubmit}>
      <h3>Synthesize Custom DNA Form</h3>
      {error && <p className="error-text">{error}</p>}

      <div className="builder-grid">
        <label className="field">
          <span>Form Name</span>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Chronosapien Pulse"
          />
        </label>

        <label className="field">
          <span>Class Type</span>
          <select value={classType} onChange={(e) => setClassType(e.target.value)}>
            <option value="Thermal">Thermal</option>
            <option value="Velocity">Velocity</option>
            <option value="Defense">Defense</option>
            <option value="Tech">Tech</option>
            <option value="Heavy">Heavy</option>
            <option value="Cryo-Phase">Cryo-Phase</option>
          </select>
        </label>

        <label className="field">
          <span>Signature Ability</span>
          <input
            type="text"
            value={signatureMove}
            onChange={(e) => setSignatureMove(e.target.value)}
            placeholder="e.g. Time Ripple"
          />
        </label>

        <label className="field">
          <span>Power ({power})</span>
          <input
            type="range"
            min="40"
            max="100"
            value={power}
            onChange={(e) => setPower(e.target.value)}
          />
        </label>

        <label className="field">
          <span>Speed ({speed})</span>
          <input
            type="range"
            min="40"
            max="100"
            value={speed}
            onChange={(e) => setSpeed(e.target.value)}
          />
        </label>

        <div className="field">
          <span>Core Accent</span>
          <div className="swatch-row">
            {ACCENT_OPTIONS.map((color) => (
              <button
                key={color}
                type="button"
                className={`swatch ${accent === color ? "active" : ""}`}
                style={{ background: color }}
                onClick={() => setAccent(color)}
                aria-label={color}
              />
            ))}
          </div>
        </div>
      </div>

      <label className="field">
        <span>Bio-Profile Notes</span>
        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Optional description of strengths and behavior"
        />
      </label>

      <button type="submit" className="btn btn-primary">
        Inject Into Dial
      </button>
    </form>
  );
}