import { useEffect, useState } from "react";

const EMPTY_FORM = {
  title: "",
  topic: "",
  faculty: "SITE",
  priority: "Medium",
  preferredFormat: "Online",
  targetDate: "2026-12-10",
  notes: ""
};

export function RequestForm({ initialValues, onSubmit, onCancel, isSubmitting }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [validationError, setValidationError] = useState("");

  useEffect(() => {
    if (initialValues) {
      setForm({
        title: initialValues.title || "",
        topic: initialValues.topic || "",
        faculty: initialValues.faculty || "SITE",
        priority: initialValues.priority || "Medium",
        preferredFormat: initialValues.preferredFormat || "Online",
        targetDate: initialValues.targetDate || "2026-12-10",
        notes: initialValues.notes || ""
      });
    } else {
      setForm(EMPTY_FORM);
    }
    setValidationError("");
  }, [initialValues]);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (validationError) {
      setValidationError("");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.title.trim().length < 3) {
      setValidationError("Title must contain at least 3 characters.");
      return;
    }
    if (form.topic.trim().length < 4) {
      setValidationError("Topic must contain at least 4 characters.");
      return;
    }
    await onSubmit(form);
    if (!initialValues) {
      setForm(EMPTY_FORM);
    }
  };

  return (
    <form className="card form-card" onSubmit={handleSubmit}>
      <h3>{initialValues ? "Edit Mentorship Request" : "Create Mentorship Request"}</h3>

      {validationError && (
        <div className="error-banner" role="alert">
          <span>{validationError}</span>
        </div>
      )}

      <div className="form-grid">
        <label className="field">
          <span>Title</span>
          <input
            type="text"
            value={form.title}
            onChange={(e) => handleChange("title", e.target.value)}
            placeholder="e.g. Redux Toolkit architecture check"
          />
        </label>

        <label className="field">
          <span>Faculty</span>
          <select
            value={form.faculty}
            onChange={(e) => handleChange("faculty", e.target.value)}
          >
            <option value="SITE">SITE</option>
            <option value="BS">BS</option>
            <option value="SEPI">SEPI</option>
            <option value="SCE">SCE</option>
            <option value="KMA">KMA</option>
          </select>
        </label>

        <label className="field">
          <span>Priority</span>
          <select
            value={form.priority}
            onChange={(e) => handleChange("priority", e.target.value)}
          >
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </label>

        <label className="field">
          <span>Format</span>
          <select
            value={form.preferredFormat}
            onChange={(e) => handleChange("preferredFormat", e.target.value)}
          >
            <option value="Online">Online</option>
            <option value="Offline">Offline</option>
            <option value="Hybrid">Hybrid</option>
          </select>
        </label>

        <label className="field">
          <span>Target Date</span>
          <input
            type="date"
            value={form.targetDate}
            onChange={(e) => handleChange("targetDate", e.target.value)}
          />
        </label>
      </div>

      <label className="field">
        <span>Topic & Goal</span>
        <textarea
          rows={3}
          value={form.topic}
          onChange={(e) => handleChange("topic", e.target.value)}
          placeholder="Describe what you need help with..."
        />
      </label>

      <label className="field">
        <span>Additional Notes</span>
        <input
          type="text"
          value={form.notes}
          onChange={(e) => handleChange("notes", e.target.value)}
          placeholder="Optional context or preferred time"
        />
      </label>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
          {isSubmitting ? "Saving..." : initialValues ? "Save Changes" : "Create Request"}
        </button>
        {initialValues && onCancel && (
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}