import type { Runtime } from "../utils/runtime";
import type { QualityChoice } from "../config/quality";
export default function DebugPanel({
  runtime,
  choice,
  onChoice,
  onClose,
}: {
  runtime: Runtime;
  choice: QualityChoice;
  onChoice: (q: QualityChoice) => void;
  onClose: () => void;
}) {
  const fields: {
    key:
      | "particleCount"
      | "particleSpeed"
      | "bloom"
      | "cameraMotion"
      | "distortion"
      | "orbitSpeed";
    label: string;
    min: number;
    max: number;
    step: number;
  }[] = [
    {
      key: "particleCount",
      label: "Particle budget",
      min: 0.1,
      max: 1,
      step: 0.05,
    },
    {
      key: "particleSpeed",
      label: "Particle speed",
      min: 0,
      max: 3,
      step: 0.1,
    },
    { key: "bloom", label: "Bloom strength", min: 0, max: 1.2, step: 0.05 },
    {
      key: "cameraMotion",
      label: "Camera parallax",
      min: 0,
      max: 2,
      step: 0.1,
    },
    { key: "distortion", label: "Core distortion", min: 0, max: 3, step: 0.1 },
    { key: "orbitSpeed", label: "Orbit speed", min: 0, max: 4, step: 0.1 },
  ];
  return (
    <aside className="debug-panel">
      <div className="debug-title">
        Scene controls{" "}
        <button onClick={onClose} aria-label="Close scene controls">
          ×
        </button>
      </div>
      {fields.map((f) => (
        <label key={f.key}>
          {f.label}
          <input
            aria-label={f.label}
            type="range"
            min={f.min}
            max={f.max}
            step={f.step}
            defaultValue={runtime.debug[f.key]}
            onChange={(e) => {
              runtime.debug[f.key] = Number(e.target.value);
            }}
          />
        </label>
      ))}
      <label>
        Shader color
        <input
          aria-label="Shader color"
          type="color"
          defaultValue={runtime.debug.color}
          onChange={(e) => {
            runtime.debug.color = e.target.value;
          }}
        />
      </label>
      <label>
        Quality preset
        <select
          value={choice}
          onChange={(e) => onChoice(e.target.value as QualityChoice)}
        >
          {["AUTO", "HIGH", "MEDIUM", "LOW"].map((q) => (
            <option key={q}>{q}</option>
          ))}
        </select>
      </label>
      <small>Development only · Ctrl Shift D</small>
    </aside>
  );
}
