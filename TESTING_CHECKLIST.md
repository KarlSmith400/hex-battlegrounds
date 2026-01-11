# Hex Battlegrounds - Testing Checklist

## Phase 1 MVP Testing

### Setup Tests

- [ ] **Module Installation**
  - [ ] Module appears in Foundry's module list
  - [ ] Module can be enabled without errors
  - [ ] Console shows "Hex Battlegrounds loaded successfully" message
  - [ ] No errors in browser console on load

- [ ] **Macro Creation**
  - [ ] Can create macro with `open-generator.js` code
  - [ ] Macro runs without errors
  - [ ] Dialog opens when macro is clicked

### UI Dialog Tests

- [ ] **Dialog Opening**
  - [ ] Dialog opens via macro
  - [ ] Dialog opens via console command: `game.hexBattlegrounds.openGenerator()`
  - [ ] Dialog has proper title and styling
  - [ ] All controls are visible and properly styled

- [ ] **Scene Name Input**
  - [ ] Can type custom scene name
  - [ ] Default name is populated
  - [ ] Special characters are handled

- [ ] **Map Size Controls**
  - [ ] Width slider works (10-60 range)
  - [ ] Height slider works (10-40 range)
  - [ ] Hex size slider works (50-200 range)
  - [ ] Values update in real-time
  - [ ] Tile count estimate updates correctly

- [ ] **Terrain Distribution Sliders**
  - [ ] Grass slider works (0-100%)
  - [ ] Forest slider works (0-100%)
  - [ ] Hills slider works (0-100%)
  - [ ] Water slider works (0-100%)
  - [ ] Percentage displays update in real-time
  - [ ] Total percentage warning appears when ≠ 100%
  - [ ] Normalize button balances percentages to 100%

- [ ] **Elevation Controls**
  - [ ] Checkbox toggles elevation on/off
  - [ ] Min/Max/Quantize inputs appear when enabled
  - [ ] Min elevation accepts negative values
  - [ ] Max elevation accepts positive values
  - [ ] Quantize value updates properly

- [ ] **Seed Input**
  - [ ] Can enter custom seed value
  - [ ] Randomize button generates new seed
  - [ ] Empty seed is accepted (random generation)

- [ ] **Advanced Options**
  - [ ] Section can be collapsed/expanded
  - [ ] Noise scale slider works
  - [ ] Octaves slider works
  - [ ] Persistence slider works
  - [ ] Lacunarity slider works
  - [ ] Smoothing slider works
  - [ ] Hex distance input works

- [ ] **Generate/Cancel Buttons**
  - [ ] Cancel button closes dialog
  - [ ] Generate button disabled when config invalid
  - [ ] Generate button shows "Generating..." during generation
  - [ ] Generate button re-enables on error

### Generation Tests

#### Small Maps (Performance: <1s)

- [ ] **10×10 Map**
  - [ ] Generates without errors
  - [ ] Scene created and opened
  - [ ] Tiles visible and aligned
  - [ ] Generation time <1 second

- [ ] **15×10 Map**
  - [ ] Generates without errors
  - [ ] All terrain types present
  - [ ] Generation time <1 second

#### Medium Maps (Performance: 1-2s)

- [ ] **20×15 Map** (Default)
  - [ ] Generates without errors
  - [ ] Tiles perfectly aligned with grid
  - [ ] All terrain types visible
  - [ ] Generation time ~1-1.5 seconds

- [ ] **25×20 Map**
  - [ ] Generates without errors
  - [ ] No performance issues
  - [ ] Generation time ~2 seconds

#### Large Maps (Performance: 2-5s)

- [ ] **30×20 Map**
  - [ ] Generates without errors
  - [ ] All tiles render correctly
  - [ ] Generation time ~2-3 seconds

- [ ] **40×30 Map**
  - [ ] Generates without errors
  - [ ] Warning about large map shown
  - [ ] Generation time ~4-5 seconds

### Terrain Distribution Tests

- [ ] **Grass Heavy (70%)**
  - [ ] Mostly grass tiles
  - [ ] Distribution matches slider values

- [ ] **Forest Heavy (60%)**
  - [ ] Mostly forest tiles
  - [ ] Natural clustering visible

- [ ] **Hills Heavy (50%)**
  - [ ] Mostly hills tiles
  - [ ] Terrain looks appropriate

- [ ] **Water Heavy (50%)**
  - [ ] Mostly water tiles
  - [ ] Water forms natural bodies

- [ ] **Balanced (25% each)**
  - [ ] Even distribution
  - [ ] All terrain types present

### Elevation Tests

- [ ] **Elevation Disabled**
  - [ ] All tiles at same level (z=0)
  - [ ] No elevation text overlay
  - [ ] Tiles same brightness

- [ ] **Elevation Enabled (Default: -10 to +20)**
  - [ ] Tiles have varying elevation
  - [ ] Higher tiles are brighter
  - [ ] Lower tiles are darker
  - [ ] Elevation text visible on tiles with |elevation| ≥ 5

- [ ] **Extreme Elevation (-50 to +50)**
  - [ ] Wide elevation range
  - [ ] Text overlays visible
  - [ ] Color brightness varies significantly

- [ ] **Quantize = 5**
  - [ ] All elevations are multiples of 5 (-10, -5, 0, 5, 10, etc.)

- [ ] **Quantize = 10**
  - [ ] All elevations are multiples of 10

### Seed Tests

- [ ] **Same Seed = Same Map**
  - [ ] Generate with seed 12345
  - [ ] Generate again with seed 12345
  - [ ] Maps are identical

- [ ] **Different Seeds = Different Maps**
  - [ ] Generate with seed 100
  - [ ] Generate with seed 200
  - [ ] Maps are different

- [ ] **No Seed (Random)**
  - [ ] Generates different map each time

### Validation Tests

- [ ] **Invalid Terrain Total**
  - [ ] Warning shows when total ≠ 100%
  - [ ] Can still generate (auto-normalizes)

- [ ] **Invalid Map Size**
  - [ ] Width/height outside range prevented by sliders
  - [ ] Hex size outside range prevented by sliders

- [ ] **Empty Scene Name**
  - [ ] Error message shown
  - [ ] Generation prevented

### Visual Quality Tests

- [ ] **Hex Shape**
  - [ ] Tiles are proper hexagons (6 sides)
  - [ ] No clipping at top/bottom
  - [ ] Flat-top orientation correct

- [ ] **Hex Alignment**
  - [ ] Tiles perfectly aligned with Foundry's hex grid
  - [ ] No gaps between tiles
  - [ ] No overlapping tiles
  - [ ] Grid lines match tile edges

- [ ] **Color Coding**
  - [ ] Grass is green (#6B8E23)
  - [ ] Forest is dark green (#228B22)
  - [ ] Hills are brown (#8B7355)
  - [ ] Water is blue (#4682B4)

- [ ] **Elevation Visualization**
  - [ ] Brightness increases with elevation
  - [ ] Brightness decreases with negative elevation
  - [ ] Text overlay is white and readable
  - [ ] Text centered on hex

### API Tests (Console)

- [ ] **Direct Generation**
  ```javascript
  const api = game.modules.get('hex-battlegrounds').api;
  await api.generate({
    name: "API Test",
    width: 15,
    height: 10,
    terrain: { grass: 0.7, forest: 0.3 }
  });
  ```

- [ ] **Generate Map Data Only**
  ```javascript
  const data = await api.generateMapData({
    width: 10,
    height: 10,
    terrain: { grass: 0.5, forest: 0.5 }
  });
  console.log(data.metadata.statistics);
  ```

- [ ] **Query Terrain**
  ```javascript
  const terrain = api.getTerrainAt(500, 500, canvas.scene);
  const elevation = api.getElevationAt(500, 500, canvas.scene);
  console.log({ terrain, elevation });
  ```

### Error Handling Tests

- [ ] **Module Not Loaded**
  - [ ] Macro shows error if module inactive

- [ ] **Scene Creation Failed**
  - [ ] Proper error message shown
  - [ ] Dialog doesn't close
  - [ ] Can retry generation

- [ ] **Browser Console**
  - [ ] No uncaught errors during generation
  - [ ] Levels module errors only (known issue)

### Browser Compatibility Tests

- [ ] **Chrome/Edge**
  - [ ] Dialog renders correctly
  - [ ] Generation works
  - [ ] Hex tiles display properly

- [ ] **Firefox**
  - [ ] Dialog renders correctly
  - [ ] Generation works
  - [ ] Hex tiles display properly

- [ ] **Safari** (if available)
  - [ ] Dialog renders correctly
  - [ ] Generation works
  - [ ] Hex tiles display properly

### Edge Cases

- [ ] **Minimum Map Size (10×10)**
  - [ ] Generates without errors
  - [ ] All features work

- [ ] **Maximum Map Size (60×40)**
  - [ ] Generates (may be slow)
  - [ ] Warning shown about performance

- [ ] **All One Terrain Type (100%)**
  - [ ] Generates uniform terrain
  - [ ] No errors

- [ ] **Extreme Hex Size (50px)**
  - [ ] Tiny hexes render correctly

- [ ] **Extreme Hex Size (200px)**
  - [ ] Large hexes render correctly

## Known Issues (Expected)

- ⚠️ **Levels Module Errors**: Console spam from Levels v6.0.21 (tiles still work)
- ⚠️ **Scene Controls Button**: Not implemented (use macro instead)

## Testing Results

**Date Tested**: _______________

**Tester**: _______________

**Foundry Version**: _______________

**Module Version**: 1.0.0

**Overall Status**: ⬜ Pass / ⬜ Fail

**Notes**:
_______________________________________________________________________________
_______________________________________________________________________________
_______________________________________________________________________________
