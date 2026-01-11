# Debug Hex Grid Alignment

## Current Problem
Tiles are not aligning with Foundry's hex grid despite our calculations.

## What We Need to Find Out

Run this in the Foundry console to see Foundry's actual grid values:

```javascript
// Check current scene grid configuration
console.log('Scene grid config:', {
  type: canvas.scene.grid.type,
  size: canvas.scene.grid.size,
  distance: canvas.scene.grid.distance
});

// Get the actual hex center for position [0,0], [0,1], [1,0], [1,1]
for (let row = 0; row < 3; row++) {
  for (let col = 0; col < 3; col++) {
    // Convert grid coordinates to pixel coordinates
    const px = canvas.grid.grid.getPixelsFromGridPosition(row, col);
    console.log(`Grid [${row},${col}] -> Pixels:`, px);
  }
}

// Also check if there's a getCenter method
console.log('Grid methods:', Object.getOwnPropertyNames(Object.getPrototypeOf(canvas.grid.grid)));
```

## The Real Issue

Foundry has its own coordinate system and we should be using:
- `canvas.grid.grid.getPixelsFromGridPosition(row, col)`
OR
- `canvas.grid.grid.getCenter(x, y)` where x,y are pixel coordinates

We should NOT be calculating hex positions manually!
