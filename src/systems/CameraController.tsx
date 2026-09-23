import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Vector3, MathUtils } from "three";
import type { Runtime } from "../utils/runtime";
import { dampFactor } from "../utils/procedural";
export function CameraController({
  runtime,
  selected,
  stage,
  mobile,
  reducedMotion,
}: {
  runtime: Runtime;
  selected: number | null;
  stage: number;
  mobile: boolean;
  reducedMotion: boolean;
}) {
  const target = useMemo(() => new Vector3(), []),
    position = useMemo(() => new Vector3(), []),
    look = useRef(new Vector3(mobile ? 0 : -3.6, mobile ? 1 : 0, 0));
  useFrame(({ camera }, delta) => {
    const motion = reducedMotion ? 0 : runtime.debug.cameraMotion;
    const p = runtime.pointer,
      explore = runtime.drag;
    if (selected !== null) {
      const node = runtime.nodePositions[selected];
      target.copy(node);
      target.x -= mobile ? 0 : 1.75;
      target.y += mobile ? 1.2 : 0;
      position
        .copy(target)
        .add(
          offset.set(
            0.2 + explore.x * 0.4,
            0.15 + explore.y * 0.3,
            (mobile ? 12 : 8.5) + runtime.zoom,
          ),
        );
    } else {
      target.set(mobile ? 0 : -3.6, mobile ? 1.4 : -0.9, 0);
      target.x += stage === 1 ? 1 : stage === 2 ? 0.5 : 0;
      const zoom = stage === 1 ? 2 : stage === 2 ? -1 : 0;
      const distance = (mobile ? 29 : 26) + zoom + runtime.zoom;
      position
        .copy(target)
        .add(
          offset.set(
            explore.x * 2.4 + p.x * 0.38 * motion,
            explore.y * 1.8 + p.y * 0.25 * motion,
            distance,
          ),
        );
      // A brief close-to-wide reveal. On repeat visits and reduced motion intro starts at 1.
      if (runtime.intro < 1) {
        const eased = 1 - Math.pow(1 - runtime.intro, 3);
        position.z = MathUtils.lerp(5.5, distance, eased);
        position.x += (1 - eased) * 2;
      }
    }
    position.x += p.x * 0.15 * motion;
    position.y += p.y * 0.1 * motion;
    const factor = dampFactor(
      reducedMotion ? 18 : selected === null ? 2.7 : 2.35,
      delta,
    );
    if (runtime.intro < 1) {
      camera.position.copy(position);
      look.current.copy(target);
    } else {
      camera.position.lerp(position, factor);
      look.current.lerp(target, factor);
    }
    camera.lookAt(look.current);
    runtime.focusBlend = MathUtils.lerp(
      runtime.focusBlend,
      selected === null ? 0 : 1,
      factor,
    );
  }, -1);
  const offset = useMemo(() => new Vector3(), []);
  return null;
}
