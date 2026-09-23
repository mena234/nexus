import { useEffect, useRef } from "react";
import { Html } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { EnergyCore } from "../systems/EnergyCore";
import { ParticleSystem } from "../systems/ParticleSystem";
import { NetworkSystem } from "../systems/NetworkSystem";
import { OrbitSystem } from "../systems/OrbitSystem";
import { VectorField } from "../systems/VectorField";
import { EnergyWaves } from "../systems/EnergyWaves";
import { CameraController } from "../systems/CameraController";
import { InteractionManager } from "../systems/InteractionManager";
import { RenderPipeline } from "../systems/RenderPipeline";
import { PerformanceMonitor } from "../systems/PerformanceMonitor";
import type { QualitySettings } from "../config/quality";
import type { Runtime } from "../utils/runtime";
interface Props {
  runtime: Runtime;
  quality: QualitySettings;
  selected: number | null;
  stage: number;
  reducedMotion: boolean;
  skipIntro: boolean;
  onReady: () => void;
  onSelect: (i: number) => void;
  onReset: () => void;
  onTopology: () => void;
  onSlow: () => void;
  onError: () => void;
}
export default function Universe(props: Props) {
  const {
    runtime,
    quality,
    selected,
    stage,
    reducedMotion,
    skipIntro,
    onReady,
    onSelect,
    onReset,
    onTopology,
    onSlow,
    onError,
  } = props;
  const frames = useRef(0),
    introTime = useRef(0),
    gl = useThree((s) => s.gl);
  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    runtime.time += delta * (reducedMotion ? 0.035 : 1);
    if (selected === null)
      runtime.orbitTime +=
        delta * (reducedMotion ? 0 : runtime.debug.orbitSpeed);
    introTime.current += Math.min(rawDelta, 0.5);
    runtime.intro =
      skipIntro || reducedMotion ? 1 : Math.min(1, introTime.current / 2.4);
    if (++frames.current === 3) {
      runtime.ready = true;
      onReady();
    }
  }, -3);
  useEffect(() => {
    const canvas = gl.domElement;
    const lost = (event: Event) => {
      event.preventDefault();
      onError();
    };
    canvas.addEventListener("webglcontextlost", lost);
    return () => canvas.removeEventListener("webglcontextlost", lost);
  }, [gl, onError]);
  return (
    <>
      <color attach="background" args={["#080a0d"]} />
      <CameraController
        runtime={runtime}
        selected={selected}
        stage={stage}
        mobile={quality.mobile}
        reducedMotion={reducedMotion}
      />
      <InteractionManager runtime={runtime} reducedMotion={reducedMotion} />
      <ParticleSystem runtime={runtime} quality={quality} />
      <NetworkSystem runtime={runtime} quality={quality} stage={stage} />
      <VectorField runtime={runtime} />
      <EnergyWaves runtime={runtime} reducedMotion={reducedMotion} />
      <EnergyCore
        runtime={runtime}
        quality={quality}
        selected={selected}
        onReset={onReset}
        onTopology={onTopology}
      />
      <ParticleSystem runtime={runtime} quality={quality} corona />
      {selected === null && (
        <Html
          center
          position={[0.45, -2.9, 0]}
          zIndexRange={[3, 1]}
          style={{ pointerEvents: "none" }}
        >
          <div className="core-label">
            <span />
            NEXUS CORE<small>THE ORIGIN OF CONNECTION</small>
          </div>
        </Html>
      )}
      <OrbitSystem
        runtime={runtime}
        selected={selected}
        onSelect={onSelect}
        mobile={quality.mobile}
      />
      <RenderPipeline runtime={runtime} quality={quality} />
      <PerformanceMonitor runtime={runtime} quality={quality} onSlow={onSlow} />
    </>
  );
}
