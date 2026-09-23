uniform vec3 uColor;
uniform float uIntensity;
varying vec3 vNormal;
varying vec3 vView;
void main() {
  // Backface shell: tangent rays light up, while the shell center remains transparent.
  float rim = pow(1. - abs(dot(normalize(vNormal), normalize(vView))), 3.5);
  gl_FragColor = vec4(uColor, rim * uIntensity);
  #include <colorspace_fragment>
}
