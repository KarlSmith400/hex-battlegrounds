/**
 * Hex Battlegrounds Public API
 *
 * This API provides methods for other modules to integrate with Hex Battlegrounds.
 * All methods are accessible via: game.modules.get('hex-battlegrounds').api
 */

import { NoiseGenerator } from './generators/noise-generator.js';
import { SceneBuilder } from './foundry/scene-builder.js';
import { TilePlacer } from './foundry/tile-placer.js';
import { WallGenerator } from './foundry/wall-generator.js';
import { validateGenerationConfig } from './utils/validation.js';

/* -------------------------------------------- */
/*  Public API                                   */
/* -------------------------------------------- */

export const HexBattlegroundsAPI = {

  /* ---------------------------------------- */
  /*  Generation Methods                       */
  /* ---------------------------------------- */

  /**
   * Generate a hex terrain scene
   * @param {Object} config - Generation configuration
   * @param {string} config.name - Scene name
   * @param {number} config.width - Map width in hexes
   * @param {number} config.height - Map height in hexes
   * @param {number} config.hexSize - Hex size in pixels
   * @param {number} config.hexDistance - Distance per hex in meters
   * @param {Object} config.terrain - Terrain type percentages
   * @param {number} config.seed - Optional seed for reproducibility
   * @returns {Promise<Scene>} The generated scene
   */
  generate: async function(config) {
    console.log('Hex Battlegrounds | API.generate() called', config);

    try {
      // Validate configuration
      const validation = validateGenerationConfig(config);
      if (!validation.valid) {
        const error = `Invalid configuration: ${validation.errors.join(', ')}`;
        ui.notifications.error(error);
        throw new Error(error);
      }

      // Show warnings if any
      if (validation.warnings.length > 0) {
        for (const warning of validation.warnings) {
          ui.notifications.warn(warning);
        }
      }

      ui.notifications.info('Generating terrain...');

      // Select generator based on algorithm
      const algorithm = config.algorithm || 'noise';
      let generator;

      switch (algorithm) {
        case 'noise':
          generator = new NoiseGenerator(config);
          break;
        default:
          throw new Error(`Unknown algorithm: ${algorithm}`);
      }

      // Generate terrain
      const results = await generator.generate();

      // Build scene
      const sceneBuilder = new SceneBuilder(results);
      const scene = await sceneBuilder.buildScene();

      // Store terrain data in scene
      await sceneBuilder.storeTerrainData(scene);

      // Place tiles
      const tilePlacer = new TilePlacer(results, scene);
      await tilePlacer.placeTiles();

      // Generate cliff walls if enabled and elevation map exists
      if (results.elevationMap && config.cliffWalls?.enabled !== false) {
        try {
          const wallGenerator = new WallGenerator(results.elevationMap, scene, config.cliffWalls || {});
          const walls = await wallGenerator.generateCliffWalls();

          if (walls.length > 0) {
            // Save wall IDs for cleanup
            await wallGenerator.saveWallIds();
            console.log(`Hex Battlegrounds | Generated ${walls.length} cliff walls`);
          }
        } catch (error) {
          console.error('Hex Battlegrounds | Wall generation failed:', error);
          // Don't fail the entire generation if walls fail
          ui.notifications.warn('Cliff wall generation failed. Scene created without walls.');
        }
      }

      ui.notifications.info(`Terrain generation complete! Scene '${scene.name}' created.`);

      // Activate the scene
      await scene.view();

      return scene;
    } catch (error) {
      console.error('Hex Battlegrounds | Generation failed:', error);
      ui.notifications.error(`Generation failed: ${error.message}`);
      throw error;
    }
  },

  /**
   * Generate terrain map data without creating a scene
   * @param {Object} config - Generation configuration
   * @returns {Promise<Object>} Terrain map data { terrainMap, elevationMap, metadata }
   */
  generateMapData: async function(config) {
    console.log('Hex Battlegrounds | API.generateMapData() called', config);

    try {
      // Validate configuration
      const validation = validateGenerationConfig(config);
      if (!validation.valid) {
        throw new Error(`Invalid configuration: ${validation.errors.join(', ')}`);
      }

      // Select generator
      const algorithm = config.algorithm || 'noise';
      let generator;

      switch (algorithm) {
        case 'noise':
          generator = new NoiseGenerator(config);
          break;
        default:
          throw new Error(`Unknown algorithm: ${algorithm}`);
      }

      // Generate and return data
      return await generator.generate();
    } catch (error) {
      console.error('Hex Battlegrounds | Map data generation failed:', error);
      throw error;
    }
  },

  /* ---------------------------------------- */
  /*  Preset Methods                           */
  /* ---------------------------------------- */

  /**
   * Add a terrain preset
   * @param {string} id - Unique preset ID
   * @param {Object} preset - Preset configuration
   */
  addPreset: function(id, preset) {
    console.log('Hex Battlegrounds | API.addPreset() called', id, preset);
    // TODO: Implement in Phase 3
    throw new Error('HexBattlegroundsAPI.addPreset() not yet implemented');
  },

  /**
   * Get preset by ID
   * @param {string} id - Preset ID
   * @returns {Object} Preset configuration
   */
  getPreset: function(id) {
    console.log('Hex Battlegrounds | API.getPreset() called', id);
    // TODO: Implement in Phase 3
    throw new Error('HexBattlegroundsAPI.getPreset() not yet implemented');
  },

  /**
   * List all presets
   * @returns {Array<Object>} Array of presets
   */
  listPresets: function() {
    console.log('Hex Battlegrounds | API.listPresets() called');
    // TODO: Implement in Phase 3
    throw new Error('HexBattlegroundsAPI.listPresets() not yet implemented');
  },

  /* ---------------------------------------- */
  /*  Terrain Data Methods                     */
  /* ---------------------------------------- */

  /**
   * Get terrain type at coordinates
   * @param {number} x - X coordinate in pixels
   * @param {number} y - Y coordinate in pixels
   * @param {Scene} scene - Scene to query (defaults to current scene)
   * @returns {string|null} Terrain type or null if not found
   */
  getTerrainAt: function(x, y, scene = canvas.scene) {
    if (!scene) return null;

    return SceneBuilder.getTerrainAtPosition(x, y, scene);
  },

  /**
   * Get elevation at coordinates
   * @param {number} x - X coordinate in pixels
   * @param {number} y - Y coordinate in pixels
   * @param {Scene} scene - Scene to query (defaults to current scene)
   * @returns {number|null} Elevation value or null if not found
   */
  getElevationAt: function(x, y, scene = canvas.scene) {
    if (!scene) return null;

    return SceneBuilder.getElevationAtPosition(x, y, scene);
  },

  /**
   * Check if scene has elevation data
   * @param {Scene} scene - Scene to check (defaults to current scene)
   * @returns {boolean} Has elevation data
   */
  hasElevationData: function(scene = canvas.scene) {
    if (!scene) return false;

    // Check if scene has hex-battlegrounds elevation flag
    const elevationData = scene.getFlag('hex-battlegrounds', 'elevation');
    return elevationData !== undefined && elevationData !== null;
  },

  /* ---------------------------------------- */
  /*  Movement & Gameplay Methods              */
  /* ---------------------------------------- */

  /**
   * Get movement cost for terrain type
   * @param {string} terrain - Terrain type
   * @returns {number} Movement cost modifier (in movement points)
   */
  getMovementCost: function(terrain) {
    const movementCosts = {
      'grass': 0,
      'forest': 1,
      'hills': 1,
      'water': 2,
      'dense-forest': 2,
      'mountains': 3,
      'deep-water': Infinity, // Impassable
      'canyon': 2,
      'tundra': 1,
      'desert': 1,
      'swamp': 3,
      'urban': 0,
      'cliff': Infinity // Impassable
    };

    return movementCosts[terrain] ?? 0;
  },

  /**
   * Calculate elevation penalty for sensors/vision
   * @param {number} observerElevation - Observer elevation
   * @param {number} targetElevation - Target elevation
   * @returns {number} Range penalty in hexes
   */
  calculateElevationPenalty: function(observerElevation, targetElevation) {
    const elevationDiff = Math.abs(observerElevation - targetElevation);

    // Every 10 units of elevation difference adds 1 hex of penalty
    const penalty = Math.floor(elevationDiff / 10);

    return penalty;
  },

  /* ---------------------------------------- */
  /*  Utility Methods                          */
  /* ---------------------------------------- */

  /**
   * Convert hex coordinates to pixel coordinates
   * @param {number} hexX - Hex column (q coordinate)
   * @param {number} hexY - Hex row (r coordinate)
   * @param {number} hexSize - Hex size in pixels
   * @param {string} hexType - Hex type: 'odd-r', 'even-r', 'flat', 'pointy'
   * @returns {Object} { x, y } pixel coordinates (center of hex)
   */
  hexToPixel: function(hexX, hexY, hexSize, hexType = 'odd-r') {
    // TODO: Implement using hex-math.js utility
    console.log('Hex Battlegrounds | API.hexToPixel() called', hexX, hexY, hexSize, hexType);
    throw new Error('HexBattlegroundsAPI.hexToPixel() not yet implemented');
  },

  /**
   * Convert pixel coordinates to hex coordinates
   * @param {number} pixelX - Pixel X coordinate
   * @param {number} pixelY - Pixel Y coordinate
   * @param {number} hexSize - Hex size in pixels
   * @param {string} hexType - Hex type: 'odd-r', 'even-r', 'flat', 'pointy'
   * @returns {Object} { hexX, hexY } hex coordinates
   */
  pixelToHex: function(pixelX, pixelY, hexSize, hexType = 'odd-r') {
    // TODO: Implement using hex-math.js utility
    console.log('Hex Battlegrounds | API.pixelToHex() called', pixelX, pixelY, hexSize, hexType);
    throw new Error('HexBattlegroundsAPI.pixelToHex() not yet implemented');
  },

  /**
   * Get module version
   * @returns {string} Module version
   */
  getVersion: function() {
    const module = game.modules.get('hex-battlegrounds');
    return module?.version ?? 'unknown';
  },

  /**
   * Check if Levels module is available and enabled
   * @returns {boolean} Levels module is available
   */
  hasLevelsModule: function() {
    return game.modules.get('levels')?.active ?? false;
  },

  /**
   * Check if Wall Height module is available and enabled
   * @returns {boolean} Wall Height module is available
   */
  hasWallHeightModule: function() {
    return game.modules.get('wall-height')?.active ?? false;
  }
};
