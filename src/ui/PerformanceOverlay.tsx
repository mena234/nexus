import { useEffect, useState } from "react";
import type { Runtime, Metrics } from "../utils/runtime";
export function useMetrics(runtime: Runtime) {
  const [metrics, setMetrics] = useState<Metrics>(() => ({
    ...runtime.metrics,
  }));
  useEffect(() => {
    const id = setInterval(
      () =>
        setMetrics({
          ...runtime.metrics,
          frameTimes: [...runtime.metrics.frameTimes],
        }),
      500,
    );
    return () => clearInterval(id);
  }, [runtime]);
  return metrics;
}
export function PerformanceOverlay({ runtime }: { runtime: Runtime }) {
  const m = useMetrics(runtime);
  return (
    <aside className="performance-overlay" aria-label="Renderer performance">
      <div className="perf-title">
        <span className="live-dot" />
        RENDERER <span>SHIFT + P</span>
      </div>
      <dl>
        {[
          ["FPS", m.fps],
          ["Draw calls", m.calls],
          ["Triangles", m.triangles.toLocaleString()],
          ["Geometries", m.geometries],
          ["Textures", m.textures],
          ["Pixel ratio", m.dpr.toFixed(2)],
          ["Quality", m.tier],
        ].map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
    </aside>
  );
}
