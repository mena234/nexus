varying float vBrightness;
varying float vSeed;
uniform vec3 uColor;
void main() {
  float d = length(gl_PointCoord - .5) * 2.;
  if (d > 1.) discard;
  float glow = pow(1. - d, 2.);
  vec3 tint = mix(vec3(.52, .65, .8), uColor, smoothstep(.25, .95, vSeed));
  gl_FragColor = vec4(tint, glow * vBrightness * .85);
  #include <colorspace_fragment>
}
