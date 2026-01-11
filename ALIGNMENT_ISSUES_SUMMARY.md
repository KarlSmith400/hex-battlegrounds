# Hex Alignment Issues - Summary

## Current Status
✅ Hexagons are properly shaped (6 sides)
✅ Tiles are rectangular, not square (no gray borders)
✅ Elevation visualization working (color + text)
❌ Tiles not aligned with Foundry's hex grid
❌ Tiles overlapping
❌ Size/spacing incorrect

## Root Cause
We're manually calculating hex positions instead of using Foundry's coordinate system directly.

## The Problem with Manual Calculation

Our current approach:
```javascript
x = padding + (col * w * 0.75) + xOffset + (w / 2);
y = padding + (row * h) + (h / 2);
```

This assumes:
- We know the exact padding
- We know the exact hex spacing
- We know the exact offset formula
- Our scene dimensions match exactly

But Foundry has its OWN coordinate system that we should use!

## The Correct Solution

Foundry VTT has built-in methods to convert grid coordinates to pixels:

### Option 1: Use Foundry's Grid Methods (RECOMMENDED)
```javascript
// Foundry v13 has canvas.grid methods
const [x, y] = canvas.grid.getCenter(row, col);
// OR
const point = canvas.grid.getTopLeft(row, col);
```

### Option 2: Calculate Correctly Based on Scene Config
The scene has `grid.size` which is the ACTUAL hex width used by Foundry.
We need to match this exactly, not calculate our own.

## What We Need to Change

1. **Remove manual coordinate calculation**
2. **Use Foundry's grid.getCenter() or similar method**
3. **Match hex size EXACTLY to scene.grid.size**
4. **Remove padding calculations** (Foundry handles this)

## Testing Approach

We need to:
1. Find out what method Foundry v13 uses for hex coordinate conversion
2. Use that method directly
3. Create tiles at EXACTLY those coordinates
4. Size tiles to EXACTLY match grid.size

## Next Steps

Since we don't have direct access to Foundry's API documentation here, we should:
1. Test in the console what methods are available on `canvas.grid`
2. Find the correct method for hex coordinate conversion
3. Rewrite _getHexCenter() to use that method
4. Remove all manual calculations

## Console Commands to Run

```javascript
// Check what's available on canvas.grid
console.log('Grid object:', canvas.grid);
console.log('Grid methods:', Object.getOwnPropertyNames(Object.getPrototypeOf(canvas.grid)));

// Check grid configuration
console.log('Grid config:', {
  type: canvas.grid.type,
  size: canvas.grid.size,
  distance: canvas.grid.distance
});

// Try to get hex centers
console.log('Grid class:', canvas.grid.constructor.name);
```
