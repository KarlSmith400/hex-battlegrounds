/**
 * Base Generator Abstract Class
 *
 * Defines the interface and common functionality for all terrain generators
 */

import { validateGenerationConfig } from '../utils/validation.js';
import { generateRandomSeed } from '../utils/random.js';

/* -------------------------------------------- */
/*  Base Generator Class                         */
/* -------------------------------------------- */

/**
 * Abstract base class for terrain generators
 */
export class BaseGenerator {
  /**
   * Create a new generator
   * @param {Object} config - Generation configuration
   */
  constructor(config) {
    // Validate configuration
    const validation = validateGenerationConfig(config);
    if (!validation.valid) {
      throw new Error(`Invalid configuration: ${validation.errors.join(', ')}`);
    }

    this.config = this._prepareConfig(config);
    this.terrainMap = null;
    this.elevationMap = null;
    this.metadata = {};
  }

  /**
   * Prepare and normalize configuration
   * @param {Object} config - Raw configuration
   * @returns {Object} Prepared configuration
   * @private
   */
  _prepareConfig(config) {
    // Set defaults
    const prepared = {
      name: config.name || 'Unnamed Terrain',
      width: config.width,
      height: config.height,
      hexSize: config.hexSize || 100,
      hexDistance: config.hexDistance || 30,
      hexType: config.hexType || 'odd-r',
      seed: config.seed ?? generateRandomSeed(),
      algorithm: config.algorithm || 'noise',
      terrain: config.terrain || {
        grass: 0.50,
        forest: 0.20,
        hills: 0.15,
        water: 0.10,
        urban: 0.05
      },
      elevation: {
        enabled: config.elevation?.enabled ?? true,
        min: config.elevation?.min ?? -10,
        max: config.elevation?.max ?? 30,
        smoothing: config.elevation?.smoothing ?? 3,
        quantize: config.elevation?.quantize ?? 5,
        useNoise: config.elevation?.useNoise ?? true
      },
      noise: {
        scale: config.noise?.scale ?? 0.1,
        octaves: config.noise?.octaves ?? 4,
        persistence: config.noise?.persistence ?? 0.5,
        lacunarity: config.noise?.lacunarity ?? 2.0
      },
      features: config.features || {},
      levels: {
        enabled: config.levels?.enabled ?? true,
        autoDetect: config.levels?.autoDetect ?? true,
        layerHeight: config.levels?.layerHeight ?? 10,
        generateWalls: config.levels?.generateWalls ?? true,
        wallThreshold: config.levels?.wallThreshold ?? 10
      },
      visual: {
        smoothTransitions: config.visual?.smoothTransitions ?? true,
        animatedWater: config.visual?.animatedWater ?? false,
        ambientLighting: config.visual?.ambientLighting ?? false,
        fogOfWar: config.visual?.fogOfWar ?? false
      }
    };

    return prepared;
  }

  /**
   * Generate terrain and elevation maps
   * Must be implemented by subclasses
   * @returns {Promise<Object>} { terrainMap, elevationMap, metadata }
   */
  async generate() {
    throw new Error('generate() must be implemented by subclass');
  }

  /**
   * Get terrain type at specific hex coordinate
   * @param {number} col - Column
   * @param {number} row - Row
   * @returns {string|null} Terrain type or null if out of bounds
   */
  getTerrainAt(col, row) {
    if (!this.terrainMap) return null;
    if (row < 0 || row >= this.config.height) return null;
    if (col < 0 || col >= this.config.width) return null;

    return this.terrainMap[row][col];
  }

  /**
   * Get elevation at specific hex coordinate
   * @param {number} col - Column
   * @param {number} row - Row
   * @returns {number|null} Elevation value or null if out of bounds
   */
  getElevationAt(col, row) {
    if (!this.elevationMap) return null;
    if (row < 0 || row >= this.config.height) return null;
    if (col < 0 || col >= this.config.width) return null;

    return this.elevationMap[row][col];
  }

  /**
   * Set terrain type at specific hex coordinate
   * @param {number} col - Column
   * @param {number} row - Row
   * @param {string} terrain - Terrain type
   */
  setTerrainAt(col, row, terrain) {
    if (!this.terrainMap) {
      this.terrainMap = Array.from(
        { length: this.config.height },
        () => Array(this.config.width).fill('grass')
      );
    }

    if (row >= 0 && row < this.config.height && col >= 0 && col < this.config.width) {
      this.terrainMap[row][col] = terrain;
    }
  }

  /**
   * Set elevation at specific hex coordinate
   * @param {number} col - Column
   * @param {number} row - Row
   * @param {number} elevation - Elevation value
   */
  setElevationAt(col, row, elevation) {
    if (!this.elevationMap) {
      this.elevationMap = Array.from(
        { length: this.config.height },
        () => Array(this.config.width).fill(0)
      );
    }

    if (row >= 0 && row < this.config.height && col >= 0 && col < this.config.width) {
      this.elevationMap[row][col] = elevation;
    }
  }

  /**
   * Get generation results
   * @returns {Object} { terrainMap, elevationMap, config, metadata }
   */
  getResults() {
    return {
      terrainMap: this.terrainMap,
      elevationMap: this.elevationMap,
      config: this.config,
      metadata: this.metadata
    };
  }

  /**
   * Apply smoothing to terrain map
   * Removes isolated hexes by replacing them with majority neighbor type
   * @param {number} passes - Number of smoothing passes (default: 1)
   */
  smoothTerrain(passes = 1) {
    if (!this.terrainMap) return;

    for (let pass = 0; pass < passes; pass++) {
      const smoothed = Array.from(
        { length: this.config.height },
        (_, row) => Array.from({ length: this.config.width }, (_, col) => {
          return this._getMajorityNeighborTerrain(col, row);
        })
      );

      this.terrainMap = smoothed;
    }
  }

  /**
   * Get most common terrain type among neighbors
   * @param {number} col - Column
   * @param {number} row - Row
   * @returns {string} Most common terrain type
   * @private
   */
  _getMajorityNeighborTerrain(col, row) {
    const current = this.getTerrainAt(col, row);
    const neighbors = this._getNeighborCoords(col, row);

    // Count terrain types
    const counts = { [current]: 1 }; // Include current hex

    for (const [nCol, nRow] of neighbors) {
      const terrain = this.getTerrainAt(nCol, nRow);
      if (terrain) {
        counts[terrain] = (counts[terrain] || 0) + 1;
      }
    }

    // Find most common
    let maxCount = 0;
    let majorityTerrain = current;

    for (const [terrain, count] of Object.entries(counts)) {
      if (count > maxCount) {
        maxCount = count;
        majorityTerrain = terrain;
      }
    }

    return majorityTerrain;
  }

  /**
   * Get neighboring hex coordinates
   * @param {number} col - Column
   * @param {number} row - Row
   * @returns {Array<Array<number>>} Array of [col, row] pairs
   * @private
   */
  _getNeighborCoords(col, row) {
    // odd-r offset (odd rows shift right). Matches WallGenerator._getHexNeighbors.
    const isOddRow = row % 2 === 1;
    const neighbors = [];

    // [dCol, dRow] pairs: NW, NE, W, E, SW, SE
    const offsets = isOddRow
      ? [[0, -1], [1, -1], [-1, 0], [1, 0], [0, 1], [1, 1]]
      : [[-1, -1], [0, -1], [-1, 0], [1, 0], [-1, 1], [0, 1]];

    for (const [dCol, dRow] of offsets) {
      const nCol = col + dCol;
      const nRow = row + dRow;

      if (nRow >= 0 && nRow < this.config.height &&
          nCol >= 0 && nCol < this.config.width) {
        neighbors.push([nCol, nRow]);
      }
    }

    return neighbors;
  }

  /**
   * Calculate statistics about generated terrain
   * @returns {Object} Statistics object
   */
  calculateStatistics() {
    if (!this.terrainMap) return null;

    const stats = {
      totalHexes: this.config.width * this.config.height,
      terrainCounts: {},
      terrainPercentages: {},
      elevationStats: null
    };

    // Count terrain types
    for (let row = 0; row < this.config.height; row++) {
      for (let col = 0; col < this.config.width; col++) {
        const terrain = this.terrainMap[row][col];
        stats.terrainCounts[terrain] = (stats.terrainCounts[terrain] || 0) + 1;
      }
    }

    // Calculate percentages
    for (const [terrain, count] of Object.entries(stats.terrainCounts)) {
      stats.terrainPercentages[terrain] = count / stats.totalHexes;
    }

    // Elevation statistics
    if (this.elevationMap) {
      let min = Infinity;
      let max = -Infinity;
      let sum = 0;

      for (let row = 0; row < this.config.height; row++) {
        for (let col = 0; col < this.config.width; col++) {
          const elev = this.elevationMap[row][col];
          if (elev < min) min = elev;
          if (elev > max) max = elev;
          sum += elev;
        }
      }

      stats.elevationStats = {
        min,
        max,
        average: sum / stats.totalHexes
      };
    }

    return stats;
  }

  /**
   * Log generation information (debug)
   */
  logInfo() {
    console.log('Hex Battlegrounds | Generator Info:', {
      type: this.constructor.name,
      config: this.config,
      statistics: this.calculateStatistics()
    });
  }
}

/* -------------------------------------------- */
/*  Exports                                      */
/* -------------------------------------------- */

export default BaseGenerator;
