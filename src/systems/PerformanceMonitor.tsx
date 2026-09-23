import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Runtime } from "../utils/runtime";
import type { QualitySettings } from "../config/quality";
export function PerformanceMonitor({
  runtime,
  quality,
  onSlow,
}: {
  runtime: Runtime;
  quality: QualitySettings;
  onSlow: () => void;
}) {
  const sample = useRef({ elapsed: 0, frames: 0, warmup: 0, slowWindows: 0 });
  useFrame(({ gl }, rawDelta) => {
    const s = sample.current;
    if (rawDelta > 2 || document.hidden) {
      s.elapsed = 0;
      s.frames = 0;
      return;
    }
    s.elapsed += rawDelta;
    s.frames++;
    s.warmup += rawDelta;
    if (s.elapsed < 1) return;
    const fps = Math.round(s.frames / s.elapsed);
    const m = runtime.metrics;
    m.fps = fps;
    m.calls = gl.info.render.calls;
    m.triangles = gl.info.render.triangles;
    m.geometries = gl.info.memory.geometries;
    m.textures = gl.info.memory.textures;
    m.dpr = gl.getPixelRatio();
    m.tier = quality.tier;
    m.particles =
      Math.floor(quality.particles * runtime.debug.particleCount) +
      quality.corona;
    m.networkNodes = quality.networkNodes;
    m.frameTimes.push(Math.round((s.elapsed / s.frames) * 1000));
    if (m.frameTimes.length > 40) m.frameTimes.shift();
    if (s.warmup > 8) {
      s.slowWindows = fps < (quality.mobile ? 28 : 43) ? s.slowWindows + 1 : 0;
      if (s.slowWindows >= 3) {
        s.slowWindows = 0;
        s.warmup = 0;
        onSlow();
      }
    }
    s.elapsed = 0;
    s.frames = 0;
  }, 2);
  return null;
}
