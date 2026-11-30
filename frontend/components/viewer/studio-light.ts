import {
  ClampToEdgeWrapping,
  DataTexture,
  DataUtils,
  EquirectangularReflectionMapping,
  HalfFloatType,
  LinearFilter,
  LinearSRGBColorSpace,
  RepeatWrapping,
  RGBAFormat,
} from "three";

type RGB = readonly [r: number, g: number, b: number];

/** A light or flag on the studio dome. Angles and sizes are in degrees. */
interface Panel {
  azimuth: number;
  elevation: number;
  width: number;
  height: number;
  color: RGB;
  /** Softness of the edge. */
  feather: number;
}

const WARM: RGB = [1, 0.95, 0.88];
const scaled = ([r, g, b]: RGB, k: number): RGB => [r * k, g * k, b * k];

/** Black cards: polished metal only reads as metal when it has something dark to reflect. */
const FLAGS: Panel[] = [
  { azimuth: 12, elevation: 5, width: 16, height: 120, color: [0.05, 0.015, 0.025], feather: 9 },
  { azimuth: -118, elevation: 0, width: 34, height: 150, color: [0.06, 0.02, 0.03], feather: 14 },
  { azimuth: 128, elevation: -5, width: 22, height: 150, color: [0.05, 0.02, 0.03], feather: 10 },
  { azimuth: 0, elevation: -38, width: 360, height: 14, color: [0.1, 0.03, 0.05], feather: 10 },
];

const SOFTBOXES: Panel[] = [
  { azimuth: -55, elevation: 32, width: 58, height: 56, color: scaled(WARM, 4.2), feather: 7 },
  { azimuth: 66, elevation: 14, width: 20, height: 88, color: scaled(WARM, 5.5), feather: 4 },
  { azimuth: 176, elevation: 28, width: 70, height: 30, color: scaled(WARM, 3.6), feather: 8 },
  { azimuth: 0, elevation: 84, width: 360, height: 30, color: scaled(WARM, 3.2), feather: 12 },
];

/** Pin lights are too small to light the metal, but every facet that catches one flashes. */
const PINS: Panel[] = [
  [-20, 48], [34, 62], [95, 50], [150, 58], [-95, 60], [-150, 46], [10, 28], [-75, 8], [118, 20], [-168, 70],
].map(([azimuth = 0, elevation = 0]) => ({
  azimuth, elevation, width: 5, height: 5, color: [24, 23, 21], feather: 1.5,
}));

const smooth = (t: number) => {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
};

function coverage(panel: Panel, azimuth: number, elevation: number): number {
  const across = Math.abs(((azimuth - panel.azimuth + 540) % 360) - 180);
  const along = Math.abs(elevation - panel.elevation);
  const edge = (distance: number, size: number) => smooth((size / 2 - distance) / panel.feather + 0.5);
  return edge(across, panel.width) * edge(along, panel.height);
}

/**
 * Paints a jeweller's light tent as a high dynamic range environment map: a bright warm surround,
 * large softboxes for broad highlights, dark flags for contrast and pin lights for sparkle.
 */
export function createStudioLight(width = 512, height = 256): DataTexture {
  const data = new Uint16Array(width * height * 4);

  for (let y = 0; y < height; y++) {
    const elevation = ((y + 0.5) / height) * 180 - 90;
    const rise = smooth((elevation + 60) / 130);
    const tent: RGB = [0.3 + rise * 0.75, 0.22 + rise * 0.76, 0.2 + rise * 0.72];

    for (let x = 0; x < width; x++) {
      const azimuth = ((x + 0.5) / width) * 360 - 180;
      let [r, g, b] = tent;
      for (const panel of [...FLAGS, ...SOFTBOXES, ...PINS]) {
        const k = coverage(panel, azimuth, elevation);
        r += (panel.color[0] - r) * k;
        g += (panel.color[1] - g) * k;
        b += (panel.color[2] - b) * k;
      }
      const i = (y * width + x) * 4;
      data[i] = DataUtils.toHalfFloat(r);
      data[i + 1] = DataUtils.toHalfFloat(g);
      data[i + 2] = DataUtils.toHalfFloat(b);
      data[i + 3] = DataUtils.toHalfFloat(1);
    }
  }

  const texture = new DataTexture(data, width, height, RGBAFormat, HalfFloatType);
  texture.mapping = EquirectangularReflectionMapping;
  texture.colorSpace = LinearSRGBColorSpace;
  texture.minFilter = texture.magFilter = LinearFilter;
  texture.wrapS = RepeatWrapping;
  texture.wrapT = ClampToEdgeWrapping;
  texture.needsUpdate = true;
  return texture;
}
