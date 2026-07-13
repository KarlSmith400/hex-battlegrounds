/**
 * Input Validation Utilities
 *
 * Provides validation functions for generation configuration and user input
 */

/* -------------------------------------------- */
/*  Configuration Validation                     */
/* -------------------------------------------- */

/**
 * Validate generation configuration
 * @param {Object} config - Configuration object
 * @returns {Object} { valid: boolean, errors: Array<string>, warnings: Array<string> }
 */
export function validateGenerationConfig(config) {
  const errors = [];
  const warnings = [];

  // Basic settings validation
  if (!config.name || config.name.trim().length === 0) {
    errors.push('Scene name is required');
  } else if (config.name.length > 100) {
    errors.push('Scene name must be 100 characters or less');
  }

  if (!Number.isInteger(config.width)) {
    errors.push('Width must be an integer');
  } else if (config.width < 10) {
    errors.push('Width must be at least 10 hexes');
  } else if (config.width > 100) {
    errors.push('Width must be 100 hexes or less');
  } else if (config.width > 60) {
    warnings.push('Large map width may affect performance');
  }

  if (!Number.isInteger(config.height)) {
    errors.push('Height must be an integer');
  } else if (config.height < 10) {
    errors.push('Height must be at least 10 hexes');
  } else if (config.height > 100) {
    errors.push('Height must be 100 hexes or less');
  } else if (config.height > 40) {
    warnings.push('Large map height may affect performance');
  }

  if (!Number.isFinite(config.hexSize)) {
    errors.push('Hex size must be a number');
  } else if (config.hexSize < 50) {
    errors.push('Hex size must be at least 50 pixels');
  } else if (config.hexSize > 300) {
    errors.push('Hex size must be 300 pixels or less');
  }

  if (config.hexDistance !== undefined) {
    if (!Number.isFinite(config.hexDistance)) {
      errors.push('Hex distance must be a number');
    } else if (config.hexDistance < 1) {
      errors.push('Hex distance must be at least 1 meter');
    }
  }

  // Terrain validation
  if (config.terrain) {
    const terrainTypes = Object.keys(config.terrain);
    const terrainValues = Object.values(config.terrain);

    if (terrainTypes.length === 0) {
      errors.push('At least one terrain type must be specified');
    }

    for (const value of terrainValues) {
      if (!Number.isFinite(value)) {
        errors.push('All terrain percentages must be numbers');
        break;
      } else if (value < 0 || value > 1) {
        errors.push('Terrain percentages must be between 0 and 1');
        break;
      }
    }

    const totalPercentage = terrainValues.reduce((sum, val) => sum + val, 0);
    if (Math.abs(totalPercentage - 1.0) > 0.01) {
      errors.push(`Terrain percentages must sum to 1.0 (currently ${totalPercentage.toFixed(2)})`);
    }
  } else {
    errors.push('Terrain configuration is required');
  }

  // Seed validation
  if (config.seed !== undefined && config.seed !== null) {
    if (!Number.isInteger(config.seed)) {
      errors.push('Seed must be an integer');
    }
  }

  // Algorithm validation
  if (config.algorithm) {
    const validAlgorithms = ['noise', 'cellular', 'template', 'hybrid'];
    if (!validAlgorithms.includes(config.algorithm)) {
      errors.push(`Algorithm must be one of: ${validAlgorithms.join(', ')}`);
    }
  }

  // Elevation validation
  if (config.elevation) {
    if (config.elevation.enabled) {
      if (config.elevation.min !== undefined && config.elevation.max !== undefined) {
        if (config.elevation.min >= config.elevation.max) {
          errors.push('Elevation minimum must be less than maximum');
        }
      }

      if (config.elevation.quantize !== undefined) {
        if (!Number.isInteger(config.elevation.quantize) || config.elevation.quantize < 1) {
          errors.push('Elevation quantize must be a positive integer');
        }
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings
  };
}

/**
 * Validate hex coordinate type
 * @param {string} hexType - Hex coordinate type
 * @returns {boolean} True if valid
 */
export function isValidHexType(hexType) {
  const validTypes = ['odd-r', 'even-r', 'odd-q', 'even-q', 'flat', 'pointy'];
  return validTypes.includes(hexType);
}

/**
 * Validate terrain type
 * @param {string} terrainType - Terrain type name
 * @returns {boolean} True if valid
 */
export function isValidTerrainType(terrainType) {
  const validTypes = [
    'grass',
    'grass-light',
    'grass-dark',
    'forest',
    'forest-dense',
    'hills',
    'mountains',
    'water',
    'water-deep',
    'canyon',
    'tundra',
    'desert',
    'urban',
    'swamp',
    'cliff'
  ];
  return validTypes.includes(terrainType);
}

/**
 * Sanitize scene name for Foundry VTT
 * @param {string} name - Raw scene name
 * @returns {string} Sanitized name
 */
export function sanitizeSceneName(name) {
  if (!name) return 'Unnamed Terrain';

  // Remove special characters that could cause issues
  let sanitized = name.trim();
  sanitized = sanitized.replace(/[<>:"/\\|?*]/g, '');
  sanitized = sanitized.substring(0, 100);

  return sanitized || 'Unnamed Terrain';
}

/**
 * Clamp value between min and max
 * @param {number} value - Value to clamp
 * @param {number} min - Minimum value
 * @param {number} max - Maximum value
 * @returns {number} Clamped value
 */
export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

/**
 * Normalize terrain percentages to sum to 1.0
 * @param {Object} terrain - Terrain percentages object
 * @returns {Object} Normalized terrain percentages
 */
export function normalizeTerrainPercentages(terrain) {
  const total = Object.values(terrain).reduce((sum, val) => sum + val, 0);

  if (total === 0) {
    // If all zeros, distribute equally
    const equalShare = 1.0 / Object.keys(terrain).length;
    const normalized = {};
    for (const key of Object.keys(terrain)) {
      normalized[key] = equalShare;
    }
    return normalized;
  }

  // Normalize to sum to 1.0
  const normalized = {};
  for (const [key, value] of Object.entries(terrain)) {
    normalized[key] = value / total;
  }

  return normalized;
}

/**
 * Check if generation config would exceed performance limits
 * @param {Object} config - Generation configuration
 * @returns {Object} { withinLimits: boolean, issues: Array<string> }
 */
export function checkPerformanceLimits(config) {
  const issues = [];

  const hexCount = config.width * config.height;

  if (hexCount > 2400) {
    issues.push('Map size exceeds recommended limit (60×40 = 2400 hexes)');
  }

  if (hexCount > 4000) {
    issues.push('Map size may cause significant performance issues');
  }

  if (config.elevation?.enabled && hexCount > 1800) {
    issues.push('Elevation on large maps may impact performance');
  }

  if (config.features) {
    const featureCount = Object.values(config.features).filter(f => f.enabled).length;
    if (featureCount > 5 && hexCount > 1200) {
      issues.push('Many features on large maps may slow generation');
    }
  }

  return {
    withinLimits: issues.length === 0,
    issues
  };
}

/* -------------------------------------------- */
/*  Exports                                      */
/* -------------------------------------------- */

export default {
  validateGenerationConfig,
  isValidHexType,
  isValidTerrainType,
  sanitizeSceneName,
  clamp,
  normalizeTerrainPercentages,
  checkPerformanceLimits
};
