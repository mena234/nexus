uniform vec3 uColor;
uniform float uTopology;
uniform float uOpacity;
varying float vSignal;
void main() { gl_FragColor = vec4(mix(uColor, vec3(.95, .87, .75), vSignal * .6), (.07 + vSignal * .28 + uTopology * .32) * uOpacity);
  #include <colorspace_fragment>
}
