import { Vector3 } from "three";
// Seeded sampling keeps geometry stable across quality changes and reproducible in tests.
export function seededRandom(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function fibonacciSphere(count: number, radius: number): Float32Array {
  const positions = new Float32Array(count * 3),
    goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / Math.max(1, count - 1)) * 2,
      r = Math.sqrt(1 - y * y),
      a = goldenAngle * i;
    positions.set(
      [Math.cos(a) * r * radius, y * radius, Math.sin(a) * r * radius],
      i * 3,
    );
  }
  return positions;
}
// Bounded local neighbor search: uniform spatial hashing avoids an O(n²) distance scan.
export function connectNearby(
  positions: Float32Array,
  cellSize: number,
  maxNeighbors = 3,
): Float32Array {
  const grid = new Map<string, number[]>(),
    lines: number[] = [];
  for (let i = 0; i < positions.length / 3; i++) {
    const x = positions[i * 3],
      y = positions[i * 3 + 1],
      z = positions[i * 3 + 2];
    const gx = Math.floor(x / cellSize),
      gy = Math.floor(y / cellSize),
      gz = Math.floor(z / cellSize);
    let connected = 0;
    outer: for (let dx = -1; dx <= 1; dx++)
      for (let dy = -1; dy <= 1; dy++)
        for (let dz = -1; dz <= 1; dz++) {
          for (const other of grid.get(`${gx + dx},${gy + dy},${gz + dz}`) ??
            []) {
            const ox = positions[other * 3],
              oy = positions[other * 3 + 1],
              oz = positions[other * 3 + 2];
            const dist = (x - ox) ** 2 + (y - oy) ** 2 + (z - oz) ** 2;
            if (dist < cellSize * cellSize && dist > 0.015) {
              lines.push(x, y, z, ox, oy, oz);
              if (++connected >= maxNeighbors) break outer;
            }
          }
        }
    const key = `${gx},${gy},${gz}`,
      bucket = grid.get(key) ?? [];
    bucket.push(i);
    grid.set(key, bucket);
  }
  return new Float32Array(lines);
}
export function orbitPosition(
  angle: number,
  radius: number,
  time: number,
  out: Vector3,
): Vector3 {
  const a = angle + time * 0.013;
  return out.set(
    Math.cos(a) * radius,
    Math.sin(a) * radius * 0.64,
    Math.sin(a * 2) * 1.1,
  );
}
export const dampFactor = (speed: number, delta: number) =>
  1 - Math.exp(-speed * Math.min(delta, 0.05));
