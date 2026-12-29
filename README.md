# NEXUS

An interactive 3D digital universe built with procedural geometry and shaders. Six fictional technology systems orbit an energy core; select one to explore its visual structure and surrounding particle field.

**[Open the live demo](https://nexus-digital-universe.mina299222.chatgpt.site/)** · [Developer guide](DEVELOPMENT.md)

## What you can explore

- Six worlds: Artificial Intelligence, Quantum Computing, Robotics, Space, Networks, and Cybersecurity.
- Animated energy, particles, network signals, and smooth camera transitions.
- Keyboard and touch controls, reduced-motion support, and readable fallback content.
- Adaptive quality settings and a live rendering-performance panel.

## Try the demo

1. Select a system in the scene or use the numbered system controls.
2. Drag to explore, scroll to move through the compositions, and use **Escape** or **Home** to return.
3. Open **View Technology** or press **Shift + P** to inspect the implementation and rendering statistics.

## Technology

React, TypeScript, Vite, Three.js, React Three Fiber, Drei, WebGL, and GLSL.

## Run locally

Use Node.js 24 and npm. No account, API key, database, or external 3D asset service is required.

```sh
git clone https://github.com/mena234/nexus.git
cd nexus
npm ci
npm run dev
```

Open the address printed by Vite. `npm run build` creates a static `dist/` directory; `npm run preview` serves the production build locally. The build can also be served from a subdirectory.

## Checks

```sh
npm test
npm run build
```

## Scope and limitations

The six systems are visual themes, not operational AI, quantum, or security services. The animated scene requires WebGL; performance depends on the device and browser. Use the quality controls and performance panel to assess your hardware.

## More detail

The [developer guide](DEVELOPMENT.md) explains shaders, scene architecture, performance budgets, keyboard controls, and static deployment. [Validation notes](VALIDATION.md) record prior checks.
