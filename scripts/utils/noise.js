/**
 * Noise Generation Utilities
 *
 * Implements Simplex and Perlin noise for procedural terrain generation.
 * Based on Ken Perlin's improved noise algorithm.
 */

import { SeededRandom } from './random.js';

/* -------------------------------------------- */
/*  Simplex Noise Implementation                 */
/* -------------------------------------------- */

/**
 * Simplex Noise Generator
 * Generates coherent noise values for procedural generation
 */
export class SimplexNoise {
  /**
   * Create a new Simplex noise generator
   * @param {number} seed - Seed value for reproducibility
   */
  constructor(seed = 0) {
    this.rng = new SeededRandom(seed);
    this._buildPermutationTable();
  }

  /**
   * Build permutation table for noise generation
   * @private
   */
  _buildPermutationTable() {
    // Create array of 0-255
    const p = Array.from({ length: 256 }, (_, i) => i);

    // Shuffle using seeded RNG
    for (let i = 255; i > 0; i--) {
      const j = this.rng.randomInt(0, i);
      [p[i], p[j]] = [p[j], p[i]];
    }

    // Duplicate for overflow handling
    this.perm = new Uint8Array(512);
    this.permMod12 = new Uint8Array(512);

    for (let i = 0; i < 512; i++) {
      this.perm[i] = p[i & 255];
      this.permMod12[i] = this.perm[i] % 12;
    }
  }

  /**
   * Generate 2D simplex noise
   * @param {number} x - X coordinate
   * @param {number} y - Y coordinate
   * @returns {number} Noise value between -1 and 1
   */
  noise2D(x, y) {
    const F2 = 0.5 * (Math.sqrt(3.0) - 1.0);
    const G2 = (3.0 - Math.sqrt(3.0)) / 6.0;

    // Skew input space
    const s = (x + y) * F2;
    const i = Math.floor(x + s);
    const j = Math.floor(y + s);

    const t = (i + j) * G2;
    const X0 = i - t;
    const Y0 = j - t;
    const x0 = x - X0;
    const y0 = y - Y0;

    // Determine which simplex we're in
    let i1, j1;
    if (x0 > y0) {
      i1 = 1;
      j1 = 0;
    } else {
      i1 = 0;
      j1 = 1;
    }

    // Offsets for corners
    const x1 = x0 - i1 + G2;
    const y1 = y0 - j1 + G2;
    const x2 = x0 - 1.0 + 2.0 * G2;
    const y2 = y0 - 1.0 + 2.0 * G2;

    // Work out hashed gradient indices
    const ii = i & 255;
    const jj = j & 255;
    const gi0 = this.permMod12[ii + this.perm[jj]];
    const gi1 = this.permMod12[ii + i1 + this.perm[jj + j1]];
    const gi2 = this.permMod12[ii + 1 + this.perm[jj + 1]];

    // Calculate contribution from three corners
    let n0, n1, n2;

    let t0 = 0.5 - x0 * x0 - y0 * y0;
    if (t0 < 0) {
      n0 = 0.0;
    } else {
      t0 *= t0;
      n0 = t0 * t0 * this._dot2(this._grad3[gi0], x0, y0);
    }

    let t1 = 0.5 - x1 * x1 - y1 * y1;
    if (t1 < 0) {
      n1 = 0.0;
    } else {
      t1 *= t1;
      n1 = t1 * t1 * this._dot2(this._grad3[gi1], x1, y1);
    }

    let t2 = 0.5 - x2 * x2 - y2 * y2;
    if (t2 < 0) {
      n2 = 0.0;
    } else {
      t2 *= t2;
      n2 = t2 * t2 * this._dot2(this._grad3[gi2], x2, y2);
    }

    // Scale to [-1, 1]
    return 70.0 * (n0 + n1 + n2);
  }

  /**
   * Dot product for 2D vectors
   * @private
   */
  _dot2(g, x, y) {
    return g[0] * x + g[1] * y;
  }

  /**
   * Gradient vectors for simplex noise
   * @private
   */
  _grad3 = [
    [1, 1, 0], [-1, 1, 0], [1, -1, 0], [-1, -1, 0],
    [1, 0, 1], [-1, 0, 1], [1, 0, -1], [-1, 0, -1],
    [0, 1, 1], [0, -1, 1], [0, 1, -1], [0, -1, -1]
  ];
}

/* -------------------------------------------- */
/*  Octave Noise (Fractal Brownian Motion)       */
/* -------------------------------------------- */

/**
 * Generate multi-octave noise (fractal Brownian motion)
 * @param {SimplexNoise} noise - Noise generator
 * @param {number} x - X coordinate
 * @param {number} y - Y coordinate
 * @param {Object} options - Generation options
 * @param {number} options.octaves - Number of octaves (default: 4)
 * @param {number} options.persistence - Amplitude reduction per octave (default: 0.5)
 * @param {number} options.lacunarity - Frequency increase per octave (default: 2.0)
 * @param {number} options.scale - Overall scale (default: 1.0)
 * @returns {number} Noise value between -1 and 1
 */
export function octaveNoise2D(noise, x, y, options = {}) {
  const {
    octaves = 4,
    persistence = 0.5,
    lacunarity = 2.0,
    scale = 1.0
  } = options;

  let total = 0;
  let frequency = scale;
  let amplitude = 1;
  let maxValue = 0; // Used for normalizing result

  for (let i = 0; i < octaves; i++) {
    total += noise.noise2D(x * frequency, y * frequency) * amplitude;

    maxValue += amplitude;
    amplitude *= persistence;
    frequency *= lacunarity;
  }

  return total / maxValue;
}

/* -------------------------------------------- */
/*  Noise Map Generation                         */
/* -------------------------------------------- */

/**
 * Generate a 2D noise map
 * @param {number} width - Map width
 * @param {number} height - Map height
 * @param {number} seed - Random seed
 * @param {Object} options - Generation options
 * @param {number} options.scale - Noise scale (default: 0.1)
 * @param {number} options.octaves - Number of octaves (default: 4)
 * @param {number} options.persistence - Persistence (default: 0.5)
 * @param {number} options.lacunarity - Lacunarity (default: 2.0)
 * @param {number} options.offsetX - X offset (default: 0)
 * @param {number} options.offsetY - Y offset (default: 0)
 * @returns {Array<Array<number>>} 2D array of noise values [-1, 1]
 */
export function generateNoiseMap(width, height, seed, options = {}) {
  const {
    scale = 0.1,
    octaves = 4,
    persistence = 0.5,
    lacunarity = 2.0,
    offsetX = 0,
    offsetY = 0
  } = options;

  const noise = new SimplexNoise(seed);
  const map = Array.from({ length: height }, () => Array(width).fill(0));

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const value = octaveNoise2D(
        noise,
        (x + offsetX) * scale,
        (y + offsetY) * scale,
        { octaves, persistence, lacunarity, scale: 1.0 }
      );
      map[y][x] = value;
    }
  }

  return map;
}

/**
 * Normalize noise map to [0, 1] range
 * @param {Array<Array<number>>} map - Noise map
 * @returns {Array<Array<number>>} Normalized map [0, 1]
 */
export function normalizeNoiseMap(map) {
  const height = map.length;
  const width = map[0].length;

  // Find min and max values
  let min = Infinity;
  let max = -Infinity;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const value = map[y][x];
      if (value < min) min = value;
      if (value > max) max = value;
    }
  }

  // Normalize to [0, 1]
  const normalized = Array.from({ length: height }, () => Array(width).fill(0));
  const range = max - min;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      normalized[y][x] = range === 0 ? 0.5 : (map[y][x] - min) / range;
    }
  }

  return normalized;
}

/**
 * Generate multiple noise maps with different parameters
 * Useful for combining elevation, moisture, temperature, etc.
 * @param {number} width - Map width
 * @param {number} height - Map height
 * @param {number} seed - Base random seed
 * @param {Array<Object>} layers - Array of layer configurations
 * @returns {Array<Array<Array<number>>>} Array of noise maps
 */
export function generateMultiLayerNoise(width, height, seed, layers) {
  const maps = [];

  for (let i = 0; i < layers.length; i++) {
    const layerSeed = seed + i * 1000; // Offset seed for each layer
    const map = generateNoiseMap(width, height, layerSeed, layers[i]);
    maps.push(normalizeNoiseMap(map));
  }

  return maps;
}

/**
 * Apply smoothing to a noise map
 * Uses box blur for simplicity
 * @param {Array<Array<number>>} map - Input noise map
 * @param {number} radius - Smoothing radius (default: 1)
 * @returns {Array<Array<number>>} Smoothed map
 */
export function smoothNoiseMap(map, radius = 1) {
  const height = map.length;
  const width = map[0].length;
  const smoothed = Array.from({ length: height }, () => Array(width).fill(0));

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let sum = 0;
      let count = 0;

      // Average values in radius
      for (let dy = -radius; dy <= radius; dy++) {
        for (let dx = -radius; dx <= radius; dx++) {
          const ny = y + dy;
          const nx = x + dx;

          if (ny >= 0 && ny < height && nx >= 0 && nx < width) {
            sum += map[ny][nx];
            count++;
          }
        }
      }

      smoothed[y][x] = sum / count;
    }
  }

  return smoothed;
}

/* -------------------------------------------- */
/*  Utility Functions                            */
/* -------------------------------------------- */

/**
 * Remap a value from one range to another
 * @param {number} value - Input value
 * @param {number} inMin - Input minimum
 * @param {number} inMax - Input maximum
 * @param {number} outMin - Output minimum
 * @param {number} outMax - Output maximum
 * @returns {number} Remapped value
 */
export function remap(value, inMin, inMax, outMin, outMax) {
  const normalized = (value - inMin) / (inMax - inMin);
  return outMin + normalized * (outMax - outMin);
}

/**
 * Apply power curve to noise map for more interesting distribution
 * @param {Array<Array<number>>} map - Input map [0, 1]
 * @param {number} power - Power value (>1 = more valleys, <1 = more peaks)
 * @returns {Array<Array<number>>} Modified map
 */
export function applyPowerCurve(map, power) {
  const height = map.length;
  const width = map[0].length;
  const result = Array.from({ length: height }, () => Array(width).fill(0));

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      result[y][x] = Math.pow(map[y][x], power);
    }
  }

  return result;
}

/**
 * Create an island-like falloff map
 * Values decrease toward edges, useful for island generation
 * @param {number} width - Map width
 * @param {number} height - Map height
 * @param {number} falloffStrength - Falloff strength (default: 3.0)
 * @returns {Array<Array<number>>} Falloff map [0, 1]
 */
export function createFalloffMap(width, height, falloffStrength = 3.0) {
  const map = Array.from({ length: height }, () => Array(width).fill(0));

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      // Normalize coordinates to [-1, 1]
      const nx = (x / width) * 2 - 1;
      const ny = (y / height) * 2 - 1;

      // Distance from center
      const distance = Math.max(Math.abs(nx), Math.abs(ny));

      // Apply falloff curve
      const falloff = Math.pow(distance, falloffStrength);
      map[y][x] = Math.max(0, Math.min(1, falloff));
    }
  }

  return map;
}

/* -------------------------------------------- */
/*  Exports                                      */
/* -------------------------------------------- */

export default SimplexNoise;
