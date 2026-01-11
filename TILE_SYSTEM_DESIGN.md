# Tile System Design - Programmatic vs Image-Based

## Current System (Phase 1)
- **Programmatic tiles**: Canvas-drawn hexagons with solid colors
- **Works but**: Basic appearance, no texture variety
- **Good for**: MVP, testing, low-memory usage

## Future System (Phase 4+)

### Image-Based Tile System

#### Tile Image Structure
```
assets/tiles/
├── grass/
│   ├── grass-01.png
│   ├── grass-02.png
│   ├── grass-03.png
│   └── grass-04.png
├── forest/
│   ├── forest-light-01.png
│   ├── forest-light-02.png
│   ├── forest-dense-01.png
│   └── forest-dense-02.png
├── hills/
│   ├── hills-01.png
│   ├── hills-02.png
│   └── hills-03.png
├── water/
│   ├── water-01.png
│   ├── water-02.png
│   └── water-shallow-01.png
└── manifest.json  // Tile metadata
```

#### Tile Manifest (assets/tiles/manifest.json)
```json
{
  "grass": {
    "variants": [
      "grass-01.png",
      "grass-02.png",
      "grass-03.png",
      "grass-04.png"
    ],
    "size": 200,
    "type": "flat-top"
  },
  "forest": {
    "variants": [
      "forest-light-01.png",
      "forest-light-02.png"
    ],
    "dense": [
      "forest-dense-01.png",
      "forest-dense-02.png"
    ],
    "size": 200,
    "type": "flat-top"
  }
}
```

### Tile Rendering Modes

#### Mode 1: Programmatic (Current)
- Canvas-drawn hexagons
- Solid colors
- Fast, lightweight
- Good for prototyping

#### Mode 2: Image-Based (Future)
- Pre-made hex tile images
- Multiple variants per terrain type
- Random selection for variety
- Professional appearance

#### Mode 3: Hybrid (Optional)
- Use images when available
- Fall back to programmatic if not
- Best of both worlds

## Configuration System

### Module Settings
```javascript
// In scripts/main.js
game.settings.register('hex-battlegrounds', 'tileRenderMode', {
  name: 'Tile Rendering Mode',
  hint: 'Choose between programmatic or image-based tiles',
  scope: 'world',
  config: true,
  type: String,
  choices: {
    'programmatic': 'Programmatic (Canvas-drawn)',
    'images': 'Image-Based (Requires tile pack)',
    'hybrid': 'Hybrid (Images with fallback)'
  },
  default: 'programmatic'
});

game.settings.register('hex-battlegrounds', 'tileVariety', {
  name: 'Tile Variety',
  hint: 'Randomize tile appearances for more natural look',
  scope: 'world',
  config: true,
  type: Boolean,
  default: true
});

game.settings.register('hex-battlegrounds', 'tilePack', {
  name: 'Tile Pack Path',
  hint: 'Path to custom hex tile pack (e.g., modules/hex-tiles/)',
  scope: 'world',
  config: true,
  type: String,
  default: ''
});
```

## Implementation Plan

### Phase 1 (Current): Programmatic Tiles
```javascript
// scripts/foundry/tile-placer.js
_createColoredHexTile(x, y, size, color, elevation, terrain) {
  // Current implementation - canvas drawing
  const canvas = document.createElement('canvas');
  // ... draw hexagon ...
  return tileData;
}
```

### Phase 4: Image-Based Tiles
```javascript
// scripts/foundry/tile-placer.js
async _createImageHexTile(x, y, size, terrain, elevation) {
  // Load tile manifest
  const manifest = await this._loadTileManifest();

  // Get terrain variants
  const variants = manifest[terrain]?.variants || [];

  // Random selection
  const variant = variants[Math.floor(Math.random() * variants.length)];

  // Path to tile image
  const tilePath = `${this.config.tilePack}/${terrain}/${variant}`;

  const tileData = {
    texture: {
      src: tilePath  // Use actual image instead of data URL
    },
    width: size * 2,
    height: size * 2,
    x: x - size,
    y: y - size,
    // ... rest of tile data
  };

  return tileData;
}

// Unified method that chooses rendering mode
async _createHexTile(x, y, size, color, terrain, elevation) {
  const mode = game.settings.get('hex-battlegrounds', 'tileRenderMode');

  switch (mode) {
    case 'images':
      return await this._createImageHexTile(x, y, size, terrain, elevation);
    case 'hybrid':
      try {
        return await this._createImageHexTile(x, y, size, terrain, elevation);
      } catch (e) {
        return this._createColoredHexTile(x, y, size, color, elevation, terrain);
      }
    case 'programmatic':
    default:
      return this._createColoredHexTile(x, y, size, color, elevation, terrain);
  }
}
```

## Tile Pack Format Specification

### Directory Structure
```
my-hex-tiles/
├── manifest.json
├── grass/
│   ├── grass-01.png      (200x200px, flat-top hex)
│   ├── grass-02.png
│   └── ...
├── forest/
├── hills/
├── water/
└── README.md
```

### Image Requirements
- **Format**: PNG with transparency
- **Size**: 200×200 pixels (for hexSize 100)
  - Or configurable based on scene grid size
- **Orientation**: Flat-top (horizontal flat edges)
- **Content**: Hexagon fills the image, corners transparent

### Manifest Schema
```json
{
  "name": "My Hex Tile Pack",
  "version": "1.0.0",
  "author": "Your Name",
  "tiles": {
    "grass": {
      "variants": ["grass-01.png", "grass-02.png"],
      "probability": 1.0,  // Relative probability
      "tags": ["open", "clear"]
    },
    "forest": {
      "variants": ["forest-01.png", "forest-02.png"],
      "subtypes": {
        "light": ["forest-light-01.png"],
        "dense": ["forest-dense-01.png"]
      }
    }
  }
}
```

## UI Design Considerations

### Generation Dialog (Phase 1)
The UI should support both modes:

```
┌─ Hex Battlegrounds Generator ──────────────────────┐
│                                                     │
│ Tile Mode: [Programmatic ▼]  [⚙️ Configure Tiles]  │
│                                                     │
│ Map Size:                                          │
│   Width:  [20    ] hexes                           │
│   Height: [15    ] hexes                           │
│   Hex Size: [100  ] pixels                         │
│                                                     │
│ Terrain Distribution:                              │
│   Grass:  [████████░░] 40%                         │
│   Forest: [██████░░░░] 30%                         │
│   Hills:  [████░░░░░░] 20%                         │
│   Water:  [██░░░░░░░░] 10%                         │
│                                                     │
│ [ ] Enable Elevation (-10 to +20, quantize: 5)    │
│                                                     │
│ Seed: [12345      ] (Optional)                     │
│                                                     │
│         [Generate]  [Cancel]                       │
└────────────────────────────────────────────────────┘
```

### Tile Configuration Dialog
```
┌─ Tile Configuration ───────────────────────────────┐
│                                                     │
│ Rendering Mode:                                    │
│   ⦿ Programmatic (Canvas-drawn)                    │
│   ○ Image-Based (Requires tile pack)               │
│   ○ Hybrid (Images with fallback)                  │
│                                                     │
│ Tile Pack:                                         │
│   Path: [modules/my-tiles/        ] [Browse]       │
│   Status: ✓ Loaded (124 variants found)           │
│                                                     │
│ Variety Settings:                                  │
│   [✓] Randomize tile variants                      │
│   [✓] Edge blending (Phase 3+)                     │
│   [✓] Rotation variation                           │
│                                                     │
│              [Save]  [Cancel]                      │
└────────────────────────────────────────────────────┘
```

## Backward Compatibility

### Always Support Programmatic Mode
- Never require tile packs
- Programmatic mode is the default
- Image mode is optional enhancement

### Tile Pack Detection
```javascript
async function detectTilePacks() {
  const packs = [];

  // Check common locations
  const locations = [
    'modules/hex-tiles/',
    'worlds/my-world/tiles/',
    'Data/tiles/'
  ];

  for (const loc of locations) {
    try {
      const manifest = await fetch(`${loc}manifest.json`);
      if (manifest.ok) {
        packs.push(await manifest.json());
      }
    } catch (e) {}
  }

  return packs;
}
```

## Performance Considerations

### Programmatic Tiles
- **Pros**: No network requests, instant rendering
- **Cons**: CPU-intensive for many tiles
- **Memory**: Low (data URLs are base64)

### Image-Based Tiles
- **Pros**: Better appearance, pre-rendered
- **Cons**: Network requests, loading time
- **Memory**: Higher (actual image assets)
- **Optimization**: Preload images, cache in memory

### Hybrid Approach
```javascript
class TileCache {
  constructor() {
    this.cache = new Map();
  }

  async getImage(path) {
    if (this.cache.has(path)) {
      return this.cache.get(path);
    }

    const img = await loadImage(path);
    this.cache.set(path, img);
    return img;
  }

  clear() {
    this.cache.clear();
  }
}
```

## Next Steps for UI (Phase 1)

1. **Create Generation Dialog** with mode selector
2. **Default to Programmatic Mode** (current system)
3. **Add placeholder for image mode** (disabled/grayed out)
4. **Document tile pack format** for future users
5. **Plan Phase 4 implementation** when ready

This ensures:
- Phase 1 works with current system
- Future expansion is planned
- Users know image tiles are coming
- Easy to add tile packs later
