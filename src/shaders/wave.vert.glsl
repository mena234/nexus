uniform float uTime;
attribute float aPhase;
varying float vAlpha;
void main() {
  float phase = fract(uTime * .055 + aPhase);
  vec3 p = position * (2.4 + phase * 13.);
  vAlpha = sin(phase * 3.14159) * pow(1. - phase, 2.) * .35;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
}
