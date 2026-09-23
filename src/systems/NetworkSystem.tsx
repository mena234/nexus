import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  AdditiveBlending,
  Color,
  Group,
  InstancedMesh,
  Object3D,
  ShaderMaterial,
} from "three";
import { networkFragment, networkVertex } from "../shaders";
import { connectNearby, seededRandom } from "../utils/procedural";
import type { Runtime } from "../utils/runtime";
import type { QualitySettings } from "../config/quality";

export function NetworkSystem({
  runtime,
  quality,
  stage,
}: {
  runtime: Runtime;
  quality: QualitySettings;
  stage: number;
}) {
  const instances = useRef<InstancedMesh>(null),
    group = useRef<Group>(null),
    material = useRef<ShaderMaterial>(null);
  const data = useMemo(() => {
    const rng = seededRandom(712),
      positions = new Float32Array(quality.networkNodes * 3);
    for (let i = 0; i < quality.networkNodes; i++) {
      const a = rng() * Math.PI * 2,
        r = 3.1 + Math.pow(rng(), 0.75) * 6.3;
      positions.set(
        [Math.cos(a) * r, Math.sin(a) * r * 0.65, (rng() - 0.5) * 3.6 - 1.2],
        i * 3,
      );
    }
    return {
      positions,
      lines: connectNearby(positions, quality.mobile ? 1.55 : 1.05, 3),
    };
  }, [quality.networkNodes, quality.mobile]);
  useLayoutEffect(() => {
    if (!instances.current) return;
    const dummy = new Object3D();
    for (let i = 0; i < quality.networkNodes; i++) {
      dummy.position.fromArray(data.positions, i * 3);
      dummy.scale.setScalar(i % 11 === 0 ? 0.031 : 0.018);
      dummy.updateMatrix();
      instances.current.setMatrixAt(i, dummy.matrix);
    }
    instances.current.instanceMatrix.needsUpdate = true;
    instances.current.computeBoundingSphere();
  }, [data, quality.networkNodes]);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uTopology: { value: 0 },
      uColor: { value: new Color("#ad9277") },
      uOpacity: { value: 1 },
    }),
    [],
  );
  useFrame(() => {
    if (!group.current || !material.current) return;
    group.current.rotation.z = runtime.time * 0.007;
    const u = material.current.uniforms;
    u.uTime.value = runtime.time;
    u.uTopology.value = runtime.topologyUntil > runtime.time ? 1 : 0;
    u.uOpacity.value =
      Math.min(1, runtime.intro * 1.3) * (stage === 1 ? 0.9 : 0.13);
  });
  return (
    <group ref={group}>
      <instancedMesh
        ref={instances}
        args={[undefined, undefined, quality.networkNodes]}
        raycast={() => null}
      >
        <icosahedronGeometry args={[1, 0]} />
        <meshBasicMaterial
          color="#ba9572"
          transparent
          opacity={stage === 1 ? 0.5 : 0.19}
        />
      </instancedMesh>
      <lineSegments raycast={() => null}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[data.lines, 3]}
          />
        </bufferGeometry>
        <shaderMaterial
          ref={material}
          uniforms={uniforms}
          vertexShader={networkVertex}
          fragmentShader={networkFragment}
          transparent
          depthWrite={false}
          blending={AdditiveBlending}
        />
      </lineSegments>
      <Signals runtime={runtime} edges={data.lines} />
    </group>
  );
}
function Signals({
  runtime,
  edges,
}: {
  runtime: Runtime;
  edges: Float32Array;
}) {
  const data = useMemo(() => {
    const count = Math.min(80, Math.floor(edges.length / 6)),
      starts = new Float32Array(count * 3),
      ends = new Float32Array(count * 3),
      phases = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const index = Math.floor((i * (edges.length / 6)) / count) * 6;
      starts.set(edges.subarray(index, index + 3), i * 3);
      ends.set(edges.subarray(index + 3, index + 6), i * 3);
      phases[i] = i * 0.618;
    }
    return { starts, ends, phases };
  }, [edges]);
  const mat = useRef<ShaderMaterial>(null);
  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), []);
  useFrame(() => {
    if (mat.current) mat.current.uniforms.uTime.value = runtime.time;
  });
  return (
    <points raycast={() => null}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[data.starts, 3]} />
        <bufferAttribute attach="attributes-aEnd" args={[data.ends, 3]} />
        <bufferAttribute attach="attributes-aPhase" args={[data.phases, 1]} />
      </bufferGeometry>
      <shaderMaterial
        ref={mat}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
        vertexShader="attribute vec3 aEnd; attribute float aPhase; uniform float uTime; varying float vAlpha; void main(){ float phase=fract(uTime*.2+aPhase); vec3 p=mix(position,aEnd,phase); vAlpha=sin(phase*3.14159); vec4 mv=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv; gl_PointSize=clamp(45./-mv.z,1.,3.); }"
        fragmentShader="varying float vAlpha; void main(){ float d=length(gl_PointCoord-.5)*2.; gl_FragColor=vec4(1.,.79,.55,pow(max(0.,1.-d),2.)*vAlpha*.8); }"
      />
    </points>
  );
}
