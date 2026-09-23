export type QualityTier = "HIGH" | "MEDIUM" | "LOW";
export type QualityChoice = QualityTier | "AUTO";
export interface QualitySettings {
  tier: QualityTier;
  particles: number;
  networkNodes: number;
  corona: number;
  dpr: number;
  bloom: boolean;
  sphereSegments: number;
  mobile: boolean;
}
export const PRESETS: Record<
  QualityTier,
  Omit<QualitySettings, "tier" | "mobile">
> = {
  HIGH: {
    particles: 35000,
    networkNodes: 1200,
    corona: 5000,
    dpr: 1.65,
    bloom: true,
    sphereSegments: 96,
  },
  MEDIUM: {
    particles: 18000,
    networkNodes: 650,
    corona: 2600,
    dpr: 1.3,
    bloom: true,
    sphereSegments: 64,
  },
  LOW: {
    particles: 6500,
    networkNodes: 260,
    corona: 1200,
    dpr: 1,
    bloom: false,
    sphereSegments: 40,
  },
};
export function qualitySettings(
  tier: QualityTier,
  mobile: boolean,
): QualitySettings {
  const preset = PRESETS[tier];
  return {
    ...preset,
    tier,
    mobile,
    particles: mobile ? Math.round(preset.particles * 0.45) : preset.particles,
    networkNodes: mobile
      ? Math.round(preset.networkNodes * 0.5)
      : preset.networkNodes,
    corona: mobile ? Math.round(preset.corona * 0.6) : preset.corona,
    dpr: mobile ? Math.min(preset.dpr, 1.25) : preset.dpr,
    bloom: preset.bloom && !mobile,
    sphereSegments: mobile
      ? Math.min(48, preset.sphereSegments)
      : preset.sphereSegments,
  };
}
export function estimateTier(mobile: boolean): QualityTier {
  const memory =
    (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  if (memory <= 2 || navigator.hardwareConcurrency <= 2) return "LOW";
  return mobile || memory <= 4 || navigator.hardwareConcurrency <= 4
    ? "MEDIUM"
    : "HIGH";
}
