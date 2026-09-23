import test from "node:test";
import assert from "node:assert/strict";
import { Vector3 } from "three";
import {
  seededRandom,
  fibonacciSphere,
  connectNearby,
  orbitPosition,
  dampFactor,
} from "../src/utils/procedural.ts";
import { PRESETS, qualitySettings } from "../src/config/quality.ts";

test("Seeded geometry is repeatable and samples are bounded", () => {
  const a = seededRandom(927),
    b = seededRandom(927),
    c = seededRandom(71);
  let differs = false;
  for (let i = 0; i < 1000; i++) {
    const x = a();
    assert.equal(x, b());
    assert.ok(x >= 0 && x < 1);
    differs ||= x !== c();
  }
  assert.ok(differs);
});
test("Fibonacci distribution puts every point on the requested sphere", () => {
  const p = fibonacciSphere(1200, 6);
  for (let i = 0; i < p.length; i += 3)
    assert.ok(Math.abs(Math.hypot(p[i], p[i + 1], p[i + 2]) - 6) < 1e-5);
});
test("Spatial graph edges are local, unique, bounded, and connect actual vertices", () => {
  const points = fibonacciSphere(1200, 6),
    lines = connectNearby(points, 1.2, 3),
    known = new Set();
  for (let i = 0; i < points.length; i += 3)
    known.add(Array.from(points.slice(i, i + 3)).join(","));
  const edges = new Set();
  for (let i = 0; i < lines.length; i += 6) {
    const a = Array.from(lines.slice(i, i + 3)),
      b = Array.from(lines.slice(i + 3, i + 6)),
      edge = [a.join(","), b.join(",")].sort().join("|");
    assert.ok(known.has(a.join(",")) && known.has(b.join(",")));
    assert.ok(Math.hypot(...a.map((v, j) => v - b[j])) < 1.20001);
    assert.ok(!edges.has(edge));
    edges.add(edge);
  }
  assert.ok(lines.length / 6 <= 1200 * 3 && lines.length > 0);
});
test("Frame-rate-independent damping agrees at 30 and 60 Hz", () => {
  const step = (fps) => {
    let x = 0;
    for (let i = 0; i < fps; i++) x += (1 - x) * dampFactor(3, 1 / fps);
    return x;
  };
  assert.ok(Math.abs(step(30) - step(60)) < 1e-10);
  assert.ok(dampFactor(3, 10) < 0.15, "Background-tab deltas are clamped");
});
test("Orbit sampling is deterministic and reuses the destination vector", () => {
  const out = new Vector3();
  assert.equal(orbitPosition(1, 6, 10, out), out);
  assert.ok(Math.abs(Math.hypot(out.x, out.y / 0.64) - 6) < 1e-8);
});
test("Mobile presets enforce lower geometry, particles, resolution, and no post effects", () => {
  for (const tier of ["LOW", "MEDIUM", "HIGH"]) {
    const desktop = qualitySettings(tier, false),
      mobile = qualitySettings(tier, true);
    assert.ok(mobile.particles < desktop.particles);
    assert.ok(mobile.networkNodes < desktop.networkNodes);
    assert.ok(mobile.dpr <= 1.25);
    assert.ok(mobile.sphereSegments <= 48);
    assert.equal(mobile.bloom, false);
  }
  assert.equal(PRESETS.HIGH.particles, 35000);
  assert.equal(PRESETS.HIGH.networkNodes, 1200);
  assert.ok(PRESETS.LOW.dpr <= 1);
  assert.ok(PRESETS.LOW.particles < PRESETS.MEDIUM.particles);
});
