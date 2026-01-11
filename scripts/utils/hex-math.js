/**
 * Hex Grid Mathematics
 *
 * Based on Red Blob Games hex grid reference:
 * https://www.redblobgames.com/grids/hexagons/
 *
 * Supports both flat-top and pointy-top hexagons
 * Supports offset coordinates (odd-r, even-r, odd-q, even-q)
 * Supports cube coordinates for hex math operations
 */

/* -------------------------------------------- */
/*  Coordinate Systems                           */
/* -------------------------------------------- */

/**
 * Convert offset coordinates to cube coordinates
 * @param {number} col - Column (x in offset coordinates)
 * @param {number} row - Row (y in offset coordinates)
 * @param {string} offsetType - 'odd-r', 'even-r', 'odd-q', 'even-q'
 * @returns {Object} { q, r, s } cube coordinates
 */
export function offsetToCube(col, row, offsetType = 'odd-r') {
  let q, r, s;

  switch (offsetType) {
    case 'odd-r':
      q = col - (row - (row & 1)) / 2;
      r = row;
      break;

    case 'even-r':
      q = col - (row + (row & 1)) / 2;
      r = row;
      break;

    case 'odd-q':
      q = col;
      r = row - (col - (col & 1)) / 2;
      break;

    case 'even-q':
      q = col;
      r = row - (col + (col & 1)) / 2;
      break;

    default:
      throw new Error(`Unknown offset type: ${offsetType}`);
  }

  s = -q - r;
  return { q, r, s };
}

/**
 * Convert cube coordinates to offset coordinates
 * @param {number} q - Q coordinate
 * @param {number} r - R coordinate
 * @param {string} offsetType - 'odd-r', 'even-r', 'odd-q', 'even-q'
 * @returns {Object} { col, row } offset coordinates
 */
export function cubeToOffset(q, r, offsetType = 'odd-r') {
  let col, row;

  switch (offsetType) {
    case 'odd-r':
      col = q + (r - (r & 1)) / 2;
      row = r;
      break;

    case 'even-r':
      col = q + (r + (r & 1)) / 2;
      row = r;
      break;

    case 'odd-q':
      col = q;
      row = r + (q - (q & 1)) / 2;
      break;

    case 'even-q':
      col = q;
      row = r + (q + (q & 1)) / 2;
      break;

    default:
      throw new Error(`Unknown offset type: ${offsetType}`);
  }

  return { col, row };
}

/* -------------------------------------------- */
/*  Pixel Coordinates                            */
/* -------------------------------------------- */

/**
 * Convert hex coordinates to pixel coordinates (center of hex)
 * @param {number} col - Column
 * @param {number} row - Row
 * @param {number} hexSize - Hex size in pixels
 * @param {boolean} pointyTop - True for pointy-top, false for flat-top
 * @param {string} offsetType - Offset coordinate type
 * @returns {Object} { x, y } pixel coordinates
 */
export function hexToPixel(col, row, hexSize, pointyTop = false, offsetType = 'odd-r') {
  const cube = offsetToCube(col, row, offsetType);

  if (pointyTop) {
    // Pointy-top orientation
    const x = hexSize * (Math.sqrt(3) * cube.q + Math.sqrt(3) / 2 * cube.r);
    const y = hexSize * (3 / 2 * cube.r);
    return { x, y };
  } else {
    // Flat-top orientation
    const x = hexSize * (3 / 2 * cube.q);
    const y = hexSize * (Math.sqrt(3) / 2 * cube.q + Math.sqrt(3) * cube.r);
    return { x, y };
  }
}

/**
 * Convert pixel coordinates to hex coordinates
 * @param {number} x - X pixel coordinate
 * @param {number} y - Y pixel coordinate
 * @param {number} hexSize - Hex size in pixels
 * @param {boolean} pointyTop - True for pointy-top, false for flat-top
 * @param {string} offsetType - Offset coordinate type
 * @returns {Object} { col, row } hex coordinates
 */
export function pixelToHex(x, y, hexSize, pointyTop = false, offsetType = 'odd-r') {
  let q, r;

  if (pointyTop) {
    // Pointy-top orientation
    q = (Math.sqrt(3) / 3 * x - 1 / 3 * y) / hexSize;
    r = (2 / 3 * y) / hexSize;
  } else {
    // Flat-top orientation
    q = (2 / 3 * x) / hexSize;
    r = (-1 / 3 * x + Math.sqrt(3) / 3 * y) / hexSize;
  }

  // Round to nearest hex using cube coordinates
  const cube = cubeRound(q, r, -q - r);
  return cubeToOffset(cube.q, cube.r, offsetType);
}

/**
 * Round fractional cube coordinates to nearest hex
 * @param {number} q - Q coordinate
 * @param {number} r - R coordinate
 * @param {number} s - S coordinate
 * @returns {Object} { q, r, s } rounded cube coordinates
 */
function cubeRound(q, r, s) {
  let rq = Math.round(q);
  let rr = Math.round(r);
  let rs = Math.round(s);

  const qDiff = Math.abs(rq - q);
  const rDiff = Math.abs(rr - r);
  const sDiff = Math.abs(rs - s);

  if (qDiff > rDiff && qDiff > sDiff) {
    rq = -rr - rs;
  } else if (rDiff > sDiff) {
    rr = -rq - rs;
  } else {
    rs = -rq - rr;
  }

  return { q: rq, r: rr, s: rs };
}

/* -------------------------------------------- */
/*  Distance & Neighbors                         */
/* -------------------------------------------- */

/**
 * Calculate distance between two hexes (in hexes)
 * @param {number} col1 - First hex column
 * @param {number} row1 - First hex row
 * @param {number} col2 - Second hex column
 * @param {number} row2 - Second hex row
 * @param {string} offsetType - Offset coordinate type
 * @returns {number} Distance in hexes
 */
export function hexDistance(col1, row1, col2, row2, offsetType = 'odd-r') {
  const cube1 = offsetToCube(col1, row1, offsetType);
  const cube2 = offsetToCube(col2, row2, offsetType);

  return (
    Math.abs(cube1.q - cube2.q) +
    Math.abs(cube1.r - cube2.r) +
    Math.abs(cube1.s - cube2.s)
  ) / 2;
}

/**
 * Get all neighbors of a hex
 * @param {number} col - Column
 * @param {number} row - Row
 * @param {string} offsetType - Offset coordinate type
 * @returns {Array<Object>} Array of { col, row } neighbor coordinates
 */
export function getNeighbors(col, row, offsetType = 'odd-r') {
  const cube = offsetToCube(col, row, offsetType);
  const cubeDirections = [
    { q: 1, r: 0, s: -1 },
    { q: 1, r: -1, s: 0 },
    { q: 0, r: -1, s: 1 },
    { q: -1, r: 0, s: 1 },
    { q: -1, r: 1, s: 0 },
    { q: 0, r: 1, s: -1 }
  ];

  const neighbors = [];
  for (const dir of cubeDirections) {
    const neighborCube = {
      q: cube.q + dir.q,
      r: cube.r + dir.r,
      s: cube.s + dir.s
    };
    neighbors.push(cubeToOffset(neighborCube.q, neighborCube.r, offsetType));
  }

  return neighbors;
}

/**
 * Get hexes in a ring around a center hex
 * @param {number} col - Center column
 * @param {number} row - Center row
 * @param {number} radius - Ring radius
 * @param {string} offsetType - Offset coordinate type
 * @returns {Array<Object>} Array of { col, row } hex coordinates
 */
export function getHexRing(col, row, radius, offsetType = 'odd-r') {
  if (radius === 0) return [{ col, row }];

  const center = offsetToCube(col, row, offsetType);
  const results = [];

  // Start at a hex on the ring
  let cube = {
    q: center.q + radius,
    r: center.r - radius,
    s: center.s
  };

  // Directions for walking around the ring
  const directions = [
    { q: 0, r: 1, s: -1 },
    { q: -1, r: 1, s: 0 },
    { q: -1, r: 0, s: 1 },
    { q: 0, r: -1, s: 1 },
    { q: 1, r: -1, s: 0 },
    { q: 1, r: 0, s: -1 }
  ];

  // Walk around the ring
  for (let i = 0; i < 6; i++) {
    for (let j = 0; j < radius; j++) {
      results.push(cubeToOffset(cube.q, cube.r, offsetType));
      cube = {
        q: cube.q + directions[i].q,
        r: cube.r + directions[i].r,
        s: cube.s + directions[i].s
      };
    }
  }

  return results;
}

/**
 * Get all hexes within a radius of a center hex
 * @param {number} col - Center column
 * @param {number} row - Center row
 * @param {number} radius - Radius
 * @param {string} offsetType - Offset coordinate type
 * @returns {Array<Object>} Array of { col, row } hex coordinates
 */
export function getHexesInRadius(col, row, radius, offsetType = 'odd-r') {
  const results = [{ col, row }]; // Include center

  for (let r = 1; r <= radius; r++) {
    results.push(...getHexRing(col, row, r, offsetType));
  }

  return results;
}

/* -------------------------------------------- */
/*  Line & Path Finding                          */
/* -------------------------------------------- */

/**
 * Get hexes along a line from start to end
 * @param {number} col1 - Start column
 * @param {number} row1 - Start row
 * @param {number} col2 - End column
 * @param {number} row2 - End row
 * @param {string} offsetType - Offset coordinate type
 * @returns {Array<Object>} Array of { col, row } hex coordinates along line
 */
export function getHexLine(col1, row1, col2, row2, offsetType = 'odd-r') {
  const cube1 = offsetToCube(col1, row1, offsetType);
  const cube2 = offsetToCube(col2, row2, offsetType);

  const distance = Math.max(
    Math.abs(cube1.q - cube2.q),
    Math.abs(cube1.r - cube2.r),
    Math.abs(cube1.s - cube2.s)
  );

  const results = [];
  for (let i = 0; i <= distance; i++) {
    const t = distance === 0 ? 0 : i / distance;
    const cube = {
      q: cube1.q + (cube2.q - cube1.q) * t,
      r: cube1.r + (cube2.r - cube1.r) * t,
      s: cube1.s + (cube2.s - cube1.s) * t
    };
    const rounded = cubeRound(cube.q, cube.r, cube.s);
    results.push(cubeToOffset(rounded.q, rounded.r, offsetType));
  }

  return results;
}

/* -------------------------------------------- */
/*  Utilities                                    */
/* -------------------------------------------- */

/**
 * Check if a hex coordinate is valid within map bounds
 * @param {number} col - Column
 * @param {number} row - Row
 * @param {number} width - Map width
 * @param {number} height - Map height
 * @returns {boolean} True if within bounds
 */
export function isValidHex(col, row, width, height) {
  return col >= 0 && col < width && row >= 0 && row < height;
}

/**
 * Get hex corners for rendering
 * @param {number} x - Center X pixel coordinate
 * @param {number} y - Center Y pixel coordinate
 * @param {number} hexSize - Hex size in pixels
 * @param {boolean} pointyTop - True for pointy-top, false for flat-top
 * @returns {Array<Object>} Array of { x, y } corner coordinates
 */
export function getHexCorners(x, y, hexSize, pointyTop = false) {
  const corners = [];
  const angleOffset = pointyTop ? 0 : Math.PI / 6;

  for (let i = 0; i < 6; i++) {
    const angle = angleOffset + (Math.PI / 3) * i;
    corners.push({
      x: x + hexSize * Math.cos(angle),
      y: y + hexSize * Math.sin(angle)
    });
  }

  return corners;
}
