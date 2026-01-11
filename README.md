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
1. Download the latest release from the [Releases](https://github.com/yourusername/hex-battlegrounds/releases) page
2. Extract the zip file to your Foundry VTT `Data/modules` folder
3. Restart Foundry VTT
4. Enable "Hex Battlegrounds" in your world's module settings

### Package Manager (Coming Soon)
Search for "Hex Battlegrounds" in Foundry VTT's module browser and click Install.

## Quick Start

### Method 1: Using the UI Dialog (Recommended)

1. **Create a Macro** (one-time setup):
   - Open the Macro Directory
   - Create a new Script macro
   - Copy code from `macros/open-generator.js`
   - Save and add to hotbar

2. **Generate Terrain**:
   - Click your macro
   - Adjust sliders for terrain distribution
   - Configure map size and elevation
   - Click "Generate"

3. Your new hex battlefield opens automatically!

### Method 2: Console Command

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

### Levels Module (Recommended)
When the Levels module is installed, Hex Battlegrounds automatically:
- Configures scene elevation levels
- Sets proper tile elevation ranges
- Generates cliff walls at elevation boundaries
- Enables multi-level tactical gameplay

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

## Contributing

Contributions are welcome! Please see [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

## License

This module is licensed under the MIT License. See [LICENSE](LICENSE) for details.

## Credits

- **Hex Grid Math:** Based on [Red Blob Games](https://www.redblobgames.com/grids/hexagons/)
- **Noise Generation:** Uses [simplex-noise](https://github.com/jwagner/simplex-noise.js)
- **Seeded RNG:** Uses [seedrandom](https://github.com/davidbau/seedrandom)

## Support

- **Issues:** Report bugs on [GitHub Issues](https://github.com/yourusername/hex-battlegrounds/issues)
- **Discord:** Join the discussion on [Foundry VTT Discord](https://discord.gg/foundryvtt)
- **Documentation:** See the [Wiki](https://github.com/yourusername/hex-battlegrounds/wiki) for detailed guides

## Changelog

See [CHANGELOG.md](CHANGELOG.md) for version history.

---

**Version:** 1.0.0 (Phase 1 - MVP)
**Foundry VTT Compatibility:** v13+
**Status:** In Development
