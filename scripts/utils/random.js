/**
 * Seeded Random Number Generator
 *
 * Provides deterministic random number generation using a seed value.
 * Based on the Mulberry32 algorithm for fast, high-quality pseudo-random numbers.
 */

/* -------------------------------------------- */
/*  Seeded RNG Class                             */
/* -------------------------------------------- */

export class SeededRandom {
  /**
   * Create a new seeded random number generator
   * @param {number} seed - Seed value (integer)
   */
  constructor(seed) {
    this.seed = seed >>> 0; // Convert to unsigned 32-bit integer
    this.state = this.seed;
  }

  /**
   * Generate next random number (0 to 1)
   * Uses Mulberry32 algorithm
   * @returns {number} Random number between 0 and 1
   */
  random() {
    this.state += 0x6D2B79F5;
    let t = this.state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  /**
   * Generate random integer between min and max (inclusive)
   * @param {number} min - Minimum value
   * @param {number} max - Maximum value
   * @returns {number} Random integer
   */
  randomInt(min, max) {
    return Math.floor(this.random() * (max - min + 1)) + min;
  }

  /**
   * Generate random float between min and max
   * @param {number} min - Minimum value
   * @param {number} max - Maximum value
   * @returns {number} Random float
   */
  randomFloat(min, max) {
    return this.random() * (max - min) + min;
  }

  /**
   * Random boolean with given probability
   * @param {number} probability - Probability of true (0 to 1)
   * @returns {boolean} Random boolean
   */
  randomBool(probability = 0.5) {
    return this.random() < probability;
  }

  /**
   * Pick random element from array
   * @param {Array} array - Array to pick from
   * @returns {*} Random element
   */
  randomChoice(array) {
    if (array.length === 0) return undefined;
    return array[this.randomInt(0, array.length - 1)];
  }

  /**
   * Shuffle array using Fisher-Yates algorithm
   * @param {Array} array - Array to shuffle
   * @returns {Array} Shuffled array (new array)
   */
  shuffle(array) {
    const result = [...array];
    for (let i = result.length - 1; i > 0; i--) {
      const j = this.randomInt(0, i);
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  /**
   * Sample N elements from array without replacement
   * @param {Array} array - Array to sample from
   * @param {number} count - Number of elements to sample
   * @returns {Array} Sampled elements
   */
  sample(array, count) {
    if (count >= array.length) return [...array];
    const shuffled = this.shuffle(array);
    return shuffled.slice(0, count);
  }

  /**
   * Generate random value from weighted choices
   * @param {Array<Object>} choices - Array of { value, weight } objects
   * @returns {*} Selected value
   */
  weightedChoice(choices) {
    const totalWeight = choices.reduce((sum, choice) => sum + choice.weight, 0);
    let random = this.random() * totalWeight;

    for (const choice of choices) {
      random -= choice.weight;
      if (random <= 0) {
        return choice.value;
      }
    }

    return choices[choices.length - 1].value;
  }

  /**
   * Reset the RNG to its initial seed
   */
  reset() {
    this.state = this.seed;
  }

  /**
   * Get current state for serialization
   * @returns {Object} { seed, state }
   */
  getState() {
    return {
      seed: this.seed,
      state: this.state
    };
  }

  /**
   * Restore state from serialized data
   * @param {Object} state - { seed, state }
   */
  setState(state) {
    this.seed = state.seed;
    this.state = state.state;
  }
}

/* -------------------------------------------- */
/*  Helper Functions                             */
/* -------------------------------------------- */

/**
 * Create a seeded RNG from a string seed
 * @param {string} seedString - String to use as seed
 * @returns {SeededRandom} Seeded RNG instance
 */
export function createRNGFromString(seedString) {
  // Simple string hash function
  let hash = 0;
  for (let i = 0; i < seedString.length; i++) {
    const char = seedString.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return new SeededRandom(hash >>> 0);
}

/**
 * Generate a random seed value
 * @returns {number} Random seed
 */
export function generateRandomSeed() {
  return Math.floor(Math.random() * 0xFFFFFFFF);
}

/**
 * Gaussian/normal distribution random number
 * Uses Box-Muller transform
 * @param {SeededRandom} rng - RNG instance
 * @param {number} mean - Mean value
 * @param {number} stdDev - Standard deviation
 * @returns {number} Random value from normal distribution
 */
export function randomGaussian(rng, mean = 0, stdDev = 1) {
  const u1 = rng.random();
  const u2 = rng.random();
  const z0 = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  return z0 * stdDev + mean;
}

/**
 * Perlin noise-like value from coordinates
 * Simple implementation for quick terrain variation
 * @param {number} x - X coordinate
 * @param {number} y - Y coordinate
 * @param {number} seed - Seed value
 * @returns {number} Value between -1 and 1
 */
export function simpleNoise(x, y, seed) {
  const angle = seed + x * 12.9898 + y * 78.233;
  const value = Math.sin(angle) * 43758.5453;
  return (value - Math.floor(value)) * 2 - 1;
}

/* -------------------------------------------- */
/*  Exports                                      */
/* -------------------------------------------- */

export default SeededRandom;
