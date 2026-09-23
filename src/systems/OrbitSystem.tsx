import { lazy, Suspense, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Html, useCursor } from "@react-three/drei";
import { Group, Vector3, MathUtils } from "three";
import { NodeVisual } from "../components/NodeVisuals";
import { SYSTEMS } from "../config/systems";
import { dampFactor, orbitPosition } from "../utils/procedural";
import type { Runtime } from "../utils/runtime";
const FocusField = lazy(() => import("../scenes/FocusField"));

export function OrbitSystem({
  runtime,
  selected,
  onSelect,
  mobile,
}: {
  runtime: Runtime;
  selected: number | null;
  onSelect: (i: number) => void;
  mobile: boolean;
}) {
  const orbitLines = useMemo(() => {
    const positions: number[] = [];
    for (const radius of [4.3, 6.4, 8.1])
      for (let i = 0; i < 240; i++)
        for (const k of [i, i + 1]) {
          const a = (k / 240) * Math.PI * 2;
          positions.push(
            Math.cos(a) * radius,
            Math.sin(a) * radius * 0.64,
            Math.sin(a * 2) * 1.1,
          );
        }
    return new Float32Array(positions);
  }, []);
  return (
    <>
      <lineSegments raycast={() => null}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[orbitLines, 3]}
          />
        </bufferGeometry>
        <lineBasicMaterial
          color="#a68a70"
          transparent
          opacity={0.17}
          depthWrite={false}
        />
      </lineSegments>
      {SYSTEMS.map((system, index) => (
        <TechnologyNode
          key={system.id}
          index={index}
          runtime={runtime}
          selected={selected}
          onSelect={onSelect}
          mobile={mobile}
        />
      ))}
    </>
  );
}
function TechnologyNode({
  index,
  runtime,
  selected,
  onSelect,
  mobile,
}: {
  index: number;
  runtime: Runtime;
  selected: number | null;
  onSelect: (i: number) => void;
  mobile: boolean;
}) {
  const group = useRef<Group>(null),
    visual = useRef<Group>(null),
    [hover, setHover] = useState(false);
  useCursor(hover);
  const system = SYSTEMS[index],
    focused = selected === index;
  const scale = useMemo(() => new Vector3(), []);
  useFrame((_, delta) => {
    if (!group.current || !visual.current) return;
    orbitPosition(
      system.angle,
      system.radius,
      runtime.orbitTime,
      runtime.nodePositions[index],
    );
    if (mobile) {
      runtime.nodePositions[index].x *= 0.52;
      runtime.nodePositions[index].y *= 0.9;
      runtime.nodePositions[index].z *= 0.5;
    }
    group.current.position.copy(runtime.nodePositions[index]);
    const factor = dampFactor(3, delta),
      size = focused
        ? mobile
          ? 1.65
          : 2.1
        : hover
          ? mobile
            ? 0.7
            : 1.15
          : mobile
            ? 0.6
            : 0.92;
    const activation = MathUtils.smoothstep(
      runtime.intro,
      0.2 + index * 0.06,
      0.45 + index * 0.06,
    );
    visual.current.scale.lerp(scale.setScalar(size * activation), factor);
    visual.current.rotation.y = runtime.time * (index === 2 ? 0.1 : 0.045);
    visual.current.rotation.x = Math.sin(runtime.time * 0.12 + index) * 0.1;
  }, -2);
  return (
    <group ref={group}>
      <group ref={visual} scale={0} visible={selected === null || focused}>
        <NodeVisual id={system.id} color={system.color} runtime={runtime} />
        {focused && (
          <Suspense fallback={null}>
            <FocusField
              id={system.id}
              runtime={runtime}
              color={system.color}
              mobile={mobile}
            />
          </Suspense>
        )}
      </group>

      {(selected === null || focused) && (
        <mesh
          onPointerOver={(e) => {
            e.stopPropagation();
            setHover(true);
          }}
          onPointerOut={() => setHover(false)}
          onClick={(e) => {
            e.stopPropagation();
            if (e.delta < 6) onSelect(index);
          }}
        >
          <sphereGeometry args={[focused ? 1.8 : 0.8, 12, 8]} />
          <meshBasicMaterial
            transparent
            opacity={0}
            depthWrite={false}
            colorWrite={false}
          />
        </mesh>
      )}
      {selected === null && !mobile && (
        <Html
          center
          position={[0, -1.02, 0]}
          zIndexRange={[8, 2]}
          style={{ pointerEvents: "auto" }}
        >
          <button
            className={"node-label" + (hover ? " is-hovered" : "")}
            onClick={() => onSelect(index)}
            onMouseEnter={() => setHover(true)}
            onMouseLeave={() => setHover(false)}
            aria-label={"Explore " + system.name}
          >
            <span
              className="node-label-dot"
              style={{ background: system.color }}
            />
            {system.short}
            <span className="node-label-arrow">↗</span>
          </button>
        </Html>
      )}
    </group>
  );
}
