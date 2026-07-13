# Hex Battlegrounds - Quick Start Guide

**For Developers & Early Testers**

## Current Status

✅ **Backend: 100% Functional**
✅ **UI Dialog: Fully Implemented**

You can use the module via the user-friendly dialog OR the JavaScript console!

---

## Installation

1. Copy the `hex-battlegrounds` folder to your Foundry `Data/modules` directory
2. Restart Foundry VTT
3. Enable "Hex Battlegrounds" in your world's module settings
4. Open any scene

---

## Quick Test (30 seconds)

### Method 1: Using UI Control Buttons (Recommended)

The generator can be accessed from multiple locations:

1. **Scene Controls** (top-left toolbar):
   - Click the hex icon in the main controls
   - Opens generator dialog immediately
   - Available when viewing any scene

2. **Token Controls** (top-left toolbar):
   - Click "Tokens" control
   - Click the hex generator sub-button
   - Convenient contextual access

3. **Sidebar Button** (always visible):
   - Look for hex icon in the right sidebar
   - Always available, any context
   - Quick access from anywhere

4. **Generate Terrain**:
   - Click any of the above buttons
   - Adjust sliders for terrain distribution
   - Click "Generate"
   - Wait ~1 second
   - New scene created!

### Method 2: Using a Macro (Optional)

1. **Create a Macro**:
   - Open the Macro Directory (right sidebar)
   - Click "Create Macro"
   - Name: "Open Hex Generator"
   - Type: Script
   - Copy the contents from `macros/open-generator.js` and paste into the macro
   - Save and drag to your hotbar

### Method 3: Using the Console

1. Open Foundry VTT developer console (F12)
2. Run: `game.hexBattlegrounds.openGenerator()`

OR paste this code for direct generation:

```javascript
const api = game.modules.get('hex-battlegrounds').api;

await api.generate({
  name: "My First Terrain",
  width: 20,
  height: 15,
  hexSize: 100,
  hexDistance: 30,
  terrain: {
    grass: 0.5,
    forest: 0.2,
    hills: 0.2,
    water: 0.1
  },
  seed: 12345
});
```

3. Press Enter
4. Wait ~1 second
5. You'll see a new scene created with colored terrain!

**What you'll see:**
- Green tiles = Grass
- Dark green = Forest
- Brown = Hills
- Blue = Water

---

## UI Dialog Features

The Generation Dialog provides an intuitive interface with:

- **Scene Name**: Custom name for your generated scene
- **Map Size Controls**: Width, height, and hex size sliders
- **Terrain Distribution Sliders**: Visual control over terrain percentages
  - Grass, Forest, Hills, Water
  - Real-time percentage display
  - Normalize button to balance at 100%
  - Warning if total doesn't equal 100%
- **Elevation Controls**: Toggle elevation generation
  - Min/Max elevation range
  - Quantize value (snap to multiples)
- **Seed Input**: Optional seed for reproducible maps
  - Randomize button for quick generation
- **Advanced Options**: (Collapsible section)
  - Noise parameters (scale, octaves, persistence, lacunarity)
  - Smoothing passes
  - Custom hex distance

**Forward-Thinking Design:**
- Tile mode selector (currently disabled - image-based tiles coming in Phase 4)
- Supports future tile pack integration

---

## API Examples

### Example 1: Simple Generation
```javascript
const api = game.modules.get('hex-battlegrounds').api;

// Generate a basic 15×10 map
await api.generate({
  name: "Simple Test",
  width: 15,
  height: 10,
  terrain: {
    grass: 0.7,
    forest: 0.2,
    water: 0.1
  }
});
```

### Example 2: Mountainous Terrain
```javascript
await api.generate({
  name: "Highland Battle",
  width: 25,
  height: 20,
  terrain: {
    grass: 0.3,
    hills: 0.4,
    forest: 0.2,
    water: 0.1
  },
  seed: 999
});
```

### Example 3: Water World
```javascript
await api.generate({
  name: "Island Chain",
  width: 30,
  height: 20,
  terrain: {
    water: 0.6,
    grass: 0.3,
    forest: 0.1
  },
  seed: 42
});
```

### Example 4: Forest Dense
```javascript
await api.generate({
  name: "Deep Woods",
  width: 20,
  height: 15,
  terrain: {
    forest: 0.6,
    grass: 0.3,
    hills: 0.1
  },
  seed: 777
});
```

---

## Configuration Options

### Required Parameters

```javascript
{
  name: "Scene Name",           // String: Scene name
  width: 20,                     // Number: Map width in hexes (10-100)
  height: 15,                    // Number: Map height in hexes (10-100)
  terrain: {                     // Object: Terrain percentages
    grass: 0.5,                  //   Must sum to 1.0
    forest: 0.2,
    hills: 0.2,
    water: 0.1
  }
}
```

### Optional Parameters

```javascript
{
  hexSize: 100,                  // Hex size in pixels (50-300)
  hexDistance: 30,               // Real-world distance per hex (1-100 meters)
  seed: 12345,                   // Random seed for reproducibility

  elevation: {
    enabled: true,               // Enable elevation generation
    min: -10,                    // Minimum elevation
    max: 30,                     // Maximum elevation
    smoothing: 3,                // Smoothing passes (1-5)
    quantize: 5                  // Snap to multiples of N
  },

  noise: {
    scale: 0.1,                  // Noise scale (0.05-0.2)
    octaves: 4,                  // Number of octaves (1-8)
    persistence: 0.5,            // Detail level (0-1)
    lacunarity: 2.0              // Frequency multiplier (1-4)
  }
}
```

---

## Terrain Types

Available terrain types for Phase 1:

| Terrain  | Color       | Movement Cost | Description        |
|----------|-------------|---------------|--------------------|
| grass    | Green       | 0 MP          | Open grassland     |
| forest   | Dark Green  | +1 MP         | Light woods        |
| hills    | Brown       | +1 MP         | Elevated terrain   |
| water    | Blue        | +2 MP         | Shallow water      |

Additional types (available but not recommended yet):
- `grass-light`, `grass-dark`
- `forest-dense` (heavy woods)
- `mountains` (high peaks)
- `water-deep` (impassable)

---

## API Functions

### Generate Scene
```javascript
const scene = await api.generate(config);
console.log('Created scene:', scene.name);
```

### Generate Data Only (no scene)
```javascript
const data = await api.generateMapData(config);
console.log('Terrain map:', data.terrainMap);
console.log('Elevation map:', data.elevationMap);
console.log('Stats:', data.metadata.statistics);
```

### Query Terrain
```javascript
// Get terrain at pixel coordinates
const terrain = api.getTerrainAt(500, 500, canvas.scene);
console.log('Terrain type:', terrain);

// Get elevation
const elevation = api.getElevationAt(500, 500, canvas.scene);
console.log('Elevation:', elevation);

// Check if scene has elevation data
const hasElevation = api.hasElevationData(canvas.scene);
console.log('Has elevation:', hasElevation);
```

### Utility Functions
```javascript
// Get movement cost for terrain
const cost = api.getMovementCost('forest');  // Returns: 1

// Calculate elevation penalty
const penalty = api.calculateElevationPenalty(10, 20);  // Returns: 1

// Check module versions
const hasLevels = api.hasLevelsModule();
console.log('Levels available:', hasLevels);
```

---

## Tips & Tricks

### Reproducible Maps
Use the same seed to generate identical terrain:
```javascript
// Both will create the same map
await api.generate({ ...config, seed: 42 });
await api.generate({ ...config, seed: 42 });  // Identical!
```

### Experimenting with Seeds
Try different seeds to find interesting terrain:
```javascript
for (let seed = 1; seed <= 5; seed++) {
  await api.generate({
    name: `Test Map ${seed}`,
    width: 15,
    height: 10,
    terrain: { grass: 0.5, forest: 0.3, hills: 0.2 },
    seed: seed
  });
}
```

### Terrain Distribution
Make sure terrain percentages sum to 1.0:
```javascript
// Good ✅
terrain: { grass: 0.5, forest: 0.3, water: 0.2 }  // Sum = 1.0

// Bad ❌
terrain: { grass: 0.5, forest: 0.5, water: 0.5 }  // Sum = 1.5
```

### Performance
Larger maps take longer to generate:
- 15×10 = ~0.5s ⚡ Very fast
- 20×15 = ~1s ⚡ Fast
- 30×20 = ~2s ✅ Target performance
- 40×30 = ~4s 🐢 Slower
- 60×40 = ~10s 🐌 Very slow

---

## Troubleshooting

### "Module not found"
Make sure the module is enabled in your world settings.

### "Invalid configuration"
Check that:
- Width and height are at least 10
- Terrain percentages sum to 1.0
- All required parameters are provided

### "Scene creation failed"
Check the browser console (F12) for detailed errors.

### Terrain looks random/messy
Try:
- Increasing noise scale (0.15-0.2)
- Reducing number of terrain types
- Using different seed values

### Map generation is slow
- Reduce map size
- Reduce octaves in noise settings
- Close other Foundry modules

---

## Advanced Usage

### Custom Noise Parameters
```javascript
await api.generate({
  name: "Smooth Hills",
  width: 20,
  height: 15,
  terrain: { grass: 0.6, hills: 0.4 },
  noise: {
    scale: 0.15,      // Larger features
    octaves: 6,       // More detail
    persistence: 0.6, // Stronger detail
    lacunarity: 1.8   // Less frequency change
  }
});
```

### Elevation Configuration
```javascript
await api.generate({
  name: "Extreme Elevation",
  width: 20,
  height: 15,
  terrain: { grass: 0.5, hills: 0.3, water: 0.2 },
  elevation: {
    enabled: true,
    min: -20,         // Deep valleys
    max: 50,          // High peaks
    smoothing: 5,     // Very smooth
    quantize: 10      // Snap to multiples of 10
  }
});
```

### Inspecting Generated Data
```javascript
const data = await api.generateMapData({
  width: 10,
  height: 10,
  terrain: { grass: 0.7, forest: 0.3 }
});

// View terrain distribution
console.table(data.metadata.statistics.terrainPercentages);

// View elevation stats
console.log('Elevation range:',
  data.metadata.statistics.elevationStats.min,
  'to',
  data.metadata.statistics.elevationStats.max
);
```

---

## Version 0.1.0 Features ✅

### Fully Implemented:
- ✅ **Generation Dialog UI** - Complete visual interface
- ✅ **Multiple UI Access Points** - Scene, token, and sidebar buttons
- ✅ **Perfect Grid Alignment** - Tiles align exactly with Foundry's grid
- ✅ **Image Caching** - 90-95% memory reduction
- ✅ **Automatic Cleanup** - Scene deletion cleanup
- ✅ **15 Terrain Types** - Extensive terrain variety
- ✅ **Elevation Support** - Visual indicators with brightness and text

### Future Phases:
- **Phase 2:** Enhanced elevation and Levels module re-integration
- **Phase 3:** Rivers, lakes, forest clusters, and terrain features
- **Phase 4:** Actual tile image assets and visual polish

---

## Need Help?

- **Issues:** [GitHub Issues](https://github.com/KarlSmith400/hex-battlegrounds/issues)
- **Documentation:** [README.md](README.md) and project documentation
- **Repository:** [GitHub](https://github.com/KarlSmith400/hex-battlegrounds)

---

## Contributing

Want to help? Check [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines!

---

**Happy Terrain Generating! 🗺️**
