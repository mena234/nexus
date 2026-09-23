import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { AdditiveBlending, Color, ShaderMaterial } from "three";
import type { SystemId } from "../config/systems";
import type { Runtime } from "../utils/runtime";
import { seededRandom } from "../utils/procedural";
// Secondary field code is fetched only on first focus. One draw call adds the expanded environment.
export default function FocusField({
  id,
  runtime,
  color,
  mobile,
}: {
  id: SystemId;
  runtime: Runtime;
  color: string;
  mobile: boolean;
}) {
  const mat = useRef<ShaderMaterial>(null);
  const data = useMemo(() => {
    const count = mobile ? 700 : 1800,
      positions = new Float32Array(count * 3),
      seeds = new Float32Array(count),
      rng = seededRandom(97);
    for (let i = 0; i < count; i++) {
      const a = rng() * Math.PI * 2,
        b = rng() * Math.PI * 2,
        r = 1.05 + rng() * 0.85;
      if (id === "quantum")
        positions.set(
          [
            Math.cos(a) * r,
            Math.sin(a) * r * Math.cos(b),
            Math.sin(a) * r * Math.sin(b),
          ],
          i * 3,
        );
      else if (id === "robotics")
        positions.set(
          [Math.cos(a) * r, (Math.floor(rng() * 7) - 3) * 0.2, Math.sin(a) * r],
          i * 3,
        );
      else if (id === "ai")
        positions.set(
          [(rng() - 0.5) * 3, (rng() - 0.5) * 2.5, (rng() - 0.5) * 2.5],
          i * 3,
        );
      else if (id === "space")
        positions.set(
          [Math.cos(a) * r * 1.15, Math.sin(a) * r * 0.35, (rng() - 0.5) * 0.1],
          i * 3,
        );
      else
        positions.set(
          [
            Math.cos(a) * Math.sin(b) * r,
            Math.cos(b) * r,
            Math.sin(a) * Math.sin(b) * r,
          ],
          i * 3,
        );
      seeds[i] = rng();
    }
    return { positions, seeds };
  }, [id, mobile]);
  const uniforms = useMemo(
    () => ({ uTime: { value: 0 }, uColor: { value: new Color(color) } }),
    [color],
  );
  useFrame(() => {
    if (mat.current) mat.current.uniforms.uTime.value = runtime.time;
  });
  return (
    <points raycast={() => null}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[data.positions, 3]}
        />
        <bufferAttribute attach="attributes-aSeed" args={[data.seeds, 1]} />
      </bufferGeometry>
      <shaderMaterial
        ref={mat}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
        vertexShader="attribute float aSeed; uniform float uTime; varying float vA; void main(){vec3 p=position; float a=uTime*.035; mat2 r=mat2(cos(a),-sin(a),sin(a),cos(a)); p.xz=r*p.xz; p+=normalize(p)*sin(length(p)*6.-uTime*.7)*.035; vec4 mv=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv; gl_PointSize=clamp(15./-mv.z,1.,3.); vA=.2+.5*pow(.5+.5*sin(aSeed*80.+uTime*.4),3.);}"
        fragmentShader="uniform vec3 uColor; varying float vA; void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(uColor,pow(max(0.,1.-d),2.)*vA);}"
      />
    </points>
  );
}
