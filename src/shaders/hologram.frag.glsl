uniform float uTime;
uniform vec3 uColor;
uniform float uOpacity;
varying vec3 vNormal;
varying vec3 vView;
varying vec3 vPosition;
void main() {
  float fresnel = pow(1. - abs(dot(normalize(vNormal), normalize(vView))), 2.);
  float scan = pow(.5 + .5 * sin(vPosition.y * 80. - uTime * 1.8), 12.);
  // Offset hexagonal tiling: shared edges remain crisp without texture sampling.
  vec2 uv = vPosition.xy * 7.; vec2 s = vec2(1.732, 1.);
  vec2 a = mod(uv, s) - s * .5, b = mod(uv - s * .5, s) - s * .5;
  vec2 cell = dot(a,a) < dot(b,b) ? a : b;
  float edge = max(abs(cell.x) * .866 + abs(cell.y) * .5, abs(cell.y));
  float hex = smoothstep(.43, .48, edge);
  gl_FragColor = vec4(uColor * (1. + scan * .4), (fresnel * .58 + scan * .1 + hex * .17) * uOpacity);
  #include <colorspace_fragment>
}
