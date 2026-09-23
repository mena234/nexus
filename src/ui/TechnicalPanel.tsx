import { useMetrics } from "./PerformanceOverlay";
import type { Runtime } from "../utils/runtime";
import { Dialog } from "./Dialog";
import type { QualityChoice, QualitySettings } from "../config/quality";
export default function TechnicalPanel({
  runtime,
  quality,
  choice,
  onChoice,
  onClose,
}: {
  runtime: Runtime;
  quality: QualitySettings;
  choice: QualityChoice;
  onChoice: (q: QualityChoice) => void;
  onClose: () => void;
}) {
  const m = useMetrics(runtime);
  const tech = [
    "Three.js",
    "WebGL 2",
    "GLSL",
    "React Three Fiber",
    "TypeScript",
    "GPU instancing",
    "BufferGeometry",
    "Raycasting",
    "Procedural animation",
    "Camera choreography",
    "Adaptive rendering",
  ];
  const points = m.frameTimes
    .map((n, i) => `${(i * 300) / 39},${68 - Math.min(n, 60)}`)
    .join(" ");
  return (
    <Dialog
      title="Technical details"
      onClose={onClose}
      className="technical-dialog"
    >
      <h2>
        Built from
        <br />
        first principles.
      </h2>
      <p className="panel-intro">
        Every star, connection, and surface is generated in real time. No 3D
        models. No pre-rendered universe.
      </p>
      <div className="live-heading">
        <span className="live-dot" />
        LIVE RENDERER STATISTICS
      </div>
      <div className="stats-grid">
        {[
          ["Particles¹", m.particles.toLocaleString()],
          ["Network nodes", m.networkNodes.toLocaleString()],
          ["Draw calls²", m.calls],
          ["Frames / second", m.fps || "—"],
        ].map(([label, value]) => (
          <div key={label}>
            <strong>{value}</strong>
            <span>{label}</span>
          </div>
        ))}
      </div>
      <div className="frame-chart">
        <div>
          <span>Frame time</span>
          <span>{m.frameTimes.at(-1) ?? "—"} ms</span>
        </div>
        <svg viewBox="0 0 300 70" role="img" aria-label="Recent frame times">
          <path d="M0 51H300" className="chart-target" />
          <polyline
            points={points}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          />
        </svg>
        <small>Reference line: 16.7 ms / 60 FPS</small>
      </div>
      <label className="quality-field">
        Rendering quality
        <select
          value={choice}
          onChange={(e) => onChoice(e.target.value as QualityChoice)}
        >
          <option value="AUTO">Auto · {quality.tier.toLowerCase()}</option>
          <option value="HIGH">High</option>
          <option value="MEDIUM">Medium</option>
          <option value="LOW">Low</option>
        </select>
      </label>
      <p className="render-note">
        {quality.mobile ? "Mobile configuration · " : ""}
        {m.dpr.toFixed(2)}× pixel ratio ·{" "}
        {quality.bloom ? "Selective brightness bloom" : "Direct rendering"}
        <br />
        {m.triangles.toLocaleString()} triangles · {m.geometries} geometries ·{" "}
        {m.textures} textures
      </p>
      <div className="tech-tags">
        {tech.map((t) => (
          <span key={t}>{t}</span>
        ))}
        {quality.bloom && <span>Post-processing</span>}
      </div>
      <details className="engineering-notes">
        <summary>Under the surface</summary>
        <p>
          Stars move in vertex shaders. Network nodes share an instanced draw.
          Connections use a spatial hash at setup and a shared line buffer.
          Energy waves reuse three permanent rings. Camera transitions use
          frame-rate-independent damping.
        </p>
        <p>
          Automatic quality reduces detail after sustained slow frames.
          Rendering pauses in hidden tabs. Geometry, materials, listeners, and
          post-processing targets are released on removal.
        </p>
        <p>
          ¹ Active background stars plus corona particles; local system
          particles are additional. ² Includes all post-processing passes.
          Measurements reflect this browser and device.
        </p>
      </details>
      <div className="secret-hint">
        A different perspective: <kbd>Shift</kbd> + click the core.
      </div>
    </Dialog>
  );
}
