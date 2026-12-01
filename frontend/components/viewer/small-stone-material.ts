import { Color, GLSL3, ShaderMaterial, type Texture } from "three";
import type { GemFinish } from "./finishes";

const vertexShader = /* glsl */ `
  out vec3 vPosition;
  flat out vec3 vNormal;
  out vec3 vCamera;

  void main() {
    vPosition = position;
    vNormal = normal;
    vCamera = (inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

/**
 * A cheap stand-in for ray tracing on stones a few pixels wide. Instead of intersecting real facets,
 * the refracted ray bounces off invented ones: its direction snapped to a coarse grid. Neighbouring
 * pixels land on different facets, which is what makes pave glitter as the piece turns.
 */
const fragmentShader = /* glsl */ `
  in vec3 vPosition;
  flat in vec3 vNormal;
  in vec3 vCamera;
  out vec4 fragColor;
  #define gl_FragColor fragColor

  uniform mat4 modelMatrix;
  uniform sampler2D studio;
  uniform vec3 tint;
  uniform float ior;

  #include <common>

  vec3 light(vec3 direction) {
    vec3 d = normalize((modelMatrix * vec4(direction, 0.0)).xyz);
    vec2 uv = vec2(atan(d.z, d.x) * RECIPROCAL_PI2 + 0.5, asin(clamp(d.y, -1.0, 1.0)) * RECIPROCAL_PI + 0.5);
    vec3 c = min(textureLod(studio, uv, 0.0).rgb, vec3(10.0));
    return c * mix(0.5, 1.5, smoothstep(0.3, 4.0, luminance(c)));
  }

  vec3 inventedFacet(vec3 direction, float density) {
    return normalize(floor(direction * density + 0.5) + vec3(0.013, 0.027, 0.041));
  }

  void main() {
    vec3 incoming = normalize(vPosition - vCamera);
    vec3 direction = refract(incoming, vNormal, 1.0 / ior);
    direction = reflect(direction, inventedFacet(-direction, 3.0));
    direction = reflect(direction, inventedFacet(direction + vNormal * 0.6, 4.0));

    float surface = 0.1 + 0.9 * pow(1.0 - clamp(-dot(incoming, vNormal), 0.0, 1.0), 5.0);
    vec3 color = (light(direction) * 1.15 + 0.3) * tint;
    color = mix(color, light(reflect(incoming, vNormal)), surface * 0.6);

    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export function createSmallStoneMaterial(finish: GemFinish, studio: Texture) {
  return new ShaderMaterial({
    glslVersion: GLSL3,
    vertexShader,
    fragmentShader,
    uniforms: { studio: { value: studio }, tint: { value: new Color(finish.color) }, ior: { value: finish.ior } },
  });
}
