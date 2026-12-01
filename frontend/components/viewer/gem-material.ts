import { Color, GLSL3, ShaderMaterial, type Texture, type Vector4 } from "three";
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
 * Traces light through a convex faceted stone.
 *
 * Each ray refracts in at the surface, then bounces between facet planes. At every facet Fresnel
 * decides how much light escapes to the studio and how much reflects back inside. The colour comes
 * from Beer-Lambert absorption over the distance travelled, so long paths look deeper than short ones.
 * Red, green and blue leave each facet at slightly different angles, which produces the spectral
 * fire. They share one path inside the stone: tracing three would triple the cost for little gain.
 */
const fragmentShader = /* glsl */ `
  in vec3 vPosition;
  flat in vec3 vNormal;
  in vec3 vCamera;
  out vec4 fragColor;
  #define gl_FragColor fragColor

  uniform mat4 modelMatrix;
  uniform sampler2D studio;
  uniform vec4 planes[PLANES];
  uniform vec3 absorption;
  uniform float ior;
  uniform float dispersion;
  uniform float size;

  #include <common>

  vec3 light(vec3 direction) {
    vec3 d = normalize((modelMatrix * vec4(direction, 0.0)).xyz);
    vec2 uv = vec2(atan(d.z, d.x) * RECIPROCAL_PI2 + 0.5, asin(clamp(d.y, -1.0, 1.0)) * RECIPROCAL_PI + 0.5);
    vec3 c = min(textureLod(studio, uv, 0.0).rgb, vec3(16.0));
    // The bright tent that flatters polished metal would wash a stone out. Gems get more contrast:
    // the surround falls back and the softboxes and pin lights carry the sparkle.
    return c * mix(0.34, 1.7, smoothstep(0.35, 4.5, luminance(c)));
  }

  float fresnel(float cosine, float index) {
    float r0 = pow((index - 1.0) / (index + 1.0), 2.0);
    return r0 + (1.0 - r0) * pow(1.0 - clamp(cosine, 0.0, 1.0), 5.0);
  }

  /** The light arriving along one exit ray, split by colour. */
  vec3 escapingLight(vec3 direction, vec3 facet, vec3 escaped, float index) {
    vec3 result = light(escaped);
    #ifdef DISPERSION
      vec3 red = refract(direction, -facet, index - dispersion);
      vec3 blue = refract(direction, -facet, index + dispersion);
      if (dot(red, red) > 0.0) result.r = light(red).r;
      if (dot(blue, blue) > 0.0) result.b = light(blue).b;
    #endif
    return result;
  }

  vec3 trace(vec3 origin, vec3 incoming, float index) {
    vec3 direction = refract(incoming, vNormal, 1.0 / index);
    vec3 result = vec3(0.0);
    float energy = 1.0;
    float travelled = 0.0;

    for (int bounce = 0; bounce < BOUNCES; bounce++) {
      float nearest = 1e5;
      vec3 facet = -direction;
      for (int i = 0; i < PLANES; i++) {
        float facing = dot(planes[i].xyz, direction);
        if (facing > 1e-4) {
          float t = (planes[i].w - dot(planes[i].xyz, origin)) / facing;
          if (t < nearest) {
            nearest = t;
            facet = planes[i].xyz;
          }
        }
      }
      nearest = max(nearest, 0.0);
      origin += direction * nearest;
      travelled += nearest;

      vec3 escaped = refract(direction, -facet, index);
      vec3 transmitted = exp(-absorption * travelled / size);
      if (dot(escaped, escaped) > 0.0) {
        float reflected = fresnel(dot(escaped, facet), index);
        result += energy * (1.0 - reflected) * transmitted * escapingLight(direction, facet, escaped, index);
        energy *= reflected;
        if (energy < 0.04) return result;
      }
      direction = reflect(direction, facet);
    }
    // Light still trapped after the last bounce is approximated instead of being lost.
    return result + energy * 0.8 * exp(-absorption * travelled / size) * light(direction);
  }

  void main() {
    vec3 incoming = normalize(vPosition - vCamera);
    vec3 color = trace(vPosition, incoming, ior);

    // A lower index for the outer surface keeps softbox glare from veiling the colour inside.
    float surface = fresnel(-dot(incoming, vNormal), min(ior, 1.75));
    color = color * (1.0 - surface) + light(reflect(incoming, vNormal)) * surface * 0.45;

    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

interface GemMaterialOptions {
  finish: GemFinish;
  planes: Vector4[];
  studio: Texture;
  /** Radius of the stone, so absorption does not depend on model scale. */
  size: number;
  lite: boolean;
}

export function createGemMaterial({ finish, planes, studio, size, lite }: GemMaterialOptions) {
  const color = new Color(finish.color);
  // Beer-Lambert coefficients that yield the finish colour after crossing one radius.
  const absorption = color.toArray().map((channel) => -Math.log(Math.max(channel, 0.004)) * finish.depth);

  return new ShaderMaterial({
    glslVersion: GLSL3,
    vertexShader,
    fragmentShader,
    defines: { PLANES: planes.length, BOUNCES: lite ? 5 : 7, ...(lite ? {} : { DISPERSION: "" }) },
    uniforms: {
      studio: { value: studio },
      planes: { value: planes },
      absorption: { value: absorption },
      ior: { value: finish.ior },
      dispersion: { value: finish.dispersion },
      size: { value: size },
    },
  });
}
