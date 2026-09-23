import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Group } from "three";
import type { Runtime } from "../utils/runtime";
export function VectorField({ runtime }: { runtime: Runtime }) {
  const group = useRef<Group>(null);
  const positions = useMemo(() => {
    const data: number[] = [];
    // Tangential field F(x,y) = (-y,x), sampled on a fixed lattice. All arrows share one buffer.
    for (let x = -10; x <= 10; x += 0.7)
      for (let y = -6; y <= 6; y += 0.7) {
        const radius = Math.hypot(x, y * 1.4);
        if (radius < 2.8 || radius > 10) continue;
        const a = Math.atan2(y * 1.4, x) + Math.PI / 2,
          dx = Math.cos(a) * 0.27,
          dy = Math.sin(a) * 0.27,
          z = -0.5;
        data.push(x, y, z, x + dx, y + dy, z);
        data.push(
          x + dx,
          y + dy,
          z,
          x + dx * 0.5 - dy * 0.3,
          y + dy * 0.5 + dx * 0.3,
          z,
        );
        data.push(
          x + dx,
          y + dy,
          z,
          x + dx * 0.5 + dy * 0.3,
          y + dy * 0.5 - dx * 0.3,
          z,
        );
      }
    return new Float32Array(data);
  }, []);
  useFrame(() => {
    if (group.current)
      group.current.visible = runtime.topologyUntil > runtime.time;
  });
  return (
    <group ref={group} visible={false}>
      <lineSegments raycast={() => null}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        </bufferGeometry>
        <lineBasicMaterial
          color="#adc4ca"
          transparent
          opacity={0.28}
          depthWrite={false}
        />
      </lineSegments>
    </group>
  );
}
