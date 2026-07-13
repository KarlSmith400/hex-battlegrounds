/**
 * Tile Placer
 *
 * Places terrain tiles in Foundry scenes to visualize generated terrain
 */

import { getTerrainColor, getTerrainDefaultElevation } from '../terrain/terrain-types.js';
import { WallGenerator } from './wall-generator.js';

/* -------------------------------------------- */
/*  Tile Placer Class                            */
/* -------------------------------------------- */

/**
 * Places tiles in Foundry scenes
 */
export class TilePlacer {
  /**
   * Create a new tile placer
   * @param {Object} generationResults - Results from terrain generator
   * @param {Scene} scene - Foundry scene to place tiles in
   */
  constructor(generationResults, scene) {
    this.terrainMap = generationResults.terrainMap;
    this.elevationMap = generationResults.elevationMap;
    this.config = generationResults.config;
    this.scene = scene;

    // Cache for reusing hex images (reduces memory usage)
    // Key: "terrain-elevation" -> Value: dataURL
    this.imageCache = new Map();
    // Separate cache for elevation-label overlays, keyed by rounded elevation.
    this.overlayCache = new Map();
  }

  /**
   * Place all terrain tiles in the scene
   * @returns {Promise<Array>} Array of created tiles
   */
  async placeTiles() {
    console.log('Hex Battlegrounds | Placing terrain tiles...');

    const startTime = performance.now();
    const tileDataArray = [];

    // Calculate dimensions
    const dimensions = this._calculateDimensions();

    // Create tile data for each hex
    for (let row = 0; row < this.config.height; row++) {
      for (let col = 0; col < this.config.width; col++) {
        const tileData = this._createTileDataForHex(col, row, dimensions);
        if (tileData) {
          tileDataArray.push(tileData);
        }
      }
    }

    console.log(`Hex Battlegrounds | Creating ${tileDataArray.length} base tiles...`);

    // Create all base tiles at once (more efficient than one-by-one)
    // Use { render: false } to prevent animation/rendering until all tiles are created
    const baseTiles = await this.scene.createEmbeddedDocuments('Tile', tileDataArray, { render: false });

    // Create elevation overlay tiles (text labels with transparent background)
    const overlayTileData = [];
    for (let row = 0; row < this.config.height; row++) {
      for (let col = 0; col < this.config.width; col++) {
        const overlayData = this._createElevationOverlayTile(col, row);
        if (overlayData) {
          overlayTileData.push(overlayData);
        }
      }
    }

    console.log(`Hex Battlegrounds | Creating ${overlayTileData.length} elevation overlays...`);
    // Use { render: true } for final batch to render all tiles at once
    const overlayTiles = overlayTileData.length > 0
      ? await this.scene.createEmbeddedDocuments('Tile', overlayTileData, { render: true })
      : [];

    const endTime = performance.now();
    const placementTime = (endTime - startTime) / 1000;

    const totalTiles = baseTiles.length + overlayTiles.length;
    console.log(`Hex Battlegrounds | Placed ${totalTiles} tiles (${baseTiles.length} base + ${overlayTiles.length} overlays) in ${placementTime.toFixed(2)}s`);
    console.log(`Hex Battlegrounds | Image cache: ${this.imageCache.size} unique images (reused ${baseTiles.length - this.imageCache.size} times)`);

    // Clear caches after placement to free memory
    this.imageCache.clear();
    this.overlayCache.clear();

    return [...baseTiles, ...overlayTiles];
  }

  /**
   * Calculate scene dimensions using Foundry's grid system
   * @returns {Object} Dimension info
   * @private
   */
  _calculateDimensions() {
    // Get grid size from the scene
    const gridSize = this.scene.grid.size;

    // For HEXODDR flat-top hexagons: grid.size = hex HEIGHT (top to bottom)
    // Calculate hex dimensions based on grid type
    const gridType = this.scene.grid.type;
    const isFlatTop = gridType === CONST.GRID_TYPES.HEXODDR ||
                      gridType === CONST.GRID_TYPES.HEXEVENR ||
                      gridType === 1 || gridType === 2;

    let hexWidth, hexHeight;
    if (isFlatTop) {
      // Flat-top: grid.size IS the height, width is (2/√3) × height
      hexHeight = gridSize;
      hexWidth = gridSize * (2 / Math.sqrt(3));  // = gridSize * 1.1547
    } else {
      // Pointy-top: grid.size IS the width, height is (2/√3) × width
      hexWidth = gridSize;
      hexHeight = gridSize * (2 / Math.sqrt(3));
    }

    // Calculate hexSize (circumradius) from grid.size
    // For flat-top: hexSize = grid.size / √3
    const hexSize = gridSize / Math.sqrt(3);

    return {
      hexWidth,
      hexHeight,
      gridSize,
      hexSize     // Circumradius for drawing tiles
    };
  }

  /**
   * Create tile data for a single hex
   * @param {number} col - Column
   * @param {number} row - Row
   * @param {Object} dimensions - Dimension info
   * @returns {Object} Tile data
   * @private
   */
  _createTileDataForHex(col, row, dimensions) {
    const terrain = this.terrainMap[row][col];
    const elevation = this.elevationMap ? this.elevationMap[row][col] : 0;

    // Get hex center position from Foundry's grid system
    const { x, y } = this._getHexCenter(col, row);

    // Get terrain color
    const color = getTerrainColor(terrain);

    // Use the hexSize (circumradius) from dimensions
    // This is the correct size to match Foundry's grid
    const hexRadius = dimensions.hexSize;

    // For Phase 1, we'll create colored hex shapes using Canvas drawing
    // In future phases, we'll use actual tile images
    const tileData = this._createColoredHexTile(x, y, hexRadius, color, elevation, terrain, col, row);

    return tileData;
  }

  /**
   * Get hex center pixel coordinates using Foundry's built-in grid methods
   * @param {number} col - Column (offset coordinate)
   * @param {number} row - Row (offset coordinate)
   * @returns {Object} { x, y }
   * @private
   */
  _getHexCenter(col, row) {
    // Use Foundry's HexagonalGrid.getCenterPoint method
    // This method takes offset coordinates and returns the exact pixel center
    // NOTE: Foundry's grid coordinates start at column 1, not 0
    const offset = { i: row, j: col + 1 };  // Add 1 to column to shift right

    // getCenterPoint returns a PIXI.Point with x and y
    const centerPoint = this.scene.grid.getCenterPoint(offset);

    // Return the exact center point from Foundry's grid system
    return {
      x: centerPoint.x,
      y: centerPoint.y
    };
  }

  /**
   * Create a colored hexagon tile using a data URL
   * @param {number} x - X position
   * @param {number} y - Y position
   * @param {number} size - Hex size (radius)
   * @param {string} color - Hex color
   * @param {number} elevation - Elevation value
   * @param {string} terrain - Terrain type
   * @returns {Object} Tile data
   * @private
   */
  _createColoredHexTile(x, y, size, color, elevation, terrain, col, row) {
    // Round elevation to nearest 5 for better cache hits
    const roundedElevation = Math.round(elevation / 5) * 5;

    // Check cache first (key: terrain-elevation)
    const cacheKey = `${terrain}-${roundedElevation}`;
    let dataURL = this.imageCache.get(cacheKey);

    // If not in cache, generate the image
    if (!dataURL) {
      const gridType = this.scene?.grid?.type || CONST.GRID_TYPES.HEXODDR;
      const isFlatTop = gridType === CONST.GRID_TYPES.HEXODDR ||
                        gridType === CONST.GRID_TYPES.HEXEVENR ||
                        gridType === 1 || gridType === 2;

      let canvasWidth, canvasHeight, hexRadius;

      if (isFlatTop) {
        // Flat-top hex dimensions
        canvasWidth = Math.ceil(size * 2);
        canvasHeight = Math.ceil(size * 2);
        hexRadius = size * 0.98; // Slightly smaller to prevent overlap
      } else {
        // Pointy-top hex
        canvasWidth = Math.ceil(size * Math.sqrt(3));
        canvasHeight = Math.ceil(size * 2);
        hexRadius = size * 0.98;
      }

      const canvas = document.createElement('canvas');
      canvas.width = canvasWidth;
      canvas.height = canvasHeight;
      const ctx = canvas.getContext('2d');

      // Center point in canvas
      const centerX = canvasWidth / 2;
      const centerY = canvasHeight / 2;

      // Starting angle offset for flat-top or pointy-top
      const angleOffset = isFlatTop ? (-Math.PI / 6) : (Math.PI / 2);

      // Draw hexagon
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const angle = angleOffset + (Math.PI / 3) * i;
        const hx = centerX + hexRadius * Math.cos(angle);
        const hy = centerY + hexRadius * Math.sin(angle);

        if (i === 0) {
          ctx.moveTo(hx, hy);
        } else {
          ctx.lineTo(hx, hy);
        }
      }
      ctx.closePath();

      // Apply elevation shading
      const elevationFactor = roundedElevation ? Math.max(-0.3, Math.min(0.3, roundedElevation / 50)) : 0;
      const baseColor = this._adjustColorBrightness(color, elevationFactor);

      // Fill hexagon
      ctx.fillStyle = baseColor;
      ctx.fill();

      // Add border
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
      ctx.lineWidth = 1;
      ctx.stroke();

      dataURL = canvas.toDataURL();

      // Store in cache for reuse
      this.imageCache.set(cacheKey, dataURL);
    }

    // Get canvas dimensions (needed for tile positioning)
    const gridType = this.scene?.grid?.type || CONST.GRID_TYPES.HEXODDR;
    const isFlatTop = gridType === CONST.GRID_TYPES.HEXODDR ||
                      gridType === CONST.GRID_TYPES.HEXEVENR ||
                      gridType === 1 || gridType === 2;

    const canvasWidth = Math.ceil(size * 2);
    const canvasHeight = isFlatTop ? Math.ceil(size * 2) : Math.ceil(size * 2);

    // Create tile document data
    // Position tile so its center aligns with the hex center
    const tileData = {
      texture: {
        src: dataURL
      },
      width: canvasWidth,
      height: canvasHeight,
      x: x - (canvasWidth / 2), // Center the tile on the hex center
      y: y - (canvasHeight / 2),
      z: elevation || 0,
      rotation: 0,
      alpha: 1,
      hidden: false,
      locked: true, // Lock tiles by default so they don't get moved accidentally
      overhead: false,
      roof: false,
      occlusion: {
        mode: CONST.TILE_OCCLUSION_MODES.NONE,
        alpha: 0
      },
      video: {
        loop: false,
        autoplay: false,
        volume: 0
      },
      flags: {
        'hex-battlegrounds': {
          terrain: terrain,
          elevation: elevation,
          generated: true,
          hexCoords: { col, row }
        }
      }
    };

    // Tiles are floors, not vision blockers — cliff walls handle LOS from WallGenerator.
    // Levels flags below make each floor tile visible only within its elevation band.
    if (this.elevationMap && this._hasLevelsModule()) {
      const layerHeight = this.config.levels?.layerHeight || 10;

      tileData.flags = tileData.flags || {};
      tileData.flags.levels = {
        rangeBottom: elevation,
        rangeTop: elevation + layerHeight
      };
    }

    return tileData;
  }

  /**
   * Create elevation overlay tile (transparent with text label)
   * @param {number} col - Column index
   * @param {number} row - Row index
   * @returns {Object|null} Tile data or null
   * @private
   */
  _createElevationOverlayTile(col, row) {
    const elevation = this.elevationMap[row][col];
    const roundedElevation = this.config.elevation.enabled
      ? Math.round(elevation / this.config.elevation.quantize) * this.config.elevation.quantize
      : 0;

    // Only create overlay if elevation is significant
    if (Math.abs(roundedElevation) < 5) {
      return null;
    }

    // Get hex center position
    const centerPoint = this.scene.grid.getCenterPoint({ i: row, j: col + 1 });
    const x = centerPoint.x;
    const y = centerPoint.y;

    // Create small transparent tile with elevation text
    const size = this.scene.grid.size;
    const canvasSize = Math.ceil(size * 0.6); // Smaller than hex size

    // Reuse the same data URL for every hex sharing this rounded elevation.
    const cacheKey = `${canvasSize}:${roundedElevation}`;
    let dataURL = this.overlayCache.get(cacheKey);
    if (!dataURL) {
      const canvas = document.createElement('canvas');
      canvas.width = canvasSize;
      canvas.height = canvasSize;
      const ctx = canvas.getContext('2d');

      const centerX = canvasSize / 2;
      const centerY = canvasSize / 2;
      const radius = canvasSize * 0.4;

      // Background circle
      ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
      ctx.fill();

      // Text
      ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
      ctx.font = `bold ${Math.floor(canvasSize * 0.4)}px Arial`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(roundedElevation.toString(), centerX, centerY);

      dataURL = canvas.toDataURL();
      this.overlayCache.set(cacheKey, dataURL);
    }

    // Create tile data
    // Use very high z-index to render overlays as foreground elements
    // This prevents Foundry's tile occlusion/overhead system from affecting them
    return {
      texture: {
        src: dataURL
      },
      width: canvasSize,
      height: canvasSize,
      x: x - (canvasSize / 2),
      y: y - (canvasSize / 2),
      z: 1000 + elevation, // Very high z-index to render as foreground
      rotation: 0,
      alpha: 1,
      hidden: false,
      locked: true,
      overhead: false,
      roof: false,
      occlusion: {
        mode: CONST.TILE_OCCLUSION_MODES.NONE,
        alpha: 1,
        radial: false
      },
      flags: {
        'hex-battlegrounds': {
          type: 'elevation-overlay',
          elevation: roundedElevation,
          generated: true,
          hexCoords: { col, row }
        }
      }
    };
  }

  /**
   * Adjust color brightness based on elevation
   * @param {string} hexColor - Hex color string
   * @param {number} factor - Brightness factor (-0.5 to 0.5)
   * @returns {string} Adjusted hex color
   * @private
   */
  _adjustColorBrightness(hexColor, factor) {
    // Parse hex color
    const hex = hexColor.replace('#', '');
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);

    // Adjust brightness
    const adjust = (value) => {
      const adjusted = value + (value * factor);
      return Math.max(0, Math.min(255, Math.round(adjusted)));
    };

    const newR = adjust(r);
    const newG = adjust(g);
    const newB = adjust(b);

    // Convert back to hex
    const toHex = (value) => value.toString(16).padStart(2, '0');
    return `#${toHex(newR)}${toHex(newG)}${toHex(newB)}`;
  }

  /**
   * Clear all generated tiles from the scene
   * @returns {Promise<number>} Number of tiles deleted
   */
  async clearGeneratedTiles() {
    console.log('Hex Battlegrounds | Clearing generated tiles and walls...');

    // Clear tiles
    const generatedTiles = this.scene.tiles.filter(tile => {
      return tile.getFlag('hex-battlegrounds', 'generated') === true;
    });

    let tilesCleared = 0;
    if (generatedTiles.length > 0) {
      const tileIds = generatedTiles.map(t => t.id);
      await this.scene.deleteEmbeddedDocuments('Tile', tileIds);
      tilesCleared = tileIds.length;
      console.log(`Hex Battlegrounds | Cleared ${tilesCleared} tiles`);
      // Texture files on disk are left in place. Foundry v13 has no working
      // file-delete API from the client; use game.hexBattlegrounds.cleanupOrphanedTiles()
      // to clean them up manually after clearing.
    } else {
      console.log('Hex Battlegrounds | No generated tiles to clear');
    }

    // Clear walls
    await WallGenerator.clearGeneratedWalls(this.scene);

    return tilesCleared;
  }

  /**
   * Update a single tile's appearance
   * @param {string} tileId - Tile ID
   * @param {string} newTerrain - New terrain type
   * @returns {Promise<Tile>} Updated tile
   */
  async updateTile(tileId, newTerrain) {
    const tile = this.scene.tiles.get(tileId);
    if (!tile) {
      throw new Error(`Tile ${tileId} not found`);
    }

    const color = getTerrainColor(newTerrain);
    const elevation = getTerrainDefaultElevation(newTerrain);

    // Create new texture with new color
    // (Simplified for Phase 1)

    await tile.update({
      'flags.hex-battlegrounds.terrain': newTerrain,
      'flags.hex-battlegrounds.elevation': elevation,
      z: elevation
    });

    return tile;
  }

  /**
   * Batch update multiple tiles
   * @param {Array<Object>} updates - Array of { tileId, terrain } objects
   * @returns {Promise<Array>} Updated tiles
   */
  async batchUpdateTiles(updates) {
    const updateData = updates.map(update => {
      const color = getTerrainColor(update.terrain);
      const elevation = getTerrainDefaultElevation(update.terrain);

      return {
        _id: update.tileId,
        'flags.hex-battlegrounds.terrain': update.terrain,
        'flags.hex-battlegrounds.elevation': elevation,
        z: elevation
      };
    });

    return await this.scene.updateEmbeddedDocuments('Tile', updateData);
  }

  /**
   * Check if Wall Height module is available and active
   * @returns {boolean} True if Wall Height is available
   * @private
   */
  _hasWallHeightModule() {
    return game.modules.get('wall-height')?.active === true &&
           typeof globalThis.WallHeight !== 'undefined' &&
           typeof globalThis.WallHeight.setSourceElevationBounds === 'function';
  }

  /**
   * Check if Levels module is available and active
   * @returns {boolean} True if Levels is available
   * @private
   */
  _hasLevelsModule() {
    const levelsActive = game.modules.get('levels')?.active === true;
    const levelsAPI = typeof CONFIG !== 'undefined' && CONFIG.Levels?.API;

    // Also check if Wall Height is available (Levels dependency)
    const wallHeightActive = game.modules.get('wall-height')?.active === true;

    return levelsActive && levelsAPI && wallHeightActive;
  }
}

/* -------------------------------------------- */
/*  Helper Functions                             */
/* -------------------------------------------- */

/**
 * Get all hex battlegrounds tiles from a scene
 * @param {Scene} scene - Scene to query
 * @returns {Array<Tile>} Array of generated tiles
 */
export function getGeneratedTiles(scene) {
  return scene.tiles.filter(tile => {
    return tile.getFlag('hex-battlegrounds', 'generated') === true;
  });
}

/**
 * Check if a scene was generated by Hex Battlegrounds
 * @param {Scene} scene - Scene to check
 * @returns {boolean} True if generated
 */
export function isGeneratedScene(scene) {
  return scene.getFlag('hex-battlegrounds', 'generated') === true;
}

/**
 * Get generation metadata from a scene
 * @param {Scene} scene - Scene to query
 * @returns {Object|null} Generation metadata or null
 */
export function getGenerationMetadata(scene) {
  return scene.getFlag('hex-battlegrounds', 'metadata');
}

/* -------------------------------------------- */
/*  Exports                                      */
/* -------------------------------------------- */

export default TilePlacer;
