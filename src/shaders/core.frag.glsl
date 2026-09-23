uniform float uTime;
uniform vec3 uColor;
uniform float uTopology;
uniform float uFocus;
varying vec3 vPosition;
varying vec3 vNormal;
varying vec3 vView;
// __NOISE__
void main() {
  vec3 p = normalize(vPosition);
  // Domain warping folds low-frequency noise into turbulent plasma filaments.
  float slow = uTime * .075;
  vec3 q = vec3(fbm(p * 3. + slow), fbm(p * 3. + 5.2 - slow), fbm(p * 3. + 9.1));
  float n = fbm(p * 8. + q * 3. + vec3(0., slow, -slow));
  float ridges = pow(1. - abs(2. * n - 1.), 9.);
  float fine = noise3(p * 75. + q * 5. + slow);
  float veins = pow(.5 + .5 * sin(n * 42. + q.x * 8.), 14.);
  float fresnel = pow(1. - max(dot(normalize(vNormal), normalize(vView)), 0.), 2.8);
  vec3 dark = uColor * vec3(.17, .085, .038);
  vec3 color = mix(dark, uColor * 1.28, ridges * .67 + fine * .09);
  color += mix(uColor, vec3(1., .87, .67), .6) * veins * .32;
  color *= .6 + .4 * smoothstep(-.9, .8, p.x + p.z * .5);
  color += uColor * fresnel * 1.35;
  float grid = pow(abs(sin(p.y * 65.) * sin(atan(p.z, p.x) * 24.)), .25);
  color = mix(color, uColor * (1. - grid) * 2., uTopology * .85);
  gl_FragColor = vec4(color * mix(1., .025, uFocus), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}


