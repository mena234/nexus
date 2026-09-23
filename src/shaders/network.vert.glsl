uniform float uTime;
uniform float uTopology;
varying float vSignal;
void main() {
  vec4 world = modelMatrix * vec4(position, 1.);
  float phase = length(position) * .85 - uTime * 1.4;
  vSignal = pow(.5 + .5 * sin(phase), 18.);
  gl_Position = projectionMatrix * viewMatrix * world;
}
