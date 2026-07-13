# Hex Battlegrounds

**Procedural Hex Terrain Generator for Foundry VTT**

Generate natural-looking hex-based tactical battlefields for BattleTech, MechWarrior: Destiny, and other hex-based wargames.

## Features

### Phase 1 (Current - MVP) ✅
- ✅ Procedural terrain generation using Simplex noise with FBM
- ✅ Multiple terrain types: grass, forest, hills, water (15 total available)
- ✅ Configurable map size and hex dimensions
- ✅ Seed-based generation for reproducible maps
- ✅ Elevation system with visual representation (brightness + text overlay)
- ✅ Seamless Foundry VTT scene integration with perfect hex alignment
- ✅ **User-friendly Generation Dialog UI**
- ✅ Real-time terrain distribution sliders
- ✅ Validation warnings and error messages
- ✅ Advanced noise parameters and settings

### Planned Features
- **Phase 2:** Multi-level elevation with Levels module integration
- **Phase 3:** Special terrain features (rivers, lakes, forest clusters)
- **Phase 4:** Performance optimization and visual polish

## Installation

### Manual Installation
1. Download the latest release from the [Releases](https://github.com/KarlSmith400/hex-battlegrounds/releases) page
2. Extract the zip file to your Foundry VTT `Data/modules` folder
3. Restart Foundry VTT
4. Enable "Hex Battlegrounds" in your world's module settings

### Package Manager (Coming in Future Release)
Will be available in Foundry VTT's module browser after initial release stabilization.

## Quick Start

### Method 1: Using UI Control Buttons (Recommended)

Access the terrain generator from multiple locations:

1. **Scene Controls** - Click the hex icon in the top-left toolbar
2. **Token Controls** - Click Tokens, then the hex generator sub-button
3. **Sidebar Button** - Click the hex icon in the right sidebar (always visible)

Then:
- Adjust sliders for terrain distribution
- Configure map size and elevation
- Click "Generate"
- Your new hex battlefield opens automatically!

### Method 2: Using a Macro (Optional)

1. Open the Macro Directory
2. Create a new Script macro
3. Copy code from `macros/open-generator.js`
4. Save and add to hotbar
5. Click to open the generator

### Method 3: Console Command

```javascript
// Open the dialog
game.hexBattlegrounds.openGenerator();

// Or generate directly via API
const api = game.modules.get('hex-battlegrounds').api;
await api.generate({
  name: "Battle Map",
  width: 20,
  height: 15,
  terrain: { grass: 0.5, forest: 0.3, hills: 0.2 }
});
```

See [FIRST_USE_GUIDE.md](FIRST_USE_GUIDE.md) for detailed instructions.

## Configuration Options

### Basic Settings
- **Map Size:** Width and height in hexes (recommended: 20×15 to 40×30)
- **Hex Size:** Size of each hex in pixels (default: 100px)
- **Hex Distance:** Real-world distance per hex (default: 30 meters)

### Terrain Types
Adjust the percentage of each terrain type:
- **Grass:** Open terrain, no movement penalty
- **Forest:** Light cover, +1 MP movement cost
- **Hills:** Elevated terrain, +1 MP movement cost
- **Water:** Shallow water, +2 MP movement cost

### Advanced Settings
- **Seed:** Enter a number for reproducible terrain (optional)
- **Algorithm:** Choose generation method (Noise, Cellular, Template)

## Integration with Other Modules

### Levels Module (Experimental)
When the Levels module is installed, Hex Battlegrounds offers optional integration:
- Configure scene elevation levels
- Set proper tile elevation ranges
- Enable multi-level tactical gameplay

**Note:** Levels integration is experimental and disabled by default due to FoW (Fog of War) handler compatibility issues. You can enable it in Advanced Options if you want to test it.

### Wall Height Module (Recommended)
When the Wall Height module is installed, Hex Battlegrounds automatically:
- Generates cliff walls at elevation boundaries
- Sets proper wall elevation bounds
- Enables elevation-aware wall blocking
- Works independently of Levels module

### MechWarrior: Destiny Integration
Hex Battlegrounds provides optional integration with the MechWarrior: Destiny module:
- BattleTech-specific terrain presets
- Sensor system elevation awareness
- Movement cost integration (planned)

## API for Module Developers

Hex Battlegrounds exposes a public API for other modules to integrate with:

```javascript
// Access the API
const hexBG = game.modules.get('hex-battlegrounds').api;

// Generate terrain programmatically
const scene = await hexBG.generate({
  name: "Highland Battlefield",
  width: 30,
  height: 20,
  terrain: {
    grass: 0.5,
    forest: 0.2,
    hills: 0.2,
    water: 0.1
  },
  seed: 12345
});

// Query terrain data
const terrain = hexBG.getTerrainAt(x, y, scene);
const elevation = hexBG.getElevationAt(x, y, scene);
```

See [API Documentation](docs/api.md) for full details.

## Troubleshooting

### Terrain looks too random
- Increase the noise scale in advanced settings
- Try using the Cellular algorithm for more cohesive regions
- Use a template-based generation for specific scenarios

### Performance issues with large maps
- Reduce map size (recommended max: 40×30)
- Disable terrain features temporarily
- Close other Foundry modules consuming resources

### Elevation not working with Levels
- Ensure Levels module is installed and active
- Check that "Use Levels Module" is enabled in settings
- Verify scene is using a supported grid type (hex grid)

### Orphaned tile files accumulating
- Hex Battlegrounds generates tile images in `Data/worlds/[world-name]/assets/tiles/`
- When scenes are deleted, tile documents are removed but image files remain
- **Foundry v13 Note**: File deletion API is not available, files must be manually deleted
- Use the cleanup utility to identify orphaned files: Run macro or `game.hexBattlegrounds.cleanupOrphanedTiles()`
- Manually delete identified files from your world's assets/tiles directory

## Contributing

Contributions are welcome! Please see [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

## License

This module is licensed under the MIT License. See [LICENSE](LICENSE) for details.

## Credits

- **Hex Grid Math:** Based on [Red Blob Games](https://www.redblobgames.com/grids/hexagons/)
- **Noise Generation:** Custom Simplex noise implementation
- **Seeded RNG:** Custom Mulberry32 implementation

## Support

- **Issues:** Report bugs on [GitHub Issues](https://github.com/KarlSmith400/hex-battlegrounds/issues)
- **Repository:** [GitHub](https://github.com/KarlSmith400/hex-battlegrounds)
- **Documentation:** See project documentation files for detailed guides

## Changelog

See [CHANGELOG.md](CHANGELOG.md) for version history.

---

**Version:** 0.1.0 (Phase 1 - MVP Complete)
**Foundry VTT Compatibility:** v13+
**Status:** Released
**Repository:** https://github.com/KarlSmith400/hex-battlegrounds
