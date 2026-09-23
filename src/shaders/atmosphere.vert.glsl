varying vec3 vNormal;
varying vec3 vView;
void main() { vec4 mv = modelViewMatrix * vec4(position, 1.); vNormal = normalize(normalMatrix * normal); vView = -mv.xyz; gl_Position = projectionMatrix * mv; }
