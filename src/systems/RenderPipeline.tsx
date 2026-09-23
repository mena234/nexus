import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import type { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import type { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import type { Runtime } from "../utils/runtime";
import type { QualitySettings } from "../config/quality";
import { Vector2 } from "three";

export function RenderPipeline({
  runtime,
  quality,
}: {
  runtime: Runtime;
  quality: QualitySettings;
}) {
  const { gl, scene, camera, size, get } = useThree();
  const pipeline = useRef<{
    composer: EffectComposer;
    bloom: UnrealBloomPass;
  } | null>(null);
  useEffect(() => {
    if (!quality.bloom) return;
    let canceled = false,
      dispose: (() => void) | undefined;
    // Bloom implementation is lazy loaded; low and mobile tiers never download these modules.
    Promise.all([
      import("three/addons/postprocessing/EffectComposer.js"),
      import("three/addons/postprocessing/RenderPass.js"),
      import("three/addons/postprocessing/UnrealBloomPass.js"),
      import("three/addons/postprocessing/OutputPass.js"),
    ])
      .then(
        ([
          { EffectComposer },
          { RenderPass },
          { UnrealBloomPass },
          { OutputPass },
        ]) => {
          if (canceled) return;
          const currentSize = get().size;
          const composer = new EffectComposer(gl),
            render = new RenderPass(scene, camera),
            bloom = new UnrealBloomPass(
              new Vector2(currentSize.width, currentSize.height),
              0.32,
              0.45,
              0.78,
            ),
            output = new OutputPass();
          composer.setPixelRatio(gl.getPixelRatio());
          composer.setSize(currentSize.width, currentSize.height);
          composer.addPass(render);
          composer.addPass(bloom);
          composer.addPass(output);
          pipeline.current = { composer, bloom };
          dispose = () => {
            pipeline.current = null;
            bloom.dispose();
            output.dispose();
            render.dispose();
            composer.dispose();
          };
        },
      )
      .catch(() => {
        /* Base renderer remains a fully functional fallback if an optional chunk fails. */
      });
    return () => {
      canceled = true;
      dispose?.();
    };
  }, [quality.bloom, camera, gl, scene, get]);
  useEffect(() => {
    pipeline.current?.composer.setPixelRatio(gl.getPixelRatio());
    pipeline.current?.composer.setSize(size.width, size.height);
  }, [size.width, size.height, quality.dpr, gl]);
  useFrame((_, delta) => {
    // Count the complete frame, including post-processing, rather than only the last pass.
    gl.info.autoReset = false;
    gl.info.reset();
    if (pipeline.current) {
      pipeline.current.bloom.strength =
        runtime.debug.bloom * (quality.tier === "HIGH" ? 1 : 0.55);
      pipeline.current.composer.render(delta);
    } else gl.render(scene, camera);
  }, 1);
  useEffect(
    () => () => {
      gl.info.autoReset = true;
    },
    [gl],
  );
  return null;
}
