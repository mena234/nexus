import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import {
  AdditiveBlending,
  Color,
  ShaderMaterial,
  BufferGeometry,
  Vector2,
} from "three";
import { particleVertex, particleFragment } from "../shaders";
import { seededRandom } from "../utils/procedural";
import type { Runtime } from "../utils/runtime";
import type { QualitySettings } from "../config/quality";

export function ParticleSystem({
  runtime,
  quality,
  corona = false,
}: {
  runtime: Runtime;
  quality: QualitySettings;
  corona?: boolean;
}) {
  const material = useRef<ShaderMaterial>(null),
    geometry = useRef<BufferGeometry>(null);
  const gl = useThree((s) => s.gl);
  const count = corona ? quality.corona : quality.particles;
  const data = useMemo(() => {
    const rng = seededRandom(corona ? 314 : 927),
      positions = new Float32Array(count * 3),
      sizes = new Float32Array(count),
      seeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      let x: number, y: number, z: number;
      if (corona) {
        const theta = rng() * Math.PI * 2,
          v = rng() * 2 - 1,
          r = 2.34 + Math.pow(rng(), 4) * 0.7,
          s = Math.sqrt(1 - v * v);
        x = Math.cos(theta) * s * r;
        y = v * r;
        z = Math.sin(theta) * s * r;
      } else {
        const r = 9 + Math.pow(rng(), 0.65) * 67,
          theta = rng() * Math.PI * 2;
        const clustered = rng() > 0.48,
          v = (rng() - 0.5) * (clustered ? 0.3 : 1.8);
        x = Math.cos(theta) * r;
        y = v * r;
        z = Math.sin(theta) * r - 14;
      }
      positions.set([x, y, z], i * 3);
      sizes[i] = corona ? 0.5 + rng() * 1.1 : 0.55 + Math.pow(rng(), 4) * 2.8;
      seeds[i] = rng();
    }
    return { positions, sizes, seeds };
  }, [count, corona]);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uDpr: { value: 1 },
      uReveal: { value: 0 },
      uSpeed: { value: 1 },
      uPointer: { value: new Vector2() },
      uTopology: { value: 0 },
      uColor: { value: new Color(corona ? "#f3ba7c" : "#d8c5aa") },
    }),
    [corona],
  );
  useFrame(() => {
    if (!material.current) return;
    const u = material.current.uniforms;
    u.uTime.value = runtime.time;
    u.uDpr.value = gl.getPixelRatio();
    u.uReveal.value =
      Math.min(1, runtime.intro * (corona ? 2 : 1.4)) *
      (corona ? 1 - runtime.focusBlend * 0.9 : 1);
    u.uSpeed.value = runtime.debug.particleSpeed;
    u.uPointer.value.copy(runtime.pointer);
    u.uTopology.value = runtime.topologyUntil > runtime.time ? 1 : 0;
    if (!corona)
      geometry.current?.setDrawRange(
        0,
        Math.floor(count * runtime.debug.particleCount),
      );
  });
  return (
    <points raycast={() => null} frustumCulled={!corona}>
      <bufferGeometry ref={geometry}>
        <bufferAttribute
          attach="attributes-position"
          args={[data.positions, 3]}
        />
        <bufferAttribute attach="attributes-aSize" args={[data.sizes, 1]} />
        <bufferAttribute attach="attributes-aSeed" args={[data.seeds, 1]} />
      </bufferGeometry>
      <shaderMaterial
        ref={material}
        vertexShader={particleVertex}
        fragmentShader={particleFragment}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
      />
    </points>
  );
}
