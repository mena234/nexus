import { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import { MathUtils } from "three";
import type { Runtime } from "../utils/runtime";
export function InteractionManager({
  runtime,
  reducedMotion,
}: {
  runtime: Runtime;
  reducedMotion: boolean;
}) {
  const canvas = useThree((s) => s.gl.domElement);
  useEffect(() => {
    let dragging = false,
      x = 0,
      y = 0;
    const down = (e: PointerEvent) => {
      if (e.button !== 0) return;
      dragging = true;
      x = e.clientX;
      y = e.clientY;
    };
    const move = (e: PointerEvent) => {
      const bounds = canvas.getBoundingClientRect();
      runtime.pointer.set(
        ((e.clientX - bounds.left) / bounds.width) * 2 - 1,
        -((e.clientY - bounds.top) / bounds.height) * 2 + 1,
      );
      if (dragging && !reducedMotion) {
        runtime.drag.x = MathUtils.clamp(
          runtime.drag.x - (e.clientX - x) * 0.003,
          -1.5,
          1.5,
        );
        runtime.drag.y = MathUtils.clamp(
          runtime.drag.y + (e.clientY - y) * 0.003,
          -1,
          1,
        );
        x = e.clientX;
        y = e.clientY;
      }
    };
    const up = () => {
      dragging = false;
    };
    const leave = () => {
      dragging = false;
      runtime.pointer.set(0, 0);
    };
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    canvas.addEventListener("pointerleave", leave);
    canvas.addEventListener("pointercancel", up);
    return () => {
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointerleave", leave);
      canvas.removeEventListener("pointercancel", up);
    };
  }, [canvas, runtime, reducedMotion]);
  return null;
}
