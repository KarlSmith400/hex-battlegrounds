/**
 * Wall Generator for Hex Battlegrounds
 * Generates elevation-aware cliff walls using the Wall Height module
 * @module wall-generator
 */

export class WallGenerator {
  /**
   * Create a new WallGenerator
   * @param {Array<Array<number>>} elevationMap - 2D array of elevation values [row][col]
   * @param {Scene} scene - Foundry scene to generate walls in
   * @param {Object} config - Configuration options
   * @param {number} config.threshold - Minimum elevation difference in meters to create wall (default: 10m)
   * @param {string} config.wallType - Wall type: 'terrain', 'invisible', 'ethereal' (default: 'terrain')
   * @param {boolean} config.enabled - Whether to generate walls (default: true)
   */
  constructor(elevationMap, scene, config = {}) {
    this.elevationMap = elevationMap;
    this.scene = scene;
    this.config = {
      threshold: config.threshold !== undefined ? config.threshold : 10, // Default 10m (mech height)
      wallType: config.wallType || 'terrain',
      enabled: config.enabled !== false
    };

    this.generatedWallIds = [];
  }

  /**
   * Check if Wall Height module is available
   * @returns {boolean} True if Wall Height API is available
   * @private
   */
  _hasWallHeightModule() {
    return game.modules.get('wall-height')?.active === true &&
           typeof globalThis.WallHeight !== 'undefined' &&
           typeof globalThis.WallHeight.setSourceElevationBounds === 'function';
  }

  /**
   * Generate all cliff walls for the elevation map
   * @returns {Promise<Array<Wall>>} Array of created wall documents
   */
  async generateCliffWalls() {
    if (!this.config.enabled) {
      console.log('Hex Battlegrounds | Wall generation disabled in config');
      return [];
    }

    if (!this._hasWallHeightModule()) {
      console.warn('Hex Battlegrounds | Wall Height module not available, skipping wall generation');
      return [];
    }

    console.log('Hex Battlegrounds | Generating cliff walls...');
    console.log(`  Movement-blocking threshold: ${this.config.threshold}m`);
    console.log(`  Vision-blocking threshold: 5m`);
    console.log(`  Wall Type: ${this.config.wallType}`);

    // Find elevation boundaries
    const boundaries = this._findElevationBoundaries();
    console.log(`Hex Battlegrounds | Found ${boundaries.length} elevation boundaries`);

    if (boundaries.length === 0) {
      return [];
    }

    // Convert boundaries to wall coordinates
    const wallData = boundaries.map(b => this._boundaryToWallCoords(b));

    // Count wall types
    const visionOnlyCount = wallData.filter(w => w.isVisionOnly).length;
    const fullWallCount = wallData.length - visionOnlyCount;

    // Create walls in batch
    const walls = await this._createWalls(wallData);

    console.log(`Hex Battlegrounds | Created ${walls.length} walls:`);
    console.log(`  - ${fullWallCount} movement-blocking walls (${this.config.threshold}m+ elevation)`);
    console.log(`  - ${visionOnlyCount} vision-blocking walls (5-${this.config.threshold - 1}m elevation)`);
    return walls;
  }

  /**
   * Find all elevation boundaries in the map that exceed the threshold
   * @returns {Array<Object>} Array of boundary objects
   * @private
   */
  _findElevationBoundaries() {
    const boundaries = [];
    const height = this.elevationMap.length;
    const width = this.elevationMap[0]?.length || 0;

    for (let row = 0; row < height; row++) {
      for (let col = 0; col < width; col++) {
        const currentElev = this.elevationMap[row][col];

        // Check all 6 hex neighbors
        const neighbors = this._getHexNeighbors(row, col);

        for (const neighbor of neighbors) {
          // Skip out of bounds
          if (neighbor.row < 0 || neighbor.row >= height ||
              neighbor.col < 0 || neighbor.col >= width) {
            continue;
          }

          const neighborElev = this.elevationMap[neighbor.row][neighbor.col];
          const elevDiff = currentElev - neighborElev;
          const absElevDiff = Math.abs(elevDiff);

          // Create walls at elevation changes:
          // - Primary threshold (10m): Movement-blocking walls (terrain type)
          // - Secondary threshold (5m): Vision-blocking walls (ethereal type)
          // This ensures hills block line of sight even if they're passable
          const primaryThreshold = this.config.threshold; // Default 10m
          const visionThreshold = 5; // Always block vision at 5m+ changes

          if (absElevDiff >= visionThreshold) {
            boundaries.push({
              from: { row, col, elevation: currentElev },
              to: { row: neighbor.row, col: neighbor.col, elevation: neighborElev },
              elevationDiff: elevDiff,
              isVisionOnly: absElevDiff < primaryThreshold // Vision-only if below movement threshold
            });
          }
        }
      }
    }

    // Remove duplicate boundaries (each edge is found twice)
    return this._deduplicateBoundaries(boundaries);
  }

  /**
   * Get the 6 neighboring hex coordinates for odd-r offset (HEXODDR)
   * @param {number} row - Current row
   * @param {number} col - Current column
   * @returns {Array<Object>} Array of {row, col} neighbor coordinates
   * @private
   */
  _getHexNeighbors(row, col) {
    // odd-r offset (odd rows shift right).
    // Even rows: NW/SW use col-1; odd rows: NE/SE use col+1.
    const isOddRow = row % 2 === 1;

    if (isOddRow) {
      // Odd row neighbors (offset right)
      return [
        { row: row - 1, col: col },     // NW
        { row: row - 1, col: col + 1 }, // NE
        { row: row, col: col + 1 },     // E
        { row: row + 1, col: col + 1 }, // SE
        { row: row + 1, col: col },     // SW
        { row: row, col: col - 1 }      // W
      ];
    } else {
      // Even row neighbors
      return [
        { row: row - 1, col: col - 1 }, // NW
        { row: row - 1, col: col },     // NE
        { row: row, col: col + 1 },     // E
        { row: row + 1, col: col },     // SE
        { row: row + 1, col: col - 1 }, // SW
        { row: row, col: col - 1 }      // W
      ];
    }
  }

  /**
   * Remove duplicate boundaries (each edge is detected from both sides)
   * @param {Array<Object>} boundaries - Array of boundary objects
   * @returns {Array<Object>} Deduplicated boundaries
   * @private
   */
  _deduplicateBoundaries(boundaries) {
    const seen = new Set();
    const unique = [];

    for (const boundary of boundaries) {
      // Create a unique key for this edge (order-independent)
      const key1 = `${boundary.from.row},${boundary.from.col}-${boundary.to.row},${boundary.to.col}`;
      const key2 = `${boundary.to.row},${boundary.to.col}-${boundary.from.row},${boundary.from.col}`;

      if (!seen.has(key1) && !seen.has(key2)) {
        seen.add(key1);
        unique.push(boundary);
      }
    }

    return unique;
  }

  /**
   * Convert a hex boundary to wall pixel coordinates
   * @param {Object} boundary - Boundary object with from/to hex positions
   * @returns {Object} Wall coordinate data
   * @private
   */
  _boundaryToWallCoords(boundary) {
    const { from, to } = boundary;

    // Get pixel centers of both hexes (using column offset +1 as in tile-placer)
    const fromCenter = this.scene.grid.getCenterPoint({ i: from.row, j: from.col + 1 });
    const toCenter = this.scene.grid.getCenterPoint({ i: to.row, j: to.col + 1 });

    // Wall runs along the edge between hexes
    // Calculate midpoint of the line connecting centers
    const midX = (fromCenter.x + toCenter.x) / 2;
    const midY = (fromCenter.y + toCenter.y) / 2;

    // Calculate perpendicular direction (rotated 90 degrees)
    const dx = toCenter.x - fromCenter.x;
    const dy = toCenter.y - fromCenter.y;
    const length = Math.sqrt(dx * dx + dy * dy);

    // Perpendicular unit vector
    const perpX = -dy / length;
    const perpY = dx / length;

    // Wall extends across the hex edge
    // For flat-top hexes, edge length is grid.size (the hex height)
    const edgeLength = this.scene.grid.size * 0.9; // Slightly shorter to avoid overlap
    const halfEdge = edgeLength / 2;

    // Wall endpoints
    const x1 = midX + perpX * halfEdge;
    const y1 = midY + perpY * halfEdge;
    const x2 = midX - perpX * halfEdge;
    const y2 = midY - perpY * halfEdge;

    // Wall height calculation for mech vision (mech height = 10m)
    // Wall should only block vision if it rises above the viewing mech's eye level
    //
    // Example 1: Mech at 0m (eye at 10m) looking at 15m terrain
    //   - Wall bottom: 0m (lower surface)
    //   - Wall top: 15m (raised surface)
    //   - Wall height: 15m
    //   - Blocks vision: YES (15m > 10m eye level)
    //
    // Example 2: Mech at 15m (eye at 25m) looking at 5m terrain
    //   - Wall bottom: 5m (lower surface)
    //   - Wall top: 15m (raised surface)
    //   - Wall height: 10m
    //   - Blocks vision: NO (15m < 25m eye level, mech sees over it)
    //
    // Wall Height module will handle the elevation comparison automatically
    const lowerElevation = Math.min(from.elevation, to.elevation);
    const higherElevation = Math.max(from.elevation, to.elevation);

    return {
      x1,
      y1,
      x2,
      y2,
      bottom: lowerElevation,
      top: higherElevation,
      isVisionOnly: boundary.isVisionOnly || false,
      elevationDiff: Math.abs(from.elevation - to.elevation)
    };
  }

  /**
   * Create walls from coordinate data
   * @param {Array<Object>} wallDataArray - Array of wall coordinate objects
   * @returns {Promise<Array<Wall>>} Created wall documents
   * @private
   */
  async _createWalls(wallDataArray) {
    // Create wall document data with per-wall configuration
    const wallDocuments = wallDataArray.map(w => {
      // Vision-only walls (5m-9m elevation) use ethereal type
      // Full walls (10m+ elevation) use configured type (terrain/invisible/ethereal)
      const wallType = w.isVisionOnly ? 'ethereal' : this.config.wallType;
      const wallConfig = this._getWallConfigForType(wallType);

      return {
        c: [w.x1, w.y1, w.x2, w.y2],
        move: wallConfig.move,
        sense: wallConfig.sense,
        door: CONST.WALL_DOOR_TYPES.NONE,
        light: CONST.WALL_SENSE_TYPES.NONE,
        sound: CONST.WALL_SENSE_TYPES.NONE,
        flags: {
          'hex-battlegrounds': {
            generated: true,
            type: w.isVisionOnly ? 'vision-blocking' : 'cliff',
            wallType: wallType
          }
        }
      };
    });

    // Create all walls in batch
    const walls = await this.scene.createEmbeddedDocuments('Wall', wallDocuments);

    // Set elevation bounds using Wall Height API.
    // Wrap in Promise.resolve so we correctly await if the API is async.
    if (this._hasWallHeightModule()) {
      await Promise.all(walls.map((wall, i) => {
        const { bottom, top } = wallDataArray[i];
        return Promise.resolve(globalThis.WallHeight.setSourceElevationBounds(wall, bottom, top));
      }));
    }

    // Track generated wall IDs for cleanup
    this.generatedWallIds = walls.map(w => w.id);

    return walls;
  }

  /**
   * Get wall configuration based on wall type
   * @returns {Object} Wall configuration
   * @private
   */
  _getWallConfigForType(wallType) {
    switch (wallType) {
      case 'invisible':
        // Blocks movement, not vision
        return {
          move: CONST.WALL_MOVEMENT_TYPES.NORMAL,
          sense: CONST.WALL_SENSE_TYPES.NONE
        };

      case 'ethereal':
        // Blocks vision, not movement
        return {
          move: CONST.WALL_MOVEMENT_TYPES.NONE,
          sense: CONST.WALL_SENSE_TYPES.LIMITED
        };

      case 'terrain':
      default:
        // Blocks both movement and vision
        return {
          move: CONST.WALL_MOVEMENT_TYPES.NORMAL,
          sense: CONST.WALL_SENSE_TYPES.NORMAL
        };
    }
  }

  /**
   * Clear all generated walls from a scene using scene-flag wall IDs.
   * Static so callers don't need an elevation map just to clean up.
   * @param {Scene} scene - Scene to clear walls from
   * @returns {Promise<void>}
   */
  static async clearGeneratedWalls(scene) {
    const wallIds = scene.getFlag('hex-battlegrounds', 'cliffWalls');

    if (!wallIds || wallIds.length === 0) {
      console.log('Hex Battlegrounds | No generated walls to clear');
      return;
    }

    const existingWallIds = wallIds.filter(id => scene.walls.get(id));

    if (existingWallIds.length > 0) {
      await scene.deleteEmbeddedDocuments('Wall', existingWallIds);
      console.log(`Hex Battlegrounds | Cleared ${existingWallIds.length} cliff walls`);
    }

    await scene.unsetFlag('hex-battlegrounds', 'cliffWalls');
  }

  /**
   * Store generated wall IDs in scene flags for cleanup
   * @returns {Promise<void>}
   */
  async saveWallIds() {
    if (this.generatedWallIds.length > 0) {
      await this.scene.setFlag('hex-battlegrounds', 'cliffWalls', this.generatedWallIds);
    }
  }
}
