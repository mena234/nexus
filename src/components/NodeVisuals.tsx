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
import type { SystemId } from "../config/systems";
import type { Runtime } from "../utils/runtime";
import {
  connectNearby,
  fibonacciSphere,
  seededRandom,
} from "../utils/procedural";
import {
  hologramFragment,
  hologramVertex,
  networkFragment,
  networkVertex,
} from "../shaders";

export function Hologram({
  runtime,
  color,
  shape = "sphere",
}: {
  runtime: Runtime;
  color: string;
  shape?: "sphere" | "shield";
}) {
  const mat = useRef<ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uColor: { value: new Color(color) },
      uOpacity: { value: 0.8 },
    }),
    [color],
  );
  useFrame(() => {
    if (mat.current) mat.current.uniforms.uTime.value = runtime.time;
  });
  return (
    <mesh scale={shape === "shield" ? [0.85, 1.15, 0.48] : 1}>
      {shape === "shield" ? (
        <icosahedronGeometry args={[0.7, 1]} />
      ) : (
        <sphereGeometry args={[0.56, 32, 24]} />
      )}
      <shaderMaterial
        ref={mat}
        vertexShader={hologramVertex}
        fragmentShader={hologramFragment}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
      />
    </mesh>
  );
}
function GraphGlyph({
  runtime,
  color,
  globe,
}: {
  runtime: Runtime;
  color: string;
  globe: boolean;
}) {
  const mesh = useRef<InstancedMesh>(null),
    mat = useRef<ShaderMaterial>(null);
  const data = useMemo(() => {
    const count = globe ? 170 : 84,
      positions = globe
        ? fibonacciSphere(count, 0.64)
        : new Float32Array(count * 3);
    if (!globe) {
      const rng = seededRandom(22);
      for (let i = 0; i < count; i++) {
        const layer = i % 7,
          row = Math.floor(i / 7) % 4,
          depth = Math.floor(i / 28);
        positions.set(
          [
            (layer - 3) * 0.21,
            (row - 1.5) * 0.26 + rng() * 0.05,
            (depth - 1) * 0.34,
          ],
          i * 3,
        );
      }
    }
    return {
      positions,
      lines: connectNearby(positions, globe ? 0.28 : 0.38, 4),
      count,
    };
  }, [globe]);
  useLayoutEffect(() => {
    if (!mesh.current) return;
    const obj = new Object3D();
    for (let i = 0; i < data.count; i++) {
      obj.position.fromArray(data.positions, i * 3);
      obj.scale.setScalar(i % 5 === 0 ? 0.028 : 0.016);
      obj.updateMatrix();
      mesh.current.setMatrixAt(i, obj.matrix);
    }
    mesh.current.instanceMatrix.needsUpdate = true;
    mesh.current.computeBoundingSphere();
  }, [data]);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uColor: { value: new Color(color) },
      uTopology: { value: 0.4 },
      uOpacity: { value: 1 },
    }),
    [color],
  );
  useFrame(() => {
    if (mat.current) mat.current.uniforms.uTime.value = runtime.time;
  });
  return (
    <group>
      <instancedMesh ref={mesh} args={[undefined, undefined, data.count]}>
        <icosahedronGeometry args={[1, 0]} />
        <meshBasicMaterial color={color} />
      </instancedMesh>
      <lineSegments>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[data.lines, 3]}
          />
        </bufferGeometry>
        <shaderMaterial
          ref={mat}
          uniforms={uniforms}
          vertexShader={networkVertex}
          fragmentShader={networkFragment}
          transparent
          depthWrite={false}
          blending={AdditiveBlending}
        />
      </lineSegments>
    </group>
  );
}
function QuantumGlyph({ runtime, color }: { runtime: Runtime; color: string }) {
  const electrons = useRef<Group>(null);
  useFrame(() => {
    if (electrons.current) electrons.current.rotation.y = runtime.time * 0.35;
  });
  return (
    <group>
      {[0, 1, 2].map((i) => (
        <group key={i} rotation={[0.7 + i * 0.7, i * 1.05, i * 0.4]}>
          <mesh>
            <torusGeometry args={[0.65, 0.008, 4, 80]} />
            <meshBasicMaterial color={color} transparent opacity={0.55} />
          </mesh>
        </group>
      ))}
      <group ref={electrons}>
        <mesh position={[0.65, 0, 0]}>
          <sphereGeometry args={[0.045, 12, 8]} />
          <meshBasicMaterial color={color} />
        </mesh>
        <mesh position={[-0.5, 0.4, 0]}>
          <sphereGeometry args={[0.025, 12, 8]} />
          <meshBasicMaterial color={color} />
        </mesh>
      </group>
      <mesh>
        <icosahedronGeometry args={[0.19, 2]} />
        <meshBasicMaterial color={color} wireframe transparent opacity={0.8} />
      </mesh>
    </group>
  );
}
function RoboticsGlyph({
  runtime,
  color,
}: {
  runtime: Runtime;
  color: string;
}) {
  const mesh = useRef<InstancedMesh>(null),
    mat = useRef<ShaderMaterial>(null);
  useLayoutEffect(() => {
    if (!mesh.current) return;
    const obj = new Object3D();
    for (let i = 0; i < 120; i++) {
      const layer = Math.floor(i / 24),
        angle = (i / 24) * Math.PI * 2,
        radius = 0.4 + Math.sin((layer / 4) * Math.PI) * 0.18;
      obj.position.set(
        Math.cos(angle) * radius,
        (layer - 2) * 0.19,
        Math.sin(angle) * radius,
      );
      obj.rotation.set(0, -angle, 0);
      obj.scale.set(0.085, 0.13, 0.12);
      obj.updateMatrix();
      mesh.current.setMatrixAt(i, obj.matrix);
    }
    mesh.current.instanceMatrix.needsUpdate = true;
    mesh.current.computeBoundingSphere();
  }, []);
  const uniforms = useMemo(
    () => ({ uTime: { value: 0 }, uColor: { value: new Color(color) } }),
    [color],
  );
  useFrame(() => {
    if (mat.current) mat.current.uniforms.uTime.value = runtime.time;
  });
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, 120]}>
      <boxGeometry args={[1, 1, 1]} />
      <shaderMaterial
        ref={mat}
        uniforms={uniforms}
        vertexShader="uniform float uTime; varying vec3 vNormal; varying float vLayer; void main(){ vec4 p=instanceMatrix*vec4(position,1.); float a=sin(uTime*.25+p.y*3.)*.35; mat2 r=mat2(cos(a),-sin(a),sin(a),cos(a)); p.xz=r*p.xz; vLayer=p.y; vNormal=normalize(normalMatrix*mat3(instanceMatrix)*normal); gl_Position=projectionMatrix*modelViewMatrix*p; }"
        fragmentShader="uniform vec3 uColor; varying vec3 vNormal; varying float vLayer; void main(){float light=.35+.65*abs(dot(normalize(vNormal),normalize(vec3(1.,2.,3.)))); gl_FragColor=vec4(uColor*light,1.); }"
      />
    </instancedMesh>
  );
}
function SpaceGlyph({ runtime, color }: { runtime: Runtime; color: string }) {
  const moons = useRef<Group>(null),
    material = useRef<ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({ uTime: { value: 0 }, uColor: { value: new Color(color) } }),
    [color],
  );
  useFrame(() => {
    if (moons.current) moons.current.rotation.z = runtime.time * 0.08;
    if (material.current) material.current.uniforms.uTime.value = runtime.time;
  });
  return (
    <group rotation={[0.35, 0.25, -0.3]}>
      <mesh>
        <sphereGeometry args={[0.43, 40, 28]} />
        <shaderMaterial
          ref={material}
          uniforms={uniforms}
          vertexShader="varying vec3 vP; varying vec3 vN; void main(){ vP=position; vN=normalize(normalMatrix*normal); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }"
          fragmentShader="uniform float uTime; uniform vec3 uColor; varying vec3 vP; varying vec3 vN; void main(){float bands=sin(vP.y*75.+sin(vP.x*15.+uTime*.03)*2.+sin(vP.z*23.)); float light=.15+.85*max(0.,dot(normalize(vN),normalize(vec3(-1.,1.,2.)))); gl_FragColor=vec4(uColor*(.65+bands*.2)*light,1.);}"
        />
      </mesh>
      <mesh rotation={[1.1, 0, 0]}>
        <ringGeometry args={[0.6, 0.81, 80]} />
        <meshBasicMaterial color={color} transparent opacity={0.36} side={2} />
      </mesh>
      <group ref={moons}>
        <mesh position={[0.93, 0.2, 0]}>
          <sphereGeometry args={[0.09, 16, 12]} />
          <meshBasicMaterial color="#bdc2c8" />
        </mesh>
        <mesh position={[-0.6, -0.5, 0.2]}>
          <sphereGeometry args={[0.045, 12, 8]} />
          <meshBasicMaterial color={color} />
        </mesh>
      </group>
    </group>
  );
}
export function NodeVisual({
  id,
  runtime,
  color,
}: {
  id: SystemId;
  runtime: Runtime;
  color: string;
}) {
  switch (id) {
    case "ai":
      return <GraphGlyph runtime={runtime} color={color} globe={false} />;
    case "quantum":
      return <QuantumGlyph runtime={runtime} color={color} />;
    case "robotics":
      return <RoboticsGlyph runtime={runtime} color={color} />;
    case "space":
      return <SpaceGlyph runtime={runtime} color={color} />;
    case "networks":
      return <GraphGlyph runtime={runtime} color={color} globe />;
    case "security":
      return (
        <group>
          <Hologram runtime={runtime} color={color} shape="shield" />
          <mesh scale={[0.85, 1.15, 0.48]}>
            <icosahedronGeometry args={[0.7, 1]} />
            <meshBasicMaterial
              color={color}
              wireframe
              transparent
              opacity={0.32}
            />
          </mesh>
        </group>
      );
  }
}
