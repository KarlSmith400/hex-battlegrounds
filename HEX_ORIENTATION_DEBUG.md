# Hex Orientation Debugging

## Current Issue
Tiles are still showing incorrect orientation despite detecting grid type.

## Foundry Hex Grid Types

### Flat-Top Hexagons (⬡)
- Top and bottom edges are FLAT
- Left and right edges are POINTY
- Used by: HEXODDR (1), HEXEVENR (2)
- Starting angle: **0°** (pointing right)
- Angle for flat top: Start at **Math.PI / 6** (30°) or **-Math.PI / 6** (-30°)

### Pointy-Top Hexagons (⬢)
- Top and bottom edges are POINTY
- Left and right edges are FLAT
- Used by: HEXODDQ (3), HEXEVENQ (4)
- Starting angle: **Math.PI / 2** (90°, pointing up)

## The Problem

Current code assumes:
- Flat-top: angleOffset = 0° (starts at right side)
- Pointy-top: angleOffset = 30°

But this might be backwards! Let me test both approaches.

## Grid Type Detection
```javascript
const gridType = this.scene?.grid?.type || CONST.GRID_TYPES.HEXODDR;
console.log('Grid type:', gridType, CONST.GRID_TYPES);
```

## Test Both Orientations

Run this in console to check your scene's grid type:
```javascript
console.log('Current scene grid type:', canvas.scene?.grid?.type);
console.log('Grid types:', CONST.GRID_TYPES);
console.log('Is HEXODDR?', canvas.scene?.grid?.type === CONST.GRID_TYPES.HEXODDR);
```

## Possible Fix

For **flat-top hexagons** (HEXODDR/HEXEVENR), the first vertex should be at the **top-right corner**, which means starting at **30°** (Math.PI / 6), NOT 0°.

For **pointy-top hexagons** (HEXODDQ/HEXEVENQ), the first vertex should be at the **top point**, which means starting at **90°** (Math.PI / 2), NOT 30°.

Current implementation might have it inverted!
