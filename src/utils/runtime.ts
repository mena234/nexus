import { Vector2, Vector3 } from "three";
import type { QualityTier } from "../config/quality";
// Mutable render data intentionally lives outside React. UI subscribes at 2 Hz, never per-frame.
export interface Metrics {
  fps: number;
  calls: number;
  triangles: number;
  geometries: number;
  textures: number;
  dpr: number;
  particles: number;
  networkNodes: number;
  tier: QualityTier;
  frameTimes: number[];
}
export interface Runtime {
  time: number;
  orbitTime: number;
  intro: number;
  ready: boolean;
  pointer: Vector2;
  drag: Vector2;
  zoom: number;
  nodePositions: Vector3[];
  topologyUntil: number;
  focusBlend: number;
  metrics: Metrics;
  debug: {
    particleSpeed: number;
    particleCount: number;
    bloom: number;
    cameraMotion: number;
    distortion: number;
    orbitSpeed: number;
    color: string;
  };
}
export function createRuntime(): Runtime {
  return {
    time: 0,
    orbitTime: 0,
    intro: 0,
    ready: false,
    pointer: new Vector2(),
    drag: new Vector2(),
    zoom: 0,
    nodePositions: Array.from({ length: 6 }, () => new Vector3()),
    topologyUntil: 0,
    focusBlend: 0,
    metrics: {
      fps: 0,
      calls: 0,
      triangles: 0,
      geometries: 0,
      textures: 0,
      dpr: 1,
      particles: 0,
      networkNodes: 0,
      tier: "HIGH",
      frameTimes: [],
    },
    debug: {
      particleSpeed: 1,
      particleCount: 1,
      bloom: 0.32,
      cameraMotion: 1,
      distortion: 1,
      orbitSpeed: 1,
      color: "#e6a064",
    },
  };
}
export function safeRead(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
export function safeWrite(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* Private browsing may disallow storage; preferences still work for this visit. */
  }
}
