// Trilinear value noise, smoothed with a cubic Hermite curve. Three octaves keep ALU bounded.
float hash31(vec3 p) { p = fract(p * .1031); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
float noise3(vec3 p) {
  vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(mix(hash31(i), hash31(i + vec3(1,0,0)), f.x), mix(hash31(i + vec3(0,1,0)), hash31(i + vec3(1,1,0)), f.x), f.y), mix(mix(hash31(i + vec3(0,0,1)), hash31(i + vec3(1,0,1)), f.x), mix(hash31(i + vec3(0,1,1)), hash31(i + vec3(1,1,1)), f.x), f.y), f.z);
}
float fbm(vec3 p) { float n = noise3(p) * .57; p = p * 2.03 + 7.1; n += noise3(p) * .28;
  #ifndef LOW_QUALITY
  n += noise3(p * 2.01 + 13.7) * .15;
  #endif
  return n;
}
