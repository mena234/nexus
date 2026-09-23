uniform float uTime;
varying vec3 vNormal;
varying vec3 vView;
varying vec3 vPosition;
void main() {
  vPosition = position;
  vec3 p = position;
  p.x += sin(p.y * 12. + uTime * .6) * .006;
  vec4 mv = modelViewMatrix * vec4(p, 1.);
  vNormal = normalize(normalMatrix * normal); vView = -mv.xyz;
  gl_Position = projectionMatrix * mv;
}
