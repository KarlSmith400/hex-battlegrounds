/**
 * Noise-Based Terrain Generator
 *
 * Generates natural-looking terrain using Simplex/Perlin noise
 */

import { BaseGenerator } from './base-generator.js';
import {
  generateNoiseMap,
  normalizeNoiseMap,
  smoothNoiseMap,
  generateMultiLayerNoise,
  remap
} from '../utils/noise.js';

/* -------------------------------------------- */
/*  Noise Generator Class                        */
/* -------------------------------------------- */

/**
 * Noise-based terrain generator
 * Uses multi-octave noise for natural terrain distribution
 */
export class NoiseGenerator extends BaseGenerator {
  /**
   * Create a new noise generator
   * @param {Object} config - Generation configuration
   */
  constructor(config) {
    super(config);
  }

  /**
   * Generate terrain and elevation maps
   * @returns {Promise<Object>} { terrainMap, elevationMap, metadata }
   */
  async generate() {
    console.log('Hex Battlegrounds | Noise Generator | Starting generation...');

    const startTime = performance.now();

    // Generate noise maps
    const noiseMaps = this._generateNoiseMaps();

    // Generate terrain from noise
    this._generateTerrainFromNoise(noiseMaps.terrain);

    // Generate elevation from noise
    if (this.config.elevation.enabled) {
      this._generateElevationFromNoise(noiseMaps.elevation);
    }

    // Apply smoothing
    if (this.config.visual.smoothTransitions) {
      this.smoothTerrain(1);
    }

    // Calculate statistics
    const stats = this.calculateStatistics();

    const endTime = performance.now();
    const generationTime = (endTime - startTime) / 1000;

    this.metadata = {
      generator: 'noise',
      seed: this.config.seed,
      generationTime,
      statistics: stats
    };

    console.log(`Hex Battlegrounds | Generation complete in ${generationTime.toFixed(2)}s`);

    return this.getResults();
  }

  /**
   * Generate noise maps for terrain and elevation
   * @returns {Object} { terrain, elevation, moisture }
   * @private
   */
  _generateNoiseMaps() {
    const { width, height, seed, noise } = this.config;

    console.log('Hex Battlegrounds | Generating noise maps...');

    // Generate terrain noise
    const terrainNoise = generateNoiseMap(width, height, seed, {
      scale: noise.scale,
      octaves: noise.octaves,
      persistence: noise.persistence,
      lacunarity: noise.lacunarity
    });

    // Generate elevation noise (different scale for variety)
    const elevationNoise = generateNoiseMap(width, height, seed + 1000, {
      scale: noise.scale * 0.8,
      octaves: noise.octaves,
      persistence: noise.persistence * 1.2,
      lacunarity: noise.lacunarity
    });

    // Generate moisture noise (for future biome system)
    const moistureNoise = generateNoiseMap(width, height, seed + 2000, {
      scale: noise.scale * 1.5,
      octaves: noise.octaves - 1,
      persistence: noise.persistence,
      lacunarity: noise.lacunarity
    });

    return {
      terrain: normalizeNoiseMap(terrainNoise),
      elevation: normalizeNoiseMap(elevationNoise),
      moisture: normalizeNoiseMap(moistureNoise)
    };
  }

  /**
   * Generate terrain map from noise values
   * @param {Array<Array<number>>} noiseMap - Normalized noise map [0, 1]
   * @private
   */
  _generateTerrainFromNoise(noiseMap) {
    const { width, height, terrain } = this.config;

    console.log('Hex Battlegrounds | Mapping noise to terrain types...');

    // Create cumulative thresholds from terrain percentages
    const thresholds = this._createTerrainThresholds(terrain);

    // Initialize terrain map
    this.terrainMap = Array.from(
      { length: height },
      () => Array(width).fill('grass')
    );

    // Map noise values to terrain types
    for (let row = 0; row < height; row++) {
      for (let col = 0; col < width; col++) {
        const noiseValue = noiseMap[row][col];
        const terrainType = this._selectTerrainFromThresholds(noiseValue, thresholds);
        this.terrainMap[row][col] = terrainType;
      }
    }
  }

  /**
   * Create cumulative thresholds for terrain selection
   * @param {Object} terrainPercentages - Terrain type percentages
   * @returns {Array<Object>} Sorted thresholds array
   * @private
   */
  _createTerrainThresholds(terrainPercentages) {
    const sorted = Object.entries(terrainPercentages)
      .sort((a, b) => a[1] - b[1]); // Sort by percentage

    const thresholds = [];
    let cumulative = 0;

    for (const [terrainType, percentage] of sorted) {
      cumulative += percentage;
      thresholds.push({
        type: terrainType,
        threshold: cumulative
      });
    }

    return thresholds;
  }

  /**
   * Select terrain type based on noise value and thresholds
   * @param {number} noiseValue - Noise value [0, 1]
   * @param {Array<Object>} thresholds - Terrain thresholds
   * @returns {string} Selected terrain type
   * @private
   */
  _selectTerrainFromThresholds(noiseValue, thresholds) {
    for (const threshold of thresholds) {
      if (noiseValue <= threshold.threshold) {
        return threshold.type;
      }
    }

    // Fallback to last terrain type
    return thresholds[thresholds.length - 1].type;
  }

  /**
   * Generate elevation map from noise values
   * @param {Array<Array<number>>} noiseMap - Normalized noise map [0, 1]
   * @private
   */
  _generateElevationFromNoise(noiseMap) {
    const { width, height, elevation } = this.config;

    console.log('Hex Battlegrounds | Generating elevation map...');

    // Initialize elevation map
    this.elevationMap = Array.from(
      { length: height },
      () => Array(width).fill(0)
    );

    // Map noise to elevation range
    for (let row = 0; row < height; row++) {
      for (let col = 0; col < width; col++) {
        const noiseValue = noiseMap[row][col];

        // Remap to elevation range
        let elev = remap(noiseValue, 0, 1, elevation.min, elevation.max);

        // Quantize if enabled
        if (elevation.quantize > 0) {
          elev = Math.round(elev / elevation.quantize) * elevation.quantize;
        }

        this.elevationMap[row][col] = elev;
      }
    }

    // Apply smoothing
    if (elevation.smoothing > 0) {
      for (let i = 0; i < elevation.smoothing; i++) {
        this.elevationMap = smoothNoiseMap(this.elevationMap, 1);
      }

      // Re-quantize after smoothing
      if (elevation.quantize > 0) {
        for (let row = 0; row < height; row++) {
          for (let col = 0; col < width; col++) {
            let elev = this.elevationMap[row][col];
            elev = Math.round(elev / elevation.quantize) * elevation.quantize;
            this.elevationMap[row][col] = elev;
          }
        }
      }
    }

    // Adjust elevation based on terrain type
    this._adjustElevationForTerrain();
  }

  /**
   * Adjust elevation values based on terrain type
   * Water should be lower, hills higher, etc.
   * @private
   */
  _adjustElevationForTerrain() {
    const { width, height } = this.config;

    const elevationAdjustments = {
      'water': -5,
      'water-deep': -10,
      'hills': 5,
      'mountains': 15,
      'grass': 0,
      'forest': 0,
      'forest-dense': 0,
      'urban': 0,
      'desert': 0,
      'tundra': 0,
      'swamp': -3
    };

    for (let row = 0; row < height; row++) {
      for (let col = 0; col < width; col++) {
        const terrain = this.terrainMap[row][col];
        const adjustment = elevationAdjustments[terrain] || 0;

        if (adjustment !== 0) {
          this.elevationMap[row][col] += adjustment;
        }
      }
    }
  }

  /**
   * Apply advanced terrain features
   * (To be implemented in Phase 3)
   * @private
   */
  _applyTerrainFeatures() {
    // TODO: Implement rivers, lakes, forest clusters, etc.
    // This will be added in Phase 3
  }
}

/* -------------------------------------------- */
/*  Exports                                      */
/* -------------------------------------------- */

export default NoiseGenerator;
