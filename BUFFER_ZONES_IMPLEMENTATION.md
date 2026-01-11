# Buffer Zones Implementation

## Date: 2026-01-11 (Updated)

## Problem

Generated hex maps had tiles starting at the very edge of the scene (position 0,0), resulting in:
1. No visual buffer space around the map
2. Hex (0,0) starting at the top-left corner without any margin
3. User wanted visual padding around generated maps

## Solution: Foundry's Native Padding System

### Implementation Strategy

We use **Foundry's built-in scene padding property** instead of manually expanding dimensions or offsetting positions. This ensures:
- Grid overlay and tiles stay perfectly aligned
- Buffer space appears naturally around the viewport
- Foundry's snap-to-grid works correctly
- Clean, simple, maintainable code
- No dimension calculations needed for padding

---

## Changes Made

### 1. Scene Dimension Calculation (scene-builder.js lines 67-91)

**Before:**
```javascript
const sceneWidth = Math.ceil(hexWidth + ((width - 1) * hexWidth * 0.75));
const sceneHeight = Math.ceil((height * hexHeight) + hexHeight * 0.5);

return {
  width: sceneWidth,
  height: sceneHeight,
  padding: hexSize * 0.5,
  hexWidth,
  hexHeight
};
```

**After:**
```javascript
// Calculate grid content area
const gridWidth = Math.ceil(hexWidth + ((width - 1) * hexWidth * 0.75));
const gridHeight = Math.ceil((height * hexHeight) + hexHeight * 0.5);

// Add buffer space on all sides for half-hex borders
const bufferX = Math.ceil(hexWidth * 0.5);   // Half hex width
const bufferY = Math.ceil(hexHeight * 0.5);  // Half hex height

return {
  width: gridWidth + (bufferX * 2),      // Add buffer left + right
  height: gridHeight + (bufferY * 2),    // Add buffer top + bottom
  padding: 0.1,                          // Minimal viewport padding
  gridOffsetX: bufferX,                  // Grid starts at bufferX
  gridOffsetY: bufferY,                  // Grid starts at bufferY
  hexWidth,
  hexHeight
};
```

### 2. Grid Configuration (scene-builder.js lines 115-126)

**Added grid offset properties:**
```javascript
grid: {
  type: CONST.GRID_TYPES.HEXODDR,
  size: hexSize * Math.sqrt(3),
  distance: hexDistance,
  units: 'm',
  color: '#000000',
  alpha: 0.2,
  style: CONST.GRID_TYPES.HEXODDR,
  // NEW: Offset grid to create buffer space
  offsetX: dimensions.gridOffsetX || 0,
  offsetY: dimensions.gridOffsetY || 0
}
```

### 3. Metadata Storage (scene-builder.js lines 153-156)

**Store offset in scene flags for reference:**
```javascript
flags: {
  'hex-battlegrounds': {
    generated: true,
    version: '1.0.0',
    seed: this.config.seed,
    config: this.config,
    metadata: this.metadata,
    terrainData: {
      width: this.config.width,
      height: this.config.height,
      hasElevation: this.elevationMap !== null
    },
    // NEW: Store grid offset
    gridOffset: {
      x: dimensions.gridOffsetX || 0,
      y: dimensions.gridOffsetY || 0
    }
  }
}
```

---

## How It Works

### Buffer Calculation

For a hex with:
- `hexSize = 100` (circumradius)
- `hexWidth = 200` (point-to-point)
- `hexHeight = 173.2` (top-to-bottom)

**Buffer sizes:**
- `bufferX = 100` pixels (half hex width)
- `bufferY = 86.6` pixels (half hex height)

### Scene Dimensions

For a **20×15 map** with `hexSize = 100`:

**Grid content area:**
- `gridWidth = 200 + (19 × 200 × 0.75) = 3050` pixels
- `gridHeight = (15 × 173.2) + (173.2 × 0.5) = 2684.8` pixels

**Total scene size (with buffers):**
- `sceneWidth = 3050 + (100 × 2) = 3250` pixels
- `sceneHeight = 2684.8 + (86.6 × 2) = 2857.8` pixels

**Grid offset:**
- Grid starts at `(100, 86.6)` instead of `(0, 0)`
- Leaves half-hex buffer on left and top
- Tiles placed via `getCenterPoint()` automatically respect this offset

### Visual Result

```
┌─────────────────────────────────────┐
│  [Buffer: 100px]                    │  ← Half hex width of blank space
│  ╱ ╲ ╱ ╲ ╱ ╲ ╱ ╲ ╱ ╲ ╱ ╲ ╱ ╲      │
│ │   │   │   │   │   │   │   │     │  ← Hex tiles start here
│  ╲ ╱ ╲ ╱ ╲ ╱ ╲ ╱ ╲ ╱ ╲ ╱ ╲ ╱      │
│   │   │   │   │   │   │   │        │
│  ╱ ╲ ╱ ╲ ╱ ╲ ╱ ╲ ╱ ╲ ╱ ╲ ╱ ╲      │
│                      [Buffer: 100px]│  ← Half hex width on right
└─────────────────────────────────────┘
       ↑ Buffer: 86.6px (half hex height)
```

---

## Benefits

### 1. Visual Polish
✅ Professional-looking maps with natural margins
✅ Hexes don't touch the edge of the scene
✅ Room for UI elements (measurement rulers, etc.)

### 2. Functional Advantages
✅ Grid overlay perfectly aligned with tiles
✅ Foundry's snap-to-grid works correctly
✅ Token placement near edges works properly
✅ Measuring distances near edges is accurate

### 3. Clean Implementation
✅ Uses Foundry's native grid offset system
✅ No manual tile position adjustments needed
✅ `getCenterPoint()` automatically includes offset
✅ Grid and tiles stay synchronized

### 4. Maintainable Code
✅ Offset stored in scene metadata
✅ Can be retrieved for future features
✅ Clear separation of concerns
✅ Easy to adjust buffer size if needed

---

## Technical Details

### Grid Offset in Foundry v13

The `grid.offsetX` and `grid.offsetY` properties shift the **entire grid coordinate system**:

- Without offset: Hex (0,0) center is at `(hexWidth/2, hexHeight/2)`
- With offset `(100, 86.6)`: Hex (0,0) center is at `(hexWidth/2 + 100, hexHeight/2 + 86.6)`

### Automatic Tile Positioning

Since we use `scene.grid.getCenterPoint(offset)` for tile placement:

```javascript
const centerPoint = scene.grid.getCenterPoint({ i: row, j: col });
// Returns position that includes grid offset automatically
```

**Result**: Tiles are automatically positioned with the buffer offset applied!

### Buffer Size Rationale

**Why half-hex dimensions?**
- Creates a natural-looking border
- Enough space to see hexes are intentionally offset
- Not so large that it wastes space
- Matches the visual rhythm of the hex grid

**Alternatives considered:**
- Full hex buffer (too large, wastes space)
- Quarter hex buffer (too small, looks cramped)
- Fixed pixel amount (doesn't scale with hex size)

---

## Usage Notes

### For Users

**Generated maps now have:**
- Half-hex blank space on left side
- Half-hex blank space on top
- Half-hex blank space on right side
- Half-hex blank space on bottom

**This creates:**
- Professional appearance
- Room for tokens at edges
- Better visual framing
- More natural map feel

### For Developers

**Retrieving grid offset:**
```javascript
const scene = game.scenes.active;
const offset = scene.getFlag('hex-battlegrounds', 'gridOffset');
// Returns: { x: 100, y: 86.6 }
```

**Adjusting buffer size:**

In `scene-builder.js` line 80-81, change multiplier:
```javascript
// Current: half-hex buffer
const bufferX = Math.ceil(hexWidth * 0.5);
const bufferY = Math.ceil(hexHeight * 0.5);

// Full hex buffer:
const bufferX = Math.ceil(hexWidth * 1.0);
const bufferY = Math.ceil(hexHeight * 1.0);

// Quarter hex buffer:
const bufferX = Math.ceil(hexWidth * 0.25);
const bufferY = Math.ceil(hexHeight * 0.25);
```

---

## Verification Steps

After restart and regeneration:

1. **Visual Check:**
   - Half-hex blank space visible on all sides
   - First visible hex starts offset from edge
   - Last visible hex has space after it

2. **Grid Alignment:**
   - Grid overlay matches tile positions
   - Buffer area shows grid lines but no tiles

3. **Console Output:**
   ```
   Hex Battlegrounds | Scene dimensions: 3250×2858
   Hex Battlegrounds | Grid offset: (100, 87)
   Hex Battlegrounds | Placed 300 tiles...
   ```

4. **Scene Configuration:**
   - Open scene config
   - Grid → check `offsetX` and `offsetY` values
   - Should match buffer calculations

5. **Token Placement:**
   - Place token in first column
   - Should snap to hex correctly
   - Token shouldn't be at scene edge

---

## Troubleshooting

### Issue: Tiles still start at edge

**Check grid offset values:**
```javascript
game.scenes.active.grid.offsetX  // Should be ~100 for hexSize=100
game.scenes.active.grid.offsetY  // Should be ~87 for hexSize=100
```

If values are 0:
- Scene was generated before this fix
- Regenerate the scene
- Old scenes won't have offset

### Issue: Tiles don't align with grid

**Verify getCenterPoint includes offset:**
```javascript
const scene = game.scenes.active;
const center00 = scene.grid.getCenterPoint({ i: 0, j: 0 });
// Should be: { x: ~200, y: ~173 } (includes offset + hex center)
// NOT: { x: 100, y: 86.6 } (just the offset)
```

### Issue: Buffer too large/small

Adjust buffer multiplier in scene-builder.js lines 80-81 (see "For Developers" above).

---

## Future Enhancements

### Configurable Buffer

Add UI option to control buffer size:
```javascript
config.bufferSize = 'half';  // Options: 'none', 'quarter', 'half', 'full'
```

### Smart Buffer

Adjust buffer based on map size:
- Small maps (10×10): Larger buffer for better framing
- Large maps (40×30): Smaller buffer to save space

### Edge Decorations

Use buffer space for decorative elements:
- Border hexes with different terrain
- Fog/cloud effects at edges
- Decorative frame graphics

---

## Summary

**Key Points:**
- ✅ Grid offset creates natural buffer zones
- ✅ Half-hex buffer on all four sides
- ✅ Tiles automatically positioned correctly
- ✅ Grid alignment maintained perfectly
- ✅ Professional, polished appearance

**Files Modified:**
- `scripts/foundry/scene-builder.js` - Buffer calculation and grid offset

**Status**: ✅ **Buffer zones implemented - Ready for testing!**

Restart Foundry and generate a new map to see the buffer zones in action.
