import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { AdditiveBlending, Color, ShaderMaterial } from "three";
import { waveFragment, waveVertex } from "../shaders";
import type { Runtime } from "../utils/runtime";
export function EnergyWaves({
  runtime,
  reducedMotion,
}: {
  runtime: Runtime;
  reducedMotion: boolean;
}) {
  const material = useRef<ShaderMaterial>(null);
  // Three permanent rings form an object pool; each ring wraps its phase instead of remounting.
  const data = useMemo(() => {
    const positions: number[] = [],
      phases: number[] = [];
    for (let ring = 0; ring < 3; ring++)
      for (let i = 0; i < 160; i++)
        for (const k of [i, i + 1]) {
          const a = (k / 160) * Math.PI * 2;
          positions.push(Math.cos(a), Math.sin(a) * 0.55, Math.sin(a) * 0.18);
          phases.push(ring / 3);
        }
    return {
      positions: new Float32Array(positions),
      phases: new Float32Array(phases),
    };
  }, []);
  const uniforms = useMemo(
    () => ({ uTime: { value: 0 }, uColor: { value: new Color("#bc8e68") } }),
    [],
  );
  useFrame(() => {
    if (material.current) material.current.uniforms.uTime.value = runtime.time;
  });
  if (reducedMotion) return null;
  return (
    <lineSegments raycast={() => null} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[data.positions, 3]}
        />
        <bufferAttribute attach="attributes-aPhase" args={[data.phases, 1]} />
      </bufferGeometry>
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={waveVertex}
        fragmentShader={waveFragment}
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
      />
    </lineSegments>
  );
}
