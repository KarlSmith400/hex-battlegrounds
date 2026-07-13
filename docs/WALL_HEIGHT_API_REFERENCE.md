# Wall Height Module - API Reference Cheat Sheet

**Module:** Wall Height by The Ripper
**Version:** v13 (FVTT v13 compatible)
**Dependency:** libWrapper
**Documentation:** https://wiki.theripper93.com/free/wall-height
**Purpose:** Elevation-aware walls for multi-level maps

---

## Table of Contents

1. [API Methods](#api-methods)
2. [Data Structures](#data-structures)
3. [Integration Patterns](#integration-patterns)
4. [Configuration Options](#configuration-options)
5. [Hex Battlegrounds Integration Strategy](#hex-battlegrounds-integration-strategy)

---

## API Methods

### Wall Elevation Helpers

The Wall Height module provides global helper functions accessible via `WallHeight`:

#### Single Value Operations

```javascript
// Set wall top elevation
WallHeight.setSourceElevationTop(document, value);

// Get wall top elevation
const topElevation = WallHeight.getSourceElevationTop(document);

// Set wall bottom elevation
WallHeight.setSourceElevationBottom(document, value);

// Get wall bottom elevation
const bottomElevation = WallHeight.getSourceElevationBottom(document);
```

**Parameters:**
- `document` - Wall document object
- `value` - Number representing elevation in grid units

**Returns:** Current elevation value (for getters)

---

#### Batch Operations

```javascript
// Set both bottom and top elevation at once
WallHeight.setSourceElevationBounds(document, bottom, top);

// Get both bottom and top elevation
const { bottom, top } = WallHeight.getSourceElevationBounds(document);
```

**Parameters:**
- `document` - Wall document object
- `bottom` - Bottom elevation value (number)
- `top` - Top elevation value (number)

**Returns:** Object with `{ bottom, top }` properties (for getter)

---

### Use Cases

These helpers are **essential when:**
- Levels module is NOT enabled
- Avoiding data duplication across modules
- Programmatically creating walls with elevation
- Querying existing wall elevations

---

## Data Structures

### Wall Document Properties

```javascript
// Default Wall Height values
wall = {
  flags: {
    'wall-height': {
      top: Infinity,      // Wall top elevation
      bottom: -Infinity   // Wall bottom elevation
    }
  }
}
```

**Default Values:**
- `top`: `Infinity` (blocks at all elevations above)
- `bottom`: `-Infinity` (blocks at all elevations below)

**Practical Values:**
- Set specific elevations: `top: 10`, `bottom: 0`
- Cliff wall example: `bottom: 0`, `top: 20`
- Low wall: `bottom: 0`, `top: 3`

---

### Token Properties

```javascript
// Token elevation properties
token = {
  elevation: 0,           // Token's base elevation
  document: {
    height: 1,            // Token height multiplier
    flags: {
      'wall-height': {
        tokenHeight: 6    // Override automatic height calculation
      }
    }
  }
}
```

**Token Height Calculation:**
- **Automatic:** `[Grid Size] × max(width, height) × scale × multiplier`
- **Manual Override:** Set `flags['wall-height'].tokenHeight` to non-zero value
- **Multiplier:** Default 0.89 (configurable in settings)
- **Fallback:** Default Token Height setting (default: 6)

---

## Integration Patterns

### Pattern 1: Creating Walls with Elevation

```javascript
// Create a cliff wall at elevation boundary
async function createCliffWall(scene, x1, y1, x2, y2, bottomElev, topElev) {
  const wallData = {
    c: [x1, y1, x2, y2],
    move: CONST.WALL_MOVEMENT_TYPES.NONE,
    sense: CONST.WALL_SENSE_TYPES.NORMAL,
    door: CONST.WALL_DOOR_TYPES.NONE
  };

  // Create wall document
  const walls = await scene.createEmbeddedDocuments('Wall', [wallData]);
  const wall = walls[0];

  // Set elevation using Wall Height API
  if (typeof WallHeight !== 'undefined') {
    WallHeight.setSourceElevationBounds(wall, bottomElev, topElev);
  }

  return wall;
}

// Usage example:
// Create a wall from elevation 0 to 20
await createCliffWall(scene, 100, 100, 300, 100, 0, 20);
```

---

### Pattern 2: Querying Wall Elevation

```javascript
// Check if a wall blocks at a specific elevation
function doesWallBlockAtElevation(wall, elevation) {
  if (typeof WallHeight === 'undefined') return true;

  const bounds = WallHeight.getSourceElevationBounds(wall);

  return elevation >= bounds.bottom && elevation <= bounds.top;
}

// Usage:
const wall = scene.walls.get(wallId);
const blocksAt10 = doesWallBlockAtElevation(wall, 10);
```

---

### Pattern 3: Module Detection

```javascript
// Check if Wall Height is available
function hasWallHeightModule() {
  return game.modules.get('wall-height')?.active === true;
}

// Safe wall elevation setter with fallback
function setWallElevationSafe(wall, bottom, top) {
  if (hasWallHeightModule() && typeof WallHeight !== 'undefined') {
    WallHeight.setSourceElevationBounds(wall, bottom, top);
    return true;
  } else {
    console.warn('Wall Height module not available');
    return false;
  }
}
```

---

### Pattern 4: Batch Wall Creation

```javascript
// Create multiple elevation-aware walls
async function createElevationWalls(scene, wallsData) {
  // wallsData format: [{ x1, y1, x2, y2, bottom, top }, ...]

  const wallDocuments = wallsData.map(w => ({
    c: [w.x1, w.y1, w.x2, w.y2],
    move: CONST.WALL_MOVEMENT_TYPES.NONE,
    sense: CONST.WALL_SENSE_TYPES.NORMAL,
    door: CONST.WALL_DOOR_TYPES.NONE
  }));

  // Create all walls
  const walls = await scene.createEmbeddedDocuments('Wall', wallDocuments);

  // Set elevations if Wall Height is available
  if (typeof WallHeight !== 'undefined') {
    walls.forEach((wall, i) => {
      const { bottom, top } = wallsData[i];
      WallHeight.setSourceElevationBounds(wall, bottom, top);
    });
  }

  return walls;
}
```

---

## Configuration Options

### Scene-Level Settings

```javascript
// Enable/disable Wall Height for a scene
scene.setFlag('wall-height', 'enabled', true);

// Check if Wall Height is enabled for scene
const isEnabled = scene.getFlag('wall-height', 'enabled');
```

**Default:** Enabled for all scenes

---

### Module Settings (Read-Only for Integrations)

These settings are user-configurable via module settings:

| Setting | Key | Default | Description |
|---------|-----|---------|-------------|
| Automatic Token Height | `autoTokenHeight` | true | Calculate height from token size |
| Default Token Height | `defaultTokenHeight` | 6 | Fallback height value |
| Token Height Multiplier | `tokenHeightMultiplier` | 0.89 | Size calculation multiplier |
| Enable Constrained by Elevation | `enableConstrainedByElevation` | varies | Affects AOE calculations |

**Accessing settings:**
```javascript
const autoHeight = game.settings.get('wall-height', 'autoTokenHeight');
const defaultHeight = game.settings.get('wall-height', 'defaultTokenHeight');
```

---

## Hex Battlegrounds Integration Strategy

### Phase 2: Cliff Wall Generation

**Goal:** Automatically create walls at elevation boundaries in hex terrain

#### Step 1: Detect Elevation Boundaries

```javascript
// Find hexes with significant elevation differences
function findElevationBoundaries(elevationMap, threshold = 10) {
  const boundaries = [];

  for (let row = 0; row < elevationMap.length; row++) {
    for (let col = 0; col < elevationMap[row].length; col++) {
      const currentElev = elevationMap[row][col];

      // Check neighbors (6 directions for hex grid)
      const neighbors = getHexNeighbors(row, col);

      neighbors.forEach(neighbor => {
        const neighborElev = elevationMap[neighbor.row]?.[neighbor.col];
        if (neighborElev !== undefined) {
          const elevDiff = currentElev - neighborElev;

          // If elevation difference exceeds threshold, mark as boundary
          if (Math.abs(elevDiff) >= threshold) {
            boundaries.push({
              from: { row, col, elevation: currentElev },
              to: { row: neighbor.row, col: neighbor.col, elevation: neighborElev },
              elevationDiff
            });
          }
        }
      });
    }
  }

  return boundaries;
}
```

---

#### Step 2: Convert Boundaries to Wall Coordinates

```javascript
// Convert hex boundary to wall coordinates
function boundaryToWallCoords(boundary, scene) {
  const { from, to } = boundary;

  // Get pixel centers of both hexes
  const fromCenter = scene.grid.getCenterPoint({ i: from.row, j: from.col });
  const toCenter = scene.grid.getCenterPoint({ i: to.row, j: to.col });

  // Wall runs along edge between hexes (perpendicular to line connecting centers)
  const midX = (fromCenter.x + toCenter.x) / 2;
  const midY = (fromCenter.y + toCenter.y) / 2;

  // Calculate perpendicular offset
  const dx = toCenter.x - fromCenter.x;
  const dy = toCenter.y - fromCenter.y;
  const length = Math.sqrt(dx * dx + dy * dy);

  // Perpendicular direction (rotated 90 degrees)
  const perpX = -dy / length;
  const perpY = dx / length;

  // Wall extends half a hex width on each side
  const hexSize = scene.grid.size / Math.sqrt(3);
  const offset = hexSize * 0.5;

  return {
    x1: midX + perpX * offset,
    y1: midY + perpY * offset,
    x2: midX - perpX * offset,
    y2: midY - perpY * offset,
    bottom: Math.min(from.elevation, to.elevation),
    top: Math.max(from.elevation, to.elevation)
  };
}
```

---

#### Step 3: Generate Cliff Walls

```javascript
// Generate all cliff walls for a generated map
async function generateCliffWalls(scene, elevationMap, threshold = 10) {
  console.log('Hex Battlegrounds | Generating cliff walls...');

  // Check if Wall Height is available
  if (!hasWallHeightModule()) {
    console.warn('Hex Battlegrounds | Wall Height module not available, skipping wall generation');
    return [];
  }

  // Find elevation boundaries
  const boundaries = findElevationBoundaries(elevationMap, threshold);
  console.log(`Hex Battlegrounds | Found ${boundaries.length} elevation boundaries`);

  // Convert to wall coordinates
  const wallData = boundaries.map(b => boundaryToWallCoords(b, scene));

  // Create walls using batch pattern
  const walls = await createElevationWalls(scene, wallData);

  console.log(`Hex Battlegrounds | Created ${walls.length} cliff walls`);
  return walls;
}
```

---

#### Step 4: Integration with Scene Builder

```javascript
// In scene-builder.js, after tiles are placed:

async build() {
  // ... existing scene creation code ...

  // Place tiles
  const tiles = await tilePlacer.placeTiles();

  // Generate cliff walls if Wall Height is available
  if (this.elevationMap && hasWallHeightModule()) {
    try {
      const walls = await generateCliffWalls(
        scene,
        this.elevationMap,
        this.config.wallThreshold || 10
      );

      // Store wall metadata
      await scene.setFlag('hex-battlegrounds', 'cliffWalls', walls.map(w => w.id));
    } catch (error) {
      console.error('Hex Battlegrounds | Failed to generate cliff walls:', error);
    }
  }

  return scene;
}
```

---

### Configuration Options for Users

Add to generation dialog:

```javascript
// In generation-dialog.js config:
{
  cliffWalls: {
    enabled: true,              // Generate cliff walls
    threshold: 10,              // Min elevation difference
    wallType: 'terrain',        // 'terrain', 'invisible', 'ethereal'
    autoHeight: true            // Use Wall Height module
  }
}
```

---

### Cleanup Integration

```javascript
// In tile-placer.js clearGeneratedTiles():

async clearGeneratedTiles() {
  // ... existing tile cleanup ...

  // Also delete generated cliff walls
  const wallIds = this.scene.getFlag('hex-battlegrounds', 'cliffWalls');
  if (wallIds && wallIds.length > 0) {
    await this.scene.deleteEmbeddedDocuments('Wall', wallIds);
    console.log(`Hex Battlegrounds | Cleared ${wallIds.length} cliff walls`);
  }
}
```

---

## API Availability Check

```javascript
// Comprehensive module detection
function checkWallHeightAvailability() {
  const moduleActive = game.modules.get('wall-height')?.active === true;
  const apiAvailable = typeof WallHeight !== 'undefined';
  const hasHelpers = apiAvailable &&
                     typeof WallHeight.setSourceElevationBounds === 'function';

  return {
    moduleActive,
    apiAvailable,
    hasHelpers,
    ready: moduleActive && hasHelpers
  };
}

// Usage in hooks:
Hooks.once('ready', () => {
  const wallHeight = checkWallHeightAvailability();

  if (wallHeight.ready) {
    console.log('Hex Battlegrounds | Wall Height integration available');
    game.hexBattlegrounds.wallHeightEnabled = true;
  } else {
    console.log('Hex Battlegrounds | Wall Height not available');
    game.hexBattlegrounds.wallHeightEnabled = false;
  }
});
```

---

## Testing Checklist

### Phase 2 Wall Height Integration Tests

- [ ] Wall Height module detection works
- [ ] API helpers accessible (`WallHeight.setSourceElevationBounds`)
- [ ] Elevation boundaries detected correctly
- [ ] Wall coordinates calculated at hex edges
- [ ] Walls created with correct elevation bounds
- [ ] Walls block tokens at appropriate elevations
- [ ] Walls don't block tokens below/above elevation range
- [ ] Scene cleanup removes generated walls
- [ ] Works without Wall Height module (graceful degradation)
- [ ] Works with Wall Height disabled for scene
- [ ] Wall generation can be toggled in UI
- [ ] Wall threshold configurable
- [ ] Multiple wall types supported (terrain, invisible, ethereal)

---

## Common Issues & Solutions

### Issue: WallHeight is undefined

**Cause:** Wall Height module not loaded or initialization order
**Solution:** Check in `ready` hook, not `init` hook

```javascript
// BAD - too early
Hooks.once('init', () => {
  if (typeof WallHeight !== 'undefined') { ... }
});

// GOOD - wait for ready
Hooks.once('ready', () => {
  if (typeof WallHeight !== 'undefined') { ... }
});
```

---

### Issue: Walls don't block correctly

**Cause:** Elevation bounds not set or incorrect wall sense type
**Solution:** Verify elevation bounds and wall type

```javascript
// Debug wall elevation
const wall = scene.walls.get(wallId);
const bounds = WallHeight.getSourceElevationBounds(wall);
console.log('Wall elevation:', bounds);
console.log('Wall sense type:', wall.sense);
```

---

### Issue: Token height not detected

**Cause:** Token height calculation depends on token size
**Solution:** Set explicit token height or adjust multiplier

```javascript
// Set explicit token height
await token.document.setFlag('wall-height', 'tokenHeight', 6);
```

---

## Version Compatibility

**Current Version:** v13
**FVTT Compatibility:** v13+
**Data Migration:** v4.0+ uses new data structure

**Migration Note:** Maps created with older Wall Height versions may need migration via "Wall Height Macros" compendium.

---

## References

- **Wiki:** https://wiki.theripper93.com/free/wall-height
- **Module:** https://github.com/theripper93/wall-height
- **Dependency:** libWrapper (required)
- **Companion Module:** Levels (recommended for multi-level support)

---

## Summary

**Key Takeaways for Hex Battlegrounds Integration:**

1. ✅ **Use API helpers** - `WallHeight.setSourceElevationBounds()` for wall creation
2. ✅ **Check availability** - Always verify module is loaded before using
3. ✅ **Default values** - `Infinity` / `-Infinity` mean "blocks at all elevations"
4. ✅ **Graceful degradation** - Work without Wall Height if not available
5. ✅ **Batch operations** - Create walls efficiently using array operations
6. ✅ **Cleanup** - Track and delete generated walls when scenes are removed

**Phase 2 Implementation Priority:**
1. Cliff wall generation at elevation boundaries
2. Configurable wall threshold
3. Integration with scene cleanup
4. UI controls for wall generation options

---

**Status:** Ready for Phase 2 implementation
**Documentation Version:** 1.0
**Last Updated:** 2026-01-11
