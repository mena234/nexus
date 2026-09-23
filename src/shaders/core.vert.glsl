uniform float uTime;
uniform float uDistortion;
uniform vec2 uPointer;
varying vec3 vPosition;
varying vec3 vNormal;
varying vec3 vView;
// __NOISE__
void main() {
  vPosition = position;
  float displacement = fbm(position * 2.6 + vec3(uTime * .11)) - .5;
  vec3 displaced = position + normal * displacement * .12 * uDistortion;
  displaced.xy += uPointer * .017 * sin(position.z * 2. + uTime * .5);
  vec4 view = modelViewMatrix * vec4(displaced, 1.);
  vNormal = normalize(normalMatrix * normal); vView = -view.xyz;
  gl_Position = projectionMatrix * view;
}
