attribute float aSize;
attribute float aSeed;
uniform float uTime;
uniform float uDpr;
uniform float uReveal;
uniform float uSpeed;
uniform vec2 uPointer;
uniform float uTopology;
varying float vBrightness;
varying float vSeed;
void main() {
  vec3 p = position;
  float t = uTime * uSpeed;
  float radius = length(p.xy);
  // Radial wave travels through the field entirely on GPU, with no buffer uploads.
  float wave = exp(-pow((mod(uTime * 1.3, 24.) - radius) * 1.1, 2.));
  p += vec3(sin(t * .06 + aSeed * 50.), cos(t * .07 + aSeed * 30.), sin(t * .04 + aSeed)) * .12;
  p.xy += normalize(p.xy + .001) * wave * .11;
  p.xy += uPointer * .035 * (1. - smoothstep(0., 20., radius));
  p.z += uTopology * sin(radius * 2. + t) * .35;
  vec4 mv = modelViewMatrix * vec4(p, 1.);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = clamp(aSize * uDpr * (30. / max(4., -mv.z)), .65, 5.);
  vBrightness = (.6 + .4 * sin(aSeed * 110. + t * (.25 + aSeed * .25))) * (.4 + .6 * exp(-length(p) * .012));
  vBrightness *= uReveal; vBrightness += wave * .35 * uReveal; vSeed = aSeed;
}
