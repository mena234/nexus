# NEXUS: developer guide

[Back to the project overview](README.md) · [Live demo](https://nexus-digital-universe.mina299222.chatgpt.site/)

These notes retain implementation details and earlier verification records. Deployment identifiers and hosted configuration refer to the original deployment; configure your own project, resources, and secrets when deploying a fork. Historical test results are not a claim that a fresh installation was tested during this documentation update.

### Interactive Digital Universe

A cinematic, interactive universe made entirely from procedural geometry and GLSL. Six fictional technology systems surround a turbulent energy core. Select a node to enter its world, follow the network, or expose the architecture underneath.

NEXUS is a portfolio project demonstrating practical Three.js and WebGL engineering. There are no external models, texture downloads, backend services, API keys, accounts, or runtime network dependencies.

## Run locally

Requires Node.js 22.13+ and npm.

```sh
npm install
npm run dev
```

Open the URL printed by Vite. For a production build:

```sh
npm run build
npm run preview
```

`build` runs strict TypeScript checking before producing static assets in `dist/`. Run the deterministic engineering checks with `npm test` (Node.js 22.18+ for built-in TypeScript stripping; Node.js 24 recommended).

## Explore

- **Click a system** in the universe, system dock, or Systems index to focus it.
- **Drag** the scene to shift your perspective within bounded limits.
- **Scroll** through three short narrative compositions. While focused, scroll adjusts zoom.
- **1–6** selects a system; **← / →** cycles systems.
- **Escape / Home** returns to the overview. Escape closes an open dialog first.
- **Shift + P** toggles actual renderer statistics in development and production.
- **Shift + click the core** reveals a sampled tangential vector field, network topology, and the core's underlying surface grid for eight seconds.
- **View Technology** opens the technical explanation and live renderer data.
- **Ctrl + Shift + D** opens scene controls in development only.
- **Quality** selects automatic, high, medium, or low rendering.

The first visit in a tab has a short particle-to-core reveal. Later loads in the same session skip it. The introduction can be skipped. Reduced-motion preferences skip it automatically, suppress energy rings and parallax, stop node orbits, and reduce remaining animation to 3.5% speed.

## Six procedural identities

| System                  | Visualization                                                                     |
| ----------------------- | --------------------------------------------------------------------------------- |
| Artificial Intelligence | Layered instanced neural lattice with animated connection signals                 |
| Quantum Computing       | Three intersecting energy-state orbits, electrons, and an expanded wave field     |
| Robotics                | 120 instanced mechanical segments, articulated in a vertex shader                 |
| Space                   | Banded procedural planet, ring plane, and orbiting moons                          |
| Networks                | Fibonacci-distributed spherical graph with instanced vertices                     |
| Cybersecurity           | Faceted shield with procedural hexagons, scanning lines, and Fresnel transparency |

Selecting a node freezes the overview orbit and smoothly reframes it. Its procedural structure expands; an additional system-specific particle field is loaded on demand. Resetting restores the central view.

## Architecture

React owns discrete application decisions: selected system, open panel, quality preference, story stage, accessibility settings. The Three.js render lifecycle owns continuously changing values.

`createRuntime()` creates an app-local mutable object containing elapsed simulation time, camera input, node coordinates, shader controls, and renderer metrics. Systems share this object through typed props. No animation state is pushed through React each frame.

Frame order is intentional:

1. **−3 — Universe clock:** clamp elapsed time, update intro and orbit clocks.
2. **−2 — Orbit system:** update authoritative world-space node positions.
3. **−1 — Camera controller:** track those positions with exponential damping.
4. **0 — Scene systems:** update uniforms and existing object transforms.
5. **1 — Render pipeline:** render the scene, then optional bloom/output passes.
6. **2 — Performance monitor:** sample the complete renderer frame.

React Three Fiber implements the scene's raycasting and pointer event propagation. Low-detail invisible hit spheres make the six small systems easy to select. A drag exceeding six pixels does not trigger a focus click. Native HTML buttons provide equivalent keyboard and touch access.

### Project structure

```text
src/
  components/
    NodeVisuals.tsx          Six procedural identities
    SceneErrorBoundary.tsx  Renderer isolation and fallback
  scenes/
    Universe.tsx            Scene composition and lifecycle
    FocusField.tsx          Lazy-loaded secondary visualization
  systems/
    EnergyCore.tsx          Animated shader sphere and atmosphere
    ParticleSystem.tsx      Background stars and core corona
    NetworkSystem.tsx       Instanced graph and traveling signals
    OrbitSystem.tsx         Six interactive systems and orbital guides
    EnergyWaves.tsx         Three pooled expanding radial rings
    VectorField.tsx         Hidden vector-field inspection
    CameraController.tsx   Choreographed focus and guided movement
    InteractionManager.tsx Bounded pointer/touch exploration
    RenderPipeline.tsx     Optional Three.js post-processing
    PerformanceMonitor.tsx Aggregated renderer metrics and regression
  shaders/
    core.*.glsl             Warped noise, displacement, plasma, Fresnel
    particle.*.glsl         Point-size attenuation, twinkle, waves
    hologram.*.glsl         Hexagonal cells and scanning transparency
    atmosphere.*.glsl       Tangent-ray glow
    wave.*.glsl             Reusable expanding wave phases
    network.*.glsl          Radial signal modulation
    noise.glsl             Shared bounded-octave value noise
  hooks/                    Responsive preferences and visibility
  config/                   System descriptions and quality budgets
  ui/                       Accessible HTML interface and dialogs
  utils/                    Seeded generation, spatial graph, runtime
tests/
  engineering.test.mjs     Determinism, topology, damping, mobile budgets
```

## Shader techniques

**Energy core.** Hermite-smoothed 3D value noise is combined into three bounded octaves. Domain warping bends a second sampling domain to create turbulent filaments. Ridged noise, fine surface detail, a normal/view Fresnel term, and low-amplitude vertex displacement produce the surface without a texture. A color uniform transitions toward the selected system. Mobile/low variants compile out an octave with `LOW_QUALITY`.

**Particles.** Static positions, point sizes, and seeds are uploaded once. Vertex shaders implement movement, perspective size attenuation, pointer influence, and a radial energy wave. The fragment shader renders a soft point kernel, avoiding sprite textures. Density is biased into a galactic band with a sparse surrounding field.

**Hologram.** A repeated, offset hexagonal domain creates the shield pattern. Scanning sine bands and view-dependent Fresnel transparency provide structure with one transparent material.

**Atmosphere.** A backface shell uses the normal/view angle to brighten silhouette rays. Additive blending and disabled depth writes keep the surrounding scene readable.

**Energy waves.** Three rings have fixed per-vertex phase offsets. The shader wraps those phases into expanding radial transforms and a finite opacity envelope. The same wave phase influences star positions.

**Signals.** Network connection fragments receive a traveling radial pulse. A small separate point buffer interpolates packets between sampled edge endpoints on the GPU.

GLSL files include comments describing the techniques. Colorspace and tone-mapping conversion use Three.js shader chunks where appropriate.

## Performance Engineering

### Draw calls and object count

35,000 stars are **one Points draw**, not 35,000 React components. The corona is a second Points draw. The overview network uses **one InstancedMesh for 1,200 vertices** and one LineSegments buffer for connections. Mechanical segments and neural/globe vertices are also instanced.

The baseline scene intentionally keeps the six principal identities legible. Decorative geometry has no event handlers and disables raycasting. Interaction uses coarse hit geometry; network/star geometry is never searched by the raycaster.

### CPU and allocations

Geometry uses seeded, memoized typed arrays. Connection generation uses a **uniform spatial hash**, searching only adjacent buckets and stopping after a bounded number of neighbors. It avoids an all-pairs distance scan.

Camera vectors and animation uniforms are reused. Most motion runs in shader code or updates group transforms. There are no per-frame React state updates, new vectors, new materials, particle object creation, or independent `requestAnimationFrame` loops.

Camera damping uses `1 - exp(-speed * delta)`, making movement consistent across refresh rates. Frame deltas are capped after pauses so returning from a background tab does not cause a camera jump.

### GPU and fill rate

DPR is capped, because doubling pixel ratio approximately quadruples fragment work. Mobile budgets differ from desktop budgets even when the quality label matches. The energy shader has a simpler compiled variant, secondary particles are reduced, and mobile never enables bloom.

There are no shadow maps, screen-space ambient occlusion, depth of field, refraction passes, large texture atlases, or multisample render targets. Point sprites remain small. Ordinary bounded geometry retains frustum culling; expanding shader waves explicitly opt out because their rendered extent exceeds their source vertices.

### Post-processing

High and medium desktop tiers dynamically load Three.js's EffectComposer, UnrealBloomPass, and OutputPass. Bloom applies above a luminance threshold, preserving the dark background. Medium scales down its intensity. Mobile and low tiers render directly.

The pipeline resets `renderer.info` once at the beginning of the frame and disables its per-pass auto-reset. The reported draw calls therefore include bloom's passes, not just its final fullscreen triangle. All render targets and pass resources are explicitly disposed on tier changes or unmount.

### Adaptive quality

| Desktop preset | Background stars | Network nodes | Corona points | DPR cap | Bloom   |
| -------------- | ---------------: | ------------: | ------------: | ------: | ------- |
| High           |           35,000 |         1,200 |         5,000 |    1.65 | Yes     |
| Medium         |           18,000 |           650 |         2,600 |    1.30 | Reduced |
| Low            |            6,500 |           260 |         1,200 |    1.00 | No      |

Mobile uses 45% of the star budget, 50% of network vertices, and 60% of corona points; DPR never exceeds 1.25 and core detail is capped at 48 segments.

The initial estimate uses screen width, available logical CPU cores, and device memory when exposed. These are hints, not a GPU benchmark. After an eight-second warmup, three consecutive slow one-second samples reduce the automatic tier. Thresholds are 43 FPS on desktop and 28 FPS on mobile. Deliberately slow background frames are excluded.

Automatic quality only steps downward during a visit to avoid oscillation. Selecting Auto again re-evaluates the initial estimate. Manual choices remain fixed and are stored locally when storage is available.

60 FPS on typical desktop hardware and 30–60 FPS on modern phones are **targets**, not universal guarantees. WebGL drivers, thermal limits, display resolution, and software rasterization affect results. Use the live monitor on the actual deployment/device to assess performance. The UI never substitutes fictional FPS or geometry counts.

### Lifecycle and cleanup

React Three Fiber disposes declaratively owned geometries and materials. Post-processing cleanup explicitly releases composer render targets and pass materials. Dynamic-import completion checks a cancellation flag before allocating resources. The browser handles device-local font caching.

Pointer, keyboard, wheel, media-query, context-loss, and visibility listeners are removed on cleanup. UI sampling intervals and transient timers are cleared. Render work stops in hidden tabs. A renderer error boundary and context-loss handler replace failed WebGL with a readable fallback while preserving the system information interface.

### Loading and bundle size

No model, texture, or HDR environment downloads. Fonts are local assets. The UI renders independently of the scene module. Focus fields and post-processing are secondary imports; low/mobile do not request bloom. Every production asset has a content hash for cacheable static delivery.

## Accessibility and responsive behavior

The overlay uses semantic navigation and buttons, visible keyboard focus, a skip link, meaningful labels, and native modal dialogs with focus containment and restoration. Reduced-motion changes are observed live. Canvas selection has a complete HTML alternative. Mobile offers six direct system controls without requiring precise raycasting or a mouse.

Canvas size and resolution follow React Three Fiber's responsive renderer. Quality recalculates its mobile configuration when crossing the layout breakpoint. The interface accommodates portrait and landscape layouts.

## Deploy to static hosting

`npm run build` produces a portable `dist/` directory. Upload **the contents** of that directory to a static host:

- Cloudflare Pages: build command `npm run build`, output `dist`.
- Netlify: build command `npm run build`, publish directory `dist`.
- Vercel: Vite framework preset, output directory `dist`.
- GitHub Pages or a plain web server: serve the contents of `dist/`.

Vite uses a relative base, so deployment under a subdirectory works. This is a single-route application: no server-side routing, persistent Node.js server, database, authentication, paid services, or environment secrets are required. Serve through HTTP(S); browser ES modules do not support opening the built HTML directly with `file://`.

Open Graph and X title/description metadata and a custom SVG favicon are included. Add an absolute canonical URL and a social preview image when you choose the final public portfolio domain.

## Validation

`npm run build` performs strict compilation and production bundling. `npm test` checks deterministic sampling, graph locality/uniqueness, camera damping across frame rates, coordinate reuse, and mobile quality invariants.

Browser verification covers real shader compilation, all six selection paths, camera reset, scroll stages, keyboard traversal, native dialogs, quality changes, performance/debug toggles, the topology easter egg, responsive layouts, reduced motion, and WebGL failure behavior. Renderer FPS results must be interpreted with the browser's actual GPU backend; a software-rendered test session is not a hardware benchmark.

## Engineering references

- [React Three Fiber: scaling performance](https://r3f.docs.pmnd.rs/advanced/scaling-performance)
- [React Three Fiber: performance pitfalls](https://r3f.docs.pmnd.rs/advanced/pitfalls)
- [Three.js: post-processing](https://threejs.org/manual/en/post-processing.html)
- [Three.js: EffectComposer resource ownership](https://threejs.org/docs/pages/EffectComposer.html)
