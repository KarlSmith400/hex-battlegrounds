/**
 * Terrain Types Registry
 *
 * Defines all terrain types and their properties
 */

/* -------------------------------------------- */
/*  Terrain Type Definitions                     */
/* -------------------------------------------- */

/**
 * Terrain type registry
 * Each terrain type has properties for gameplay and rendering
 */
export const TERRAIN_TYPES = {
  // === BASIC TERRAIN (Phase 1) ===

  'grass': {
    id: 'grass',
    name: 'Grass',
    description: 'Open grassland',
    color: '#6B8E23', // Olive drab
    movementCost: 0,
    losBlocking: false,
    defaultElevation: 0,
    category: 'basic'
  },

  'grass-light': {
    id: 'grass-light',
    name: 'Light Grass',
    description: 'Light grassland',
    color: '#9ACD32', // Yellow green
    movementCost: 0,
    losBlocking: false,
    defaultElevation: 0,
    category: 'basic'
  },

  'grass-dark': {
    id: 'grass-dark',
    name: 'Dark Grass',
    description: 'Dark grassland',
    color: '#556B2F', // Dark olive green
    movementCost: 0,
    losBlocking: false,
    defaultElevation: 0,
    category: 'basic'
  },

  'forest': {
    id: 'forest',
    name: 'Forest',
    description: 'Light woods',
    color: '#228B22', // Forest green
    movementCost: 1,
    losBlocking: 'partial',
    defaultElevation: 0,
    category: 'basic'
  },

  'forest-dense': {
    id: 'forest-dense',
    name: 'Dense Forest',
    description: 'Heavy woods',
    color: '#006400', // Dark green
    movementCost: 2,
    losBlocking: true,
    defaultElevation: 0,
    category: 'advanced'
  },

  'hills': {
    id: 'hills',
    name: 'Hills',
    description: 'Elevated terrain',
    color: '#8B7355', // Burly wood
    movementCost: 1,
    losBlocking: false,
    defaultElevation: 10,
    category: 'basic'
  },

  'mountains': {
    id: 'mountains',
    name: 'Mountains',
    description: 'High peaks',
    color: '#696969', // Dim gray
    movementCost: 3,
    losBlocking: true,
    defaultElevation: 20,
    category: 'advanced'
  },

  'water': {
    id: 'water',
    name: 'Water',
    description: 'Shallow water',
    color: '#4682B4', // Steel blue
    movementCost: 2,
    losBlocking: false,
    defaultElevation: -5,
    category: 'basic'
  },

  'canyon': {
    id: 'canyon',
    name: 'Canyon',
    description: 'Dry depression / ravine',
    color: '#8B6F47', // Dark tan
    movementCost: 2,
    losBlocking: false,
    defaultElevation: -10,
    category: 'basic'
  },

  'water-deep': {
    id: 'water-deep',
    name: 'Deep Water',
    description: 'Impassable water',
    color: '#191970', // Midnight blue
    movementCost: Infinity,
    losBlocking: false,
    defaultElevation: -10,
    category: 'advanced'
  },

  // === EXTENDED TERRAIN (Phase 2+) ===

  'tundra': {
    id: 'tundra',
    name: 'Tundra',
    description: 'Frozen ground',
    color: '#B0E0E6', // Powder blue
    movementCost: 1,
    losBlocking: false,
    defaultElevation: 0,
    category: 'biome'
  },

  'desert': {
    id: 'desert',
    name: 'Desert',
    description: 'Sandy terrain',
    color: '#EDC9AF', // Desert sand
    movementCost: 1,
    losBlocking: false,
    defaultElevation: 0,
    category: 'biome'
  },

  'urban': {
    id: 'urban',
    name: 'Urban',
    description: 'Buildings and roads',
    color: '#808080', // Gray
    movementCost: 0,
    losBlocking: 'variable',
    defaultElevation: 0,
    category: 'advanced'
  },

  'swamp': {
    id: 'swamp',
    name: 'Swamp',
    description: 'Marshy ground',
    color: '#4B5320', // Army green
    movementCost: 3,
    losBlocking: 'partial',
    defaultElevation: -2,
    category: 'biome'
  },

  'cliff': {
    id: 'cliff',
    name: 'Cliff',
    description: 'Vertical drop',
    color: '#A52A2A', // Brown
    movementCost: Infinity,
    losBlocking: 'wall',
    defaultElevation: 0,
    category: 'feature'
  },

  'road': {
    id: 'road',
    name: 'Road',
    description: 'Paved road',
    color: '#696969', // Dim gray
    movementCost: -1, // Bonus
    losBlocking: false,
    defaultElevation: 0,
    category: 'feature'
  }
};

/* -------------------------------------------- */
/*  Terrain Queries                              */
/* -------------------------------------------- */

/**
 * Get terrain type by ID
 * @param {string} id - Terrain type ID
 * @returns {Object|null} Terrain type definition or null
 */
export function getTerrainType(id) {
  return TERRAIN_TYPES[id] || null;
}

/**
 * Get all terrain types
 * @returns {Array<Object>} Array of terrain type definitions
 */
export function getAllTerrainTypes() {
  return Object.values(TERRAIN_TYPES);
}

/**
 * Get terrain types by category
 * @param {string} category - Category name
 * @returns {Array<Object>} Array of terrain types in category
 */
export function getTerrainTypesByCategory(category) {
  return Object.values(TERRAIN_TYPES).filter(t => t.category === category);
}

/**
 * Get basic terrain types (for Phase 1)
 * @returns {Array<Object>} Array of basic terrain types
 */
export function getBasicTerrainTypes() {
  return getTerrainTypesByCategory('basic');
}

/**
 * Check if terrain type exists
 * @param {string} id - Terrain type ID
 * @returns {boolean} True if exists
 */
export function isValidTerrainType(id) {
  return id in TERRAIN_TYPES;
}

/**
 * Get terrain color
 * @param {string} id - Terrain type ID
 * @returns {string} Color hex code
 */
export function getTerrainColor(id) {
  const terrain = getTerrainType(id);
  return terrain ? terrain.color : '#808080'; // Default gray
}

/**
 * Get terrain movement cost
 * @param {string} id - Terrain type ID
 * @returns {number} Movement cost (MP)
 */
export function getTerrainMovementCost(id) {
  const terrain = getTerrainType(id);
  return terrain ? terrain.movementCost : 0;
}

/**
 * Check if terrain blocks line of sight
 * @param {string} id - Terrain type ID
 * @returns {boolean|string} True/false or 'partial'
 */
export function getTerrainLOSBlocking(id) {
  const terrain = getTerrainType(id);
  return terrain ? terrain.losBlocking : false;
}

/**
 * Get default elevation for terrain type
 * @param {string} id - Terrain type ID
 * @returns {number} Default elevation
 */
export function getTerrainDefaultElevation(id) {
  const terrain = getTerrainType(id);
  return terrain ? terrain.defaultElevation : 0;
}

/* -------------------------------------------- */
/*  Terrain Rendering                            */
/* -------------------------------------------- */

/**
 * Get tile texture path for terrain type
 * (For future use when we add actual tile assets)
 * @param {string} id - Terrain type ID
 * @returns {string} Texture path
 */
export function getTerrainTexturePath(id) {
  // For now, return placeholder
  // In Phase 4, this will return actual asset paths
  return `modules/hex-battlegrounds/assets/terrain/${id}.png`;
}

/**
 * Get tile configuration for Foundry
 * @param {string} terrainId - Terrain type ID
 * @param {number} x - X pixel coordinate
 * @param {number} y - Y pixel coordinate
 * @param {number} size - Hex size in pixels
 * @param {number} elevation - Elevation value
 * @returns {Object} Tile data for Foundry
 */
export function createTileData(terrainId, x, y, size, elevation = 0) {
  const terrain = getTerrainType(terrainId);
  if (!terrain) {
    console.warn(`Hex Battlegrounds | Unknown terrain type: ${terrainId}`);
  }

  // For Phase 1, we'll use colored rectangles as placeholders
  // In later phases, we'll use actual tile images

  return {
    texture: {
      src: null, // No texture for now, will use tint color
      tint: terrain ? terrain.color : '#808080'
    },
    width: size * 2,
    height: size * 2,
    x: x,
    y: y,
    z: elevation,
    rotation: 0,
    alpha: 1,
    hidden: false,
    locked: false,
    overhead: false,
    roof: false,
    occlusion: {
      mode: 0,
      alpha: 0
    },
    video: {
      loop: true,
      autoplay: true,
      volume: 0
    },
    flags: {
      'hex-battlegrounds': {
        terrain: terrainId,
        elevation: elevation,
        generated: true
      }
    }
  };
}

/* -------------------------------------------- */
/*  Terrain Categories                           */
/* -------------------------------------------- */

/**
 * Terrain categories for organization
 */
export const TERRAIN_CATEGORIES = {
  basic: {
    id: 'basic',
    name: 'Basic Terrain',
    description: 'Core terrain types for Phase 1'
  },
  advanced: {
    id: 'advanced',
    name: 'Advanced Terrain',
    description: 'Additional terrain types'
  },
  biome: {
    id: 'biome',
    name: 'Biome Terrain',
    description: 'Biome-specific terrain types'
  },
  feature: {
    id: 'feature',
    name: 'Terrain Features',
    description: 'Special terrain features'
  }
};

/**
 * Get category info
 * @param {string} id - Category ID
 * @returns {Object|null} Category definition
 */
export function getTerrainCategory(id) {
  return TERRAIN_CATEGORIES[id] || null;
}

/* -------------------------------------------- */
/*  Exports                                      */
/* -------------------------------------------- */

export default TERRAIN_TYPES;
