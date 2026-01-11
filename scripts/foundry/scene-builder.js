/**
 * Scene Builder
 *
 * Creates and configures Foundry VTT scenes from generated terrain data
 */

import { hexToPixel } from '../utils/hex-math.js';

/* -------------------------------------------- */
/*  Scene Builder Class                          */
/* -------------------------------------------- */

/**
 * Builds Foundry scenes from terrain generation results
 */
export class SceneBuilder {
  /**
   * Create a new scene builder
   * @param {Object} generationResults - Results from terrain generator
   */
  constructor(generationResults) {
    this.terrainMap = generationResults.terrainMap;
    this.elevationMap = generationResults.elevationMap;
    this.config = generationResults.config;
    this.metadata = generationResults.metadata;
  }

  /**
   * Build and create the Foundry scene
   * @returns {Promise<Scene>} Created scene
   */
  async buildScene() {
    console.log('Hex Battlegrounds | Building Foundry scene...');

    // Calculate scene dimensions
    const dimensions = this._calculateSceneDimensions();

    // Create scene data
    const sceneData = this._createSceneData(dimensions);

    // Create the scene
    const scene = await Scene.create(sceneData);

    if (!scene) {
      throw new Error('Failed to create scene');
    }

    console.log(`Hex Battlegrounds | Scene '${scene.name}' created successfully`);

    return scene;
  }

  /**
   * Calculate pixel dimensions for the scene
   * @returns {Object} { width, height, padding }
   * @private
   */
  _calculateSceneDimensions() {
    const { width, height, hexSize } = this.config;

    // Calculate scene dimensions based on hex grid
    // For flat-top hexagons (odd-r):
    // - First hex needs full width, then each additional column adds 3/4 width
    // - Width = hexWidth + ((cols - 1) * hexWidth * 0.75)
    // - Height = hexHeight * rows + (hexHeight / 2) for offset rows

    const hexWidth = hexSize * 2;
    const hexHeight = hexSize * Math.sqrt(3);

    // Calculate grid.size (the hex height, which is also the horizontal column spacing for HEXODDR)
    const gridSize = hexSize * Math.sqrt(3);

    // Calculate exact dimensions for the requested number of hexes
    // For flat-top HEXODDR hexagons, each column position takes up gridSize (173 pixels) horizontally
    // Add 1 extra hex position to accommodate the +1 column offset in tile placement
    // Width formula: (width + 1) × gridSize
    const sceneWidth = Math.ceil((width + 1) * gridSize);
    // Height: Full height for all rows, plus 0.5 hexHeight for bottom edge of offset rows
    const sceneHeight = Math.ceil((height * hexHeight) + (hexHeight * 0.5));

    return {
      width: sceneWidth,
      height: sceneHeight,
      padding: 0,  // No padding needed - scene size matches content exactly
      hexWidth,
      hexHeight
    };
  }

  /**
   * Create scene data object
   * @param {Object} dimensions - Scene dimensions
   * @returns {Object} Scene data for Foundry
   * @private
   */
  _createSceneData(dimensions) {
    const { name, hexSize, hexDistance } = this.config;

    const sceneData = {
      name: name,
      width: dimensions.width,
      height: dimensions.height,
      padding: dimensions.padding,  // Use calculated padding for viewport

      // Background
      background: {
        src: null
      },

      // Grid configuration
      grid: {
        type: CONST.GRID_TYPES.HEXODDR, // Odd-R offset hexagons
        size: hexSize * Math.sqrt(3), // Grid size = hex HEIGHT for flat-top hexagons
        distance: hexDistance, // Real-world distance
        units: 'm',
        color: '#000000',
        alpha: 0.2,
        style: CONST.GRID_TYPES.HEXODDR
      },

      // Initial view position
      initial: {
        x: dimensions.width / 2,
        y: dimensions.height / 2,
        scale: 1
      },

      // Tokens
      tokenVision: true,
      fogExploration: true,
      fogReset: new Date().getTime(),

      // Flags for our module
      flags: {
        'hex-battlegrounds': {
          generated: true,
          version: '1.0.0',
          seed: this.config.seed,
          config: this.config,
          metadata: this.metadata,
          terrainData: {
            width: this.config.width,
            height: this.config.height,
            hasElevation: this.elevationMap !== null
          },
          gridOffset: {
            x: dimensions.bufferX || 0,
            y: dimensions.bufferY || 0
          }
        }
      }
    };

    // Configure Levels module if available
    if (this.config.levels.enabled && game.modules.get('levels')?.active) {
      sceneData.flags.levels = this._configureLevelsModule();
    }

    return sceneData;
  }

  /**
   * Configure Levels module settings
   * @returns {Object} Levels configuration
   * @private
   */
  _configureLevelsModule() {
    if (!this.elevationMap) {
      return {};
    }

    const { elevation, levels } = this.config;

    // Find elevation range in the map
    let minElev = Infinity;
    let maxElev = -Infinity;

    for (let row = 0; row < this.config.height; row++) {
      for (let col = 0; col < this.config.width; col++) {
        const elev = this.elevationMap[row][col];
        if (elev < minElev) minElev = elev;
        if (elev > maxElev) maxElev = elev;
      }
    }

    // Create level definitions
    const sceneLevels = [];
    const layerHeight = levels.layerHeight;

    // Round to layer heights
    const minLayer = Math.floor(minElev / layerHeight) * layerHeight;
    const maxLayer = Math.ceil(maxElev / layerHeight) * layerHeight;

    for (let level = minLayer; level <= maxLayer; level += layerHeight) {
      sceneLevels.push({
        bottom: level,
        top: level + layerHeight,
        name: `Level ${level}`
      });
    }

    console.log(`Hex Battlegrounds | Configured ${sceneLevels.length} elevation levels`);

    return {
      sceneLevels: sceneLevels
    };
  }

  /**
   * Get hex center pixel coordinates
   * @param {number} col - Column
   * @param {number} row - Row
   * @param {Object} dimensions - Scene dimensions
   * @returns {Object} { x, y } pixel coordinates
   * @private
   */
  _getHexCenter(col, row, dimensions) {
    const { hexSize } = this.config;
    const { padding, hexWidth, hexHeight } = dimensions;

    // For odd-r offset coordinates
    const offset = (row % 2) === 1 ? hexWidth * 0.375 : 0;

    const x = padding + (col * hexWidth * 0.75) + (hexWidth / 2) + offset;
    const y = padding + (row * hexHeight) + (hexHeight / 2);

    return { x, y };
  }

  /**
   * Store terrain and elevation data in scene flags
   * This allows querying terrain at any position later
   * @param {Scene} scene - Scene to update
   * @returns {Promise<Scene>} Updated scene
   */
  async storeTerrainData(scene) {
    console.log('Hex Battlegrounds | Storing terrain data in scene...');

    // Store compact terrain data
    const terrainData = {
      map: this._compressTerrainMap(),
      elevation: this._compressElevationMap()
    };

    await scene.update({
      'flags.hex-battlegrounds.terrainData': terrainData
    });

    return scene;
  }

  /**
   * Compress terrain map to string format for storage
   * @returns {string} Compressed terrain map
   * @private
   */
  _compressTerrainMap() {
    const { width, height } = this.config;
    const rows = [];

    for (let row = 0; row < height; row++) {
      const rowData = [];
      for (let col = 0; col < width; col++) {
        rowData.push(this.terrainMap[row][col]);
      }
      rows.push(rowData.join(','));
    }

    return rows.join('|');
  }

  /**
   * Compress elevation map to array format for storage
   * @returns {Array<Array<number>>|null} Compressed elevation map
   * @private
   */
  _compressElevationMap() {
    if (!this.elevationMap) return null;

    // Store as-is (can be optimized later if needed)
    return this.elevationMap;
  }

  /**
   * Query terrain type at pixel coordinates
   * @param {number} x - X pixel coordinate
   * @param {number} y - Y pixel coordinate
   * @param {Scene} scene - Scene to query
   * @returns {string|null} Terrain type or null
   */
  static getTerrainAtPosition(x, y, scene) {
    const hexBGData = scene.getFlag('hex-battlegrounds', 'terrainData');
    if (!hexBGData || !hexBGData.map) return null;

    const config = scene.getFlag('hex-battlegrounds', 'config');
    if (!config) return null;

    // Convert pixel to hex coordinates
    // (Simplified - would need full hex-math integration)
    const hexSize = config.hexSize;
    const hexHeight = hexSize * Math.sqrt(3);
    const hexWidth = hexSize * 2;

    const row = Math.floor(y / hexHeight);
    const col = Math.floor(x / (hexWidth * 0.75));

    // Decompress and get terrain
    const rows = hexBGData.map.split('|');
    if (row < 0 || row >= rows.length) return null;

    const cols = rows[row].split(',');
    if (col < 0 || col >= cols.length) return null;

    return cols[col];
  }

  /**
   * Query elevation at pixel coordinates
   * @param {number} x - X pixel coordinate
   * @param {number} y - Y pixel coordinate
   * @param {Scene} scene - Scene to query
   * @returns {number|null} Elevation or null
   */
  static getElevationAtPosition(x, y, scene) {
    const hexBGData = scene.getFlag('hex-battlegrounds', 'terrainData');
    if (!hexBGData || !hexBGData.elevation) return null;

    const config = scene.getFlag('hex-battlegrounds', 'config');
    if (!config) return null;

    // Convert pixel to hex coordinates
    const hexSize = config.hexSize;
    const hexHeight = hexSize * Math.sqrt(3);
    const hexWidth = hexSize * 2;

    const row = Math.floor(y / hexHeight);
    const col = Math.floor(x / (hexWidth * 0.75));

    // Get elevation
    if (row < 0 || row >= hexBGData.elevation.length) return null;
    if (col < 0 || col >= hexBGData.elevation[row].length) return null;

    return hexBGData.elevation[row][col];
  }
}

/* -------------------------------------------- */
/*  Exports                                      */
/* -------------------------------------------- */

export default SceneBuilder;
