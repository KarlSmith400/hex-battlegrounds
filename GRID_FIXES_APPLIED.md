# Grid Alignment Fixes Applied

## Date: 2026-01-11

## Issues Identified

### Problem 1: Wrong Number of Hexes
**Reported**: 20×15 map only showing ~17 columns visible
**Cause**: Grid size was incorrectly set to `hexSize * 2` (the width) instead of `hexSize * Math.sqrt(3)` (the height)

### Problem 2: Tiles Misaligned with Grid
**Reported**: Tiles placed on fractional positions, not aligning with Foundry's grid overlay
**Cause**: Tile placer was interpreting grid.size as width when it should be height for HEXODDR

### Problem 3: Hex Positioning Off-Grid
**Reported**: First row starting with half-hex is acceptable but hexes don't align with grid
**Cause**: Dimension calculations in tile-placer.js had height/width swapped

---

## Root Cause Analysis

### Foundry's HEXODDR Grid System

For **HEXODDR** (Odd-Row offset, flat-top hexagons):
- `grid.size` represents the **HEIGHT** of the hexagon (top-to-bottom distance)
- NOT the width, NOT the radius, NOT the spacing between centers
- Formula: `grid.size = hexHeight = circumradius × √3`

### Mathematical Relationships

Given user-specified `hexSize` (circumradius):
```
gridSize = hexSize × √3         (height of hex)
hexHeight = gridSize            (same as grid.size)
hexWidth = gridSize × (2 / √3)  (width of hex)
         = hexSize × 2           (point-to-point)
```

---

## Fixes Applied

### Fix 1: scene-builder.js (Line 111)

**Before**:
```javascript
size: hexSize * 2, // Grid size (distance between hex centers)
```

**After**:
```javascript
size: hexSize * Math.sqrt(3), // Grid size = hex HEIGHT for flat-top hexagons
```

**Rationale**: Grid.size must equal the hex height for HEXODDR grids per Foundry documentation.

---

### Fix 2: tile-placer.js (Lines 70-105)

**Before**:
```javascript
if (isFlatTop) {
  // Flat-top: width is the full size, height is sqrt(3)/2 * width
  hexWidth = gridSize;
  hexHeight = gridSize * Math.sqrt(3) / 2;
}
```

**After**:
```javascript
if (isFlatTop) {
  // Flat-top: grid.size IS the height, width is (2/√3) × height
  hexHeight = gridSize;
  hexWidth = gridSize * (2 / Math.sqrt(3));  // = gridSize * 1.1547
}

// Calculate hexSize (circumradius) from grid.size
// For flat-top: hexSize = grid.size / √3
const hexSize = gridSize / Math.sqrt(3);

// Scene builder adds padding of hexSize * 1.5
const padding = hexSize * 1.5;
```

**Rationale**: Correctly interprets grid.size as height, not width. Recalculates hexSize and padding correctly.

---

### Fix 3: tile-placer.js (Lines 151-156) - Already Fixed

**Current code** (correct):
```javascript
// Add padding offset since scene has padding on all sides
// The grid system calculates from (0,0) but our hexes should start at (padding, padding)
return {
  x: centerPoint.x + dimensions.padding,
  y: centerPoint.y + dimensions.padding
};
```

**Rationale**: Grid starts at (0,0) but scene has padding, so tile positions need padding offset.

---

## Expected Results After Fixes

### Correct Grid Alignment
✅ Foundry's grid overlay will perfectly align with generated hex tiles
✅ Hex centers will match grid hex centers
✅ All 20 columns will be visible for a 20×15 map
✅ Manual hex counting will match width×height configuration

### Correct Hex Spacing
✅ Horizontal spacing: 75% of hexWidth (correct overlap)
✅ Vertical spacing: 100% of hexHeight (full height per row)
✅ Odd-row offset: Shifted right by half horizontal spacing

### Correct Scene Dimensions
✅ Scene width: `hexWidth + ((width-1) × hexWidth × 0.75) + padding×2`
✅ Scene height: `(height × hexHeight) + (hexHeight × 0.5) + padding×2`
✅ Padding: `hexSize × 1.5` on all sides

---

## Testing Instructions

### 1. Restart Foundry
Close Foundry VTT completely and restart to reload the module with fixes.

### 2. Generate Test Map (20×15)
```javascript
// Use dialog or console
await game.modules.get('hex-battlegrounds').api.generate({
  name: "Grid Test 20x15",
  width: 20,
  height: 15,
  hexSize: 100,
  terrain: {
    grass: 0.5,
    forest: 0.2,
    hills: 0.2,
    water: 0.1
  }
});
```

### 3. Verify Grid Alignment
1. Open the generated scene
2. Enable grid overlay (set alpha to 1.0 if needed)
3. Zoom in to 100-200%
4. Check that:
   - Hex tile edges align with grid hex edges
   - Hex tile centers align with grid hex centers
   - Grid overlay matches tile shapes perfectly

### 4. Manual Hex Count
Count hexes manually:
- **Columns**: Should count exactly 20 hexes across
- **Rows**: Should count exactly 15 hexes down
- First column may show half-hex (normal for HEXODDR)
- Last column should be fully visible

### 5. Test Different Sizes
Generate maps with various dimensions:
- **15×10** (small skirmish)
- **20×15** (standard)
- **30×20** (large battle)
- **40×15** (wide map) - Previously problematic

All should show correct number of hexes and perfect grid alignment.

---

## Additional Changes

### New Documentation File
Created `docs/FOUNDRY_HEX_GRID_REFERENCE.md` containing:
- Complete explanation of HEXODDR grid system
- Mathematical formulas and relationships
- Tile positioning anchor point information (top-left corner)
- Common mistakes and debugging steps
- References to official Foundry documentation

This serves as a permanent reference for future development and troubleshooting.

---

## Verification Checklist

After restart and regeneration:

- [ ] Grid overlay matches hex tile shapes
- [ ] Hex tile centers align with grid centers
- [ ] All 20 columns visible on 20×15 map
- [ ] All 15 rows visible on 20×15 map
- [ ] No hexes placed off-grid or on fractional positions
- [ ] Padding visible on all four sides
- [ ] Scene dimensions calculated correctly
- [ ] No console errors during generation
- [ ] Grid.size value is `hexSize × √3` (verify in scene config)

---

## Technical Details

### Grid Configuration (HEXODDR)
```javascript
grid: {
  type: CONST.GRID_TYPES.HEXODDR,  // Value: 2
  size: 173.2,                      // hexSize(100) × √3 ≈ 173.2
  distance: 30,                     // Real-world meters
  units: 'm'
}
```

### Hex Dimensions (hexSize=100)
```javascript
circumradius: 100       // Center to vertex
hexHeight: 173.2        // Top to bottom (= grid.size)
hexWidth: 200           // Point to point (= hexSize × 2)
```

### Scene Dimensions (20×15, hexSize=100)
```javascript
// Calculate scene content area
hexWidth: 200
hexHeight: 173.2
contentWidth: 200 + (19 × 200 × 0.75) = 3050
contentHeight: (15 × 173.2) + (173.2 × 0.5) = 2684.8

// Add padding
padding: 150  (hexSize × 1.5)
totalWidth: 3050 + 300 = 3350
totalHeight: 2684.8 + 300 = 2984.8
```

---

## References

- **Official Foundry VTT API**: [HexagonalGrid Documentation](https://foundryvtt.com/api/classes/foundry.grid.HexagonalGrid.html)
- **Red Blob Games**: [Hexagonal Grids Guide](https://www.redblobgames.com/grids/hexagons/)
- **Module Documentation**: `docs/FOUNDRY_HEX_GRID_REFERENCE.md`

---

**Status**: ✅ Fixes Applied - Ready for Testing

**Next Step**: Restart Foundry and generate a test map to verify all hexes align correctly with the grid.
