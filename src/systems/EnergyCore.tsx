import { useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { useCursor } from "@react-three/drei";
import {
  AdditiveBlending,
  BackSide,
  Color,
  Group,
  ShaderMaterial,
  Vector2,
  Vector3,
} from "three";
import {
  atmosphereFragment,
  atmosphereVertex,
  coreFragment,
  coreVertex,
} from "../shaders";
import { CORE_COLOR, SYSTEMS } from "../config/systems";
import type { QualitySettings } from "../config/quality";
import { dampFactor } from "../utils/procedural";
import type { Runtime } from "../utils/runtime";

export function EnergyCore({
  runtime,
  quality,
  selected,
  onReset,
  onTopology,
}: {
  runtime: Runtime;
  quality: QualitySettings;
  selected: number | null;
  onReset: () => void;
  onTopology: () => void;
}) {
  const group = useRef<Group>(null),
    material = useRef<ShaderMaterial>(null),
    halo = useRef<ShaderMaterial>(null);
  const [hovered, setHovered] = useState(false);
  useCursor(hovered);
  const target = useMemo(() => new Color(), []);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uDistortion: { value: 1 },
      uPointer: { value: new Vector2() },
      uColor: { value: new Color(CORE_COLOR) },
      uTopology: { value: 0 },
      uFocus: { value: 0 },
    }),
    [],
  );
  const atmosphere = useMemo(
    () => ({
      uColor: { value: new Color(CORE_COLOR) },
      uIntensity: { value: 0.38 },
    }),
    [],
  );
  useFrame((_, delta) => {
    if (!material.current || !group.current || !halo.current) return;
    const u = material.current.uniforms;
    target.set(
      selected === null ? runtime.debug.color : SYSTEMS[selected].color,
    );
    u.uColor.value.lerp(target, dampFactor(2, delta));
    u.uFocus.value = runtime.focusBlend;
    u.uTime.value = runtime.time;
    u.uPointer.value.copy(runtime.pointer);
    u.uDistortion.value = runtime.debug.distortion * (hovered ? 1.5 : 1);
    u.uTopology.value +=
      ((runtime.topologyUntil > runtime.time ? 1 : 0) - u.uTopology.value) *
      dampFactor(3, delta);
    halo.current.uniforms.uColor.value.copy(u.uColor.value);
    halo.current.uniforms.uIntensity.value =
      (hovered ? 0.58 : 0.36) * (1 - runtime.focusBlend * 0.9);
    group.current.rotation.y = runtime.time * 0.021;
    const scale = 1 + (hovered ? 0.015 : 0);
    group.current.scale.lerp(
      targetVector.setScalar(scale),
      dampFactor(3, delta),
    );
  });
  const targetVector = useMemo(() => new Vector3(1, 1, 1), []);
  return (
    <group ref={group}>
      <mesh
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={() => setHovered(false)}
        onClick={(e) => {
          e.stopPropagation();
          if (e.delta > 6) return;
          if (e.shiftKey) onTopology();
          else onReset();
        }}
      >
        <sphereGeometry
          args={[
            2.3,
            quality.sphereSegments,
            Math.floor(quality.sphereSegments * 0.66),
          ]}
        />
        <shaderMaterial
          key={quality.tier === "LOW" || quality.mobile ? "low" : "full"}
          ref={material}
          vertexShader={coreVertex}
          fragmentShader={coreFragment}
          uniforms={uniforms}
          defines={
            quality.tier === "LOW" || quality.mobile ? { LOW_QUALITY: 1 } : {}
          }
        />
      </mesh>
      <mesh scale={1.075} raycast={() => null}>
        <sphereGeometry args={[2.3, 48, 32]} />
        <shaderMaterial
          ref={halo}
          vertexShader={atmosphereVertex}
          fragmentShader={atmosphereFragment}
          uniforms={atmosphere}
          side={BackSide}
          transparent
          depthWrite={false}
          blending={AdditiveBlending}
        />
      </mesh>
    </group>
  );
}
