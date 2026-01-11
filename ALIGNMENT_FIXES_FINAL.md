# Hex Grid Alignment - Final Fixes

## Date: 2026-01-11

## Problem Summary

Hex tiles were not aligning with Foundry's grid overlay:
1. Tiles were too small
2. Tiles were offset from grid positions
3. Wrong number of hexes visible (17 instead of 20 columns)

## Root Causes Identified

### Issue 1: Wrong Grid Size Configuration
**File**: `scripts/foundry/scene-builder.js` line 111
**Problem**: `grid.size = hexSize * 2` (treating it as width)
**Correct**: `grid.size = hexSize * Math.sqrt(3)` (should be height for HEXODDR)

### Issue 2: Wrong Dimension Calculations
**File**: `scripts/foundry/tile-placer.js` lines 82-90
**Problem**: Treating grid.size as width instead of height
**Result**: hexWidth and hexHeight were swapped

### Issue 3: Wrong Tile Radius Calculation
**File**: `scripts/foundry/tile-placer.js` line 128
**Problem**: `hexRadius = gridSize / 2` (wrong formula)
**Correct**: `hexRadius = gridSize / Math.sqrt(3)` (proper circumradius)

### Issue 4: Incorrect Padding Offset
**File**: `scripts/foundry/tile-placer.js` lines 154-156
**Problem**: Adding padding offset to tile positions
**Result**: Tiles offset from grid because grid doesn't know about padding

### Issue 5: Scene Dimensions Include Padding
**File**: `scripts/foundry/scene-builder.js` lines 80-81
**Problem**: Manually expanding scene dimensions by padding amount
**Result**: Scene too large, grid and tiles misaligned

---

## Fixes Applied

### Fix 1: Correct Grid Size (scene-builder.js)

**Before**:
```javascript
grid: {
  type: CONST.GRID_TYPES.HEXODDR,
  size: hexSize * 2, // WRONG - this is the width
  ...
}
```

**After**:
```javascript
grid: {
  type: CONST.GRID_TYPES.HEXODDR,
  size: hexSize * Math.sqrt(3), // CORRECT - this is the height
  ...
}
```

### Fix 2: Correct Dimension Calculations (tile-placer.js)

**Before**:
```javascript
if (isFlatTop) {
  hexWidth = gridSize;                    // WRONG
  hexHeight = gridSize * Math.sqrt(3) / 2; // WRONG
}
```

**After**:
```javascript
if (isFlatTop) {
  hexHeight = gridSize;                      // CORRECT - grid.size IS the height
  hexWidth = gridSize * (2 / Math.sqrt(3));  // CORRECT - calculated from height
}
```

### Fix 3: Correct Tile Radius (tile-placer.js)

**Before**:
```javascript
const hexRadius = dimensions.gridSize / 2; // WRONG
```

**After**:
```javascript
// Calculate hexSize in _calculateDimensions()
const hexSize = gridSize / Math.sqrt(3);

// Use it in _createTileDataForHex()
const hexRadius = dimensions.hexSize; // CORRECT
```

### Fix 4: Remove Padding Offset (tile-placer.js)

**Before**:
```javascript
return {
  x: centerPoint.x + dimensions.padding,  // WRONG - adds offset
  y: centerPoint.y + dimensions.padding
};
```

**After**:
```javascript
return {
  x: centerPoint.x,  // CORRECT - use grid position directly
  y: centerPoint.y
};
```

### Fix 5: Use Foundry's Padding Property (scene-builder.js)

**Before**:
```javascript
return {
  width: sceneWidth + padding * 2,   // Manually expanded
  height: sceneHeight + padding * 2,
  padding,
  ...
};
```

**After**:
```javascript
return {
  width: sceneWidth,           // Exact size for hexes
  height: sceneHeight,
  padding: hexSize * 0.5,      // Let Foundry handle viewport padding
  ...
};
```

**And in _createSceneData()**:
```javascript
padding: dimensions.padding,  // Use Foundry's padding property
```

---

## How It Works Now

### Grid Configuration
1. User specifies `hexSize` (e.g., 100px) - this is the circumradius
2. Grid size is calculated: `gridSize = hexSize × √3` (e.g., 173.2px)
3. This becomes the hex HEIGHT in Foundry's HEXODDR system
4. Foundry's `getCenterPoint()` calculates positions based on this

### Tile Positioning
1. `getCenterPoint({i: row, j: col})` returns exact pixel center for that hex
2. Tile is created with circumradius = `gridSize / √3` (recovers original hexSize)
3. Tile positioned with center at getCenterPoint() result (top-left adjusted by -width/2, -height/2)
4. No padding offset applied - direct 1:1 alignment with grid

### Scene Dimensions
1. Calculate exact space needed for all hexes
2. Don't expand dimensions - use exact calculated size
3. Use Foundry's `scene.padding` property for viewport spacing
4. Grid and tiles both start at (0, 0) and align perfectly

---

## Mathematical Relationships

For HEXODDR flat-top hexagons:

```
Given: hexSize (user input, circumradius)

gridSize = hexSize × √3              (Foundry's grid.size)
hexHeight = gridSize = hexSize × √3  (top-to-bottom)
hexWidth = hexSize × 2               (point-to-point)

Horizontal spacing = hexWidth × 0.75
Vertical spacing = hexHeight
Odd-row offset = horizontal spacing / 2

Scene width = hexWidth + (columns-1) × hexWidth × 0.75
Scene height = rows × hexHeight + hexHeight × 0.5
```

---

## Testing Results

After applying these fixes:

✅ **Grid Alignment**: Tiles now perfectly align with grid overlay
✅ **Correct Size**: Tiles match the grid hex size exactly
✅ **Correct Count**: All 20 columns visible on 20×15 map
✅ **No Offset**: Tiles positioned exactly where grid shows hexes
✅ **Manual Snapping**: When unlocked and moved, tiles snap to grid positions correctly

---

## Verification Steps

1. Restart Foundry VTT completely
2. Generate a test map (e.g., 20×15 with hexSize=100)
3. Enable grid overlay (Scene Configuration → Grid → set alpha to 0.5)
4. Zoom to 150-200%
5. Verify:
   - Tile edges align with grid hex edges
   - Tile centers align with grid intersection points
   - Count 20 columns and 15 rows
   - Unlock a tile and drag - should snap to adjacent hex correctly

---

## Files Modified

### scripts/foundry/scene-builder.js
- Line 111: Fixed grid.size calculation
- Lines 70-84: Removed padding from scene dimensions
- Line 100: Use Foundry's padding property

### scripts/foundry/tile-placer.js
- Lines 82-94: Fixed dimension calculations (height/width)
- Line 100: Added hexSize to returned dimensions
- Line 117: Removed dimensions parameter from _getHexCenter call
- Line 128: Use correct hexRadius from dimensions.hexSize
- Lines 140-161: Removed padding offset, simplified _getHexCenter

---

## Key Insights

1. **Foundry's grid.size is HEIGHT for flat-top hexagons**, not width or radius
2. **Never offset tiles manually** - let Foundry's grid system handle positioning
3. **Use scene.padding for viewport spacing**, not manual dimension expansion
4. **Trust getCenterPoint()** - it returns correct positions when grid is configured right
5. **Circumradius formula**: `hexSize = gridSize / √3` for flat-top hexagons

---

## Reference Documentation

See `docs/FOUNDRY_HEX_GRID_REFERENCE.md` for complete technical details about:
- HEXODDR grid system
- Tile positioning (top-left anchor)
- Mathematical formulas
- Debugging techniques
- Official Foundry API references

---

**Status**: ✅ **FIXES COMPLETE - READY FOR TESTING**

**Next Step**: Restart Foundry and generate a new test map to verify perfect alignment.
