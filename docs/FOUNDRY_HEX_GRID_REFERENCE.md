# Foundry VTT Hexagonal Grid Reference

## Critical Information for Hex Grid Implementation

This document contains essential information about how Foundry VTT handles hexagonal grids, particularly for HEXODDR (flat-top odd-row offset) grids.

---

## Tile Positioning in Foundry

### Anchor Point: Top-Left Corner

**All tiles in Foundry VTT are positioned by their top-left corner.**

From the official TileData interface documentation:
- **x**: "The x-coordinate position of the top-left corner of the tile"
- **y**: "The y-coordinate position of the top-left corner of the tile"

### Tile Bounding Box

Given a tile with properties `{x, y, width, height}`:
- **Top-left corner**: (x, y)
- **Top-right corner**: (x + width, y)
- **Bottom-left corner**: (x, y + height)
- **Bottom-right corner**: (x + width, y + height)

### No Configurable Anchor Points

**Foundry v13 does NOT support configurable anchor points for tiles.**

Tiles always use top-left corner positioning. There is an open feature request (GitHub Issue #9087) for adding configurable anchor points (center, edge midpoints, vertices), particularly useful for hexagonal grids.

### Centering Tiles on a Point

To center a tile image on a specific coordinate (cx, cy):

```javascript
const tileData = {
  x: cx - (width / 2),   // Subtract half width
  y: cy - (height / 2),  // Subtract half height
  width: width,
  height: height
};
```

---

## HEXODDR Grid Configuration

### What is HEXODDR?

**HEXODDR** = "Odd-Row Offset, Flat-Top Hexagons"

- Hexagons are **flat-topped** (flat edges on top/bottom, pointed vertices on left/right)
- **Column-based** arrangement
- **Odd-numbered rows** are horizontally offset from even rows
- Uses **offset coordinates** (row, column)

### Grid Size Parameter

**For flat-top hexagons (HEXODDR), `grid.size` represents the vertical distance from top-to-bottom of the hexagon.**

From Foundry's official documentation:

> "The 'size' of a hexagon (the distance from a hexagon's centre to a vertex) is set to be equal to the grid size divided by √3, which makes the distance from top-to-bottom on a flat-topped hexagon equal to the grid size."

### Mathematical Relationships

Given `grid.size` for HEXODDR:

```javascript
// Circumradius (center to vertex distance)
const circumradius = grid.size / Math.sqrt(3);

// Hex dimensions
const hexHeight = grid.size;                           // Top-to-bottom
const hexWidth = (2 * grid.size) / Math.sqrt(3);       // Flat-edge-to-flat-edge
// OR simplified: hexWidth = grid.size * 1.1547

// Alternative formulation using circumradius
const hexHeight = circumradius * Math.sqrt(3);         // = grid.size
const hexWidth = circumradius * 2;                     // Point-to-point
```

### Hex Center Spacing

**Horizontal spacing** (distance between hex centers in same row):
```javascript
const horizontalSpacing = (3/2) * circumradius;
// OR: horizontalSpacing = grid.size * 0.866;
// OR: horizontalSpacing = hexWidth * 0.75;
```

**Vertical spacing** (distance between hex centers in adjacent rows):
```javascript
const verticalSpacing = grid.size; // Same as hex height
```

**Offset for odd rows**:
```javascript
const rowOffset = horizontalSpacing / 2;
// Odd-numbered rows shift right by half the horizontal spacing
```

### Correct Grid Configuration

For a hex with user-specified `hexSize` (which represents the visual appearance):

```javascript
// hexSize is the radius (center to vertex) we want for visual appearance
const hexSize = 100; // Example: user wants 100px radius hexes

// For HEXODDR, grid.size should be the HEIGHT
const gridSize = hexSize * Math.sqrt(3);

// Scene grid configuration
const sceneData = {
  grid: {
    type: CONST.GRID_TYPES.HEXODDR,
    size: gridSize,  // IMPORTANT: This is the hex HEIGHT, not width or radius!
    distance: 30,    // Real-world distance (e.g., 30 meters per hex)
    units: 'm'
  }
};
```

### Common Mistakes

❌ **WRONG**: Setting `grid.size = hexSize * 2` (this is the width, not height)
❌ **WRONG**: Setting `grid.size = hexSize` (this is the radius, not height)
✅ **CORRECT**: Setting `grid.size = hexSize * Math.sqrt(3)` (this is the height)

---

## Grid Coordinate System

### Offset Coordinates

HEXODDR uses **offset coordinates** `{i, j}` where:
- `i` = row index (0-based, increases downward)
- `j` = column index (0-based, increases rightward)

### Getting Hex Center from Coordinates

Use Foundry's built-in method:

```javascript
const offset = { i: row, j: col };
const centerPoint = scene.grid.getCenterPoint(offset);
// Returns: { x: pixelX, y: pixelY }
```

**Important**: `getCenterPoint()` returns positions relative to the scene's grid origin (0, 0).

### Grid Origin and Padding

**The grid starts at (0, 0) in the scene coordinate space.**

If you add padding to your scene (by increasing scene width/height), you must:
1. Either adjust tile positions by adding the padding offset
2. Or use the scene's `padding` property (though this affects the viewport, not the grid)

**Current approach in this module**:
- Scene width/height includes padding
- Grid starts at (0, 0)
- Tile positions = `getCenterPoint(offset) + paddingOffset`

---

## Hexagon Drawing

### Flat-Top Hexagon Vertices

To draw a flat-top hexagon with circumradius `r` centered at (cx, cy):

```javascript
// Starting angle: -π/6 (top-right vertex)
const angleOffset = -Math.PI / 6;

const vertices = [];
for (let i = 0; i < 6; i++) {
  const angle = angleOffset + (Math.PI / 3) * i; // 60° increments
  const x = cx + r * Math.cos(angle);
  const y = cy + r * Math.sin(angle);
  vertices.push({ x, y });
}

// Vertices order (starting from top-right, going clockwise):
// 0: Top-right
// 1: Right
// 2: Bottom-right
// 3: Bottom-left
// 4: Left
// 5: Top-left
```

### Canvas Sizing for Hex Images

For a flat-top hexagon with circumradius `r`:

```javascript
// Bounding box dimensions
const canvasWidth = r * 2;              // Point-to-point horizontally
const canvasHeight = r * Math.sqrt(3);  // Flat-edge-to-flat-edge vertically

// BUT: To prevent clipping, use full height
const canvasHeight = r * 2;  // Includes the pointed vertices

// Center of canvas
const centerX = canvasWidth / 2;
const centerY = canvasHeight / 2;

// Draw hex slightly smaller to prevent overlap
const hexRadius = r * 0.98;
```

---

## Scene Dimension Calculations

### Width Calculation

For a grid of `width` columns of flat-top hexes:

```javascript
// First column takes full hex width
// Subsequent columns overlap by 25% (add 75% width each)
const hexWidth = gridSize * (2 / Math.sqrt(3));
const sceneWidth = hexWidth + ((width - 1) * hexWidth * 0.75);
```

**Why 0.75?**
- Hex centers are spaced at `0.75 × hexWidth` horizontally
- Each additional column only adds 75% of a hex width due to overlap

### Height Calculation

For a grid of `height` rows of flat-top hexes:

```javascript
const hexHeight = gridSize;  // grid.size IS the height for HEXODDR
const sceneHeight = height * hexHeight + (hexHeight * 0.5);
```

**Why +0.5 hexHeight?**
- Odd rows are offset vertically by half a hex height
- Need extra space at bottom to accommodate the offset

### Padding

Add padding to ensure hexes at edges are fully visible:

```javascript
const padding = hexSize * 1.5;  // 1.5× the circumradius
const totalWidth = sceneWidth + (padding * 2);
const totalHeight = sceneHeight + (padding * 2);
```

---

## Debugging Hex Alignment Issues

### Common Problems

1. **Hexes off-grid**: Grid size calculated incorrectly
2. **Wrong number of hexes**: Scene dimensions too small or width/height calculation wrong
3. **Hexes overlap incorrectly**: Horizontal spacing calculation wrong (should be 0.75 × hexWidth)
4. **Hexes offset from grid**: Padding not applied to tile positions

### Verification Steps

1. **Check grid.size**:
   ```javascript
   console.log('Grid size:', scene.grid.size);
   console.log('Expected (hexSize × √3):', hexSize * Math.sqrt(3));
   ```

2. **Check hex center positions**:
   ```javascript
   const center00 = scene.grid.getCenterPoint({ i: 0, j: 0 });
   const center01 = scene.grid.getCenterPoint({ i: 0, j: 1 });
   const center10 = scene.grid.getCenterPoint({ i: 1, j: 0 });
   console.log('(0,0):', center00);
   console.log('(0,1):', center01);
   console.log('(1,0):', center10);
   ```

3. **Check scene dimensions**:
   ```javascript
   console.log('Scene:', scene.width, 'x', scene.height);
   console.log('Grid size:', scene.grid.size);
   console.log('Grid type:', scene.grid.type);
   ```

4. **Verify tile positions match grid**:
   - Turn on grid overlay (high alpha)
   - Check if tile centers align with grid hex centers
   - Count visible hexes

---

## References

### Official Foundry Documentation
- [TileData API Documentation (v13)](https://foundryvtt.com/api/interfaces/foundry.documents.types.TileData.html)
- [HexagonalGrid API Documentation (v13)](https://foundryvtt.com/api/classes/foundry.grid.HexagonalGrid.html)
- [GRID_TYPES Constants](https://foundryvtt.com/api/variables/foundry.CONST.GRID_TYPES.html)
- [Tiles User Guide](https://foundryvtt.com/article/tiles/)

### External Resources
- [Red Blob Games: Hexagonal Grids](https://www.redblobgames.com/grids/hexagons/) - The definitive guide to hex grid math
- [GitHub Issue #9087](https://github.com/foundryvtt/foundryvtt/issues/9087) - Feature request for configurable tile anchor points

### Related Modules
- [Better Hexagonal Tiles](https://github.com/hitcherland/FoundryVTT-Better-Hexagonal-Tiles) - Adjusts hex tile rendering for better alignment

---

## Summary: Key Formulas

For HEXODDR with user-specified `hexSize` (circumradius):

```javascript
// Grid configuration
const gridSize = hexSize * Math.sqrt(3);  // Grid.size = hex HEIGHT

// Hex dimensions
const hexHeight = gridSize;
const hexWidth = gridSize * (2 / Math.sqrt(3));  // = hexSize * 2

// Scene dimensions
const sceneWidth = hexWidth + ((numColumns - 1) * hexWidth * 0.75);
const sceneHeight = (numRows * hexHeight) + (hexHeight * 0.5);

// Tile positioning
const centerPoint = scene.grid.getCenterPoint({ i: row, j: col });
const tileX = centerPoint.x + padding - (tileWidth / 2);
const tileY = centerPoint.y + padding - (tileHeight / 2);
```

---

**Last Updated**: 2026-01-11
**Foundry Version**: v13
**Module**: Hex Battlegrounds v1.0.0
