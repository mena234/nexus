# Validation record

Verified 6 September 2026 against the local Vite production build.

- Strict TypeScript build: passed.
- Six deterministic engineering tests: passed.
- All six procedural systems, reset, keyboard selection and traversal: passed.
- Story scroll and direct stage navigation: passed.
- Systems, About, and Technical Details dialogs, dismissal, and selection: passed.
- Raycast Shift-click vector-field/topology reveal: passed.
- Production performance overlay; development-only scene controls: passed.
- High/medium/low quality changes and DPR caps: passed.
- Resource reuse: after repeated focus and quality changes, the low-tier overview returned to 32 geometries and zero textures in the sampled production session. Draw-call counts include post-processing.
- Automatic quality: sustained slow frames in the software renderer triggered both downward tier changes.
- Responsive checks: 320, 375, 414, 768, 1280, and 1440 pixels; portrait and landscape. Laptop node labels fit above the bottom controls.
- Touch selection and live reduced-motion preference: passed. Mobile did not download the bloom/composer chunks.
- Simulated WebGL context loss: readable fallback, retry action, and the six HTML system controls remained usable.
- No uncaught JavaScript errors or GLSL compilation errors during the successful production checks.

The automated browser used ANGLE / Vulkan SwiftShader, a software GPU. In that environment, the sampled low-tier overview reached approximately 60 FPS and the emulated mobile focus view reached 60 FPS. High and medium desktop bloom were much slower under software rasterization. These measurements are **not physical laptop or phone benchmarks**. Confirm performance on representative hardware using Shift + P before making hardware-specific performance claims.

Screenshots and local browser harnesses are retained under the ignored qa-artifacts directory. The portable regression tests are under tests/ and run with npm test.
