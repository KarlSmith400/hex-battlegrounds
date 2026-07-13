# Changelog

All notable changes to the Hex Battlegrounds module will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added (Phase 2 code-review hardening + terrain expansion)
- 🏜️ **Canyon terrain type** - Dry depression / ravine (non-water negative elevation)
  - New `canyon` terrain (dark tan, movement cost 2, non-vision-blocking, default -10m)
  - Clustering-based depth mirroring water logic: isolated -5m, moderate -10m, deep -15m
  - Canyon slider added to the Terrain Distribution UI between Hills and Water
  - Default distribution: grass 0.40 / forest 0.20 / hills 0.15 / **canyon 0.05** / water 0.20
  - Whitelisted in `isValidTerrainType`, wired into `getMovementCost` in the public API
- 🔧 Shared `_countMatchingNeighbors` + `_depthFromClustering` helpers in `NoiseGenerator` (used by both water and canyon)

### Changed
- 🌊 **Elevation noise centered on 0** - when `elevation.min < 0`, noise is remapped so `noise=0.5 → elev=0` with asymmetric scaling to min/max. Smoothing no longer biases every tile toward the range midpoint (+5 with defaults) — grass/forest form organic depressions and rises naturally. Linear remap preserved when `elevation.min >= 0`.
- ⚡ **Elevation-overlay data URLs now cached** by rounded elevation - previously every hex generated a fresh canvas + `toDataURL()`, producing thousands of unique PNGs on large maps. Cache reduces overlay disk writes to the number of distinct elevation bands.
- ⚡ **Cleanup utility deletes batched via `Promise.all`** - orphaned-file deletion previously awaited each `/delete` fetch serially in a loop.
- 🧹 **`WallGenerator.clearGeneratedWalls` refactored to `static`** - clear path no longer constructs a `WallGenerator` with a `null` elevation map just to reach the cleanup method.
- 🛡️ **Dialog inputs clamped** - layer height clamped to [5, 50], wall threshold clamped to [5, 30]; out-of-range values snap back in the UI instead of silently defaulting to 10.
- 🛡️ **`WallHeight.setSourceElevationBounds` awaited defensively** - wrapped via `Promise.resolve` + `Promise.all` so any async internals are properly awaited.
- 🧹 **Bare `WallHeight` global replaced with `globalThis.WallHeight`** across wall-generator, tile-placer, and generation-dialog for lint compatibility.
- 🧹 **`hexCoords` flag now stores actual `{col, row}`** - previously stored pixel `{x, y}` under a hex-coord name; `col`/`row` plumbed into `_createColoredHexTile`.

### Fixed
- 🐛 **`ReferenceError: filePaths is not defined`** in `cleanup-orphaned-tiles.js` when no files were deleted (the common v13 path) - `filePaths.length` → `orphanedFiles.length`.
- 🐛 **Mountain elevation boost never fired** - `'mountain'` string comparison in `_adjustElevationForTerrain` never matched the actual `'mountains'` terrain-type ID. Fixed.
- 🐛 **Broken `/delete` HTTP calls removed from tile-clear path** - Foundry v13's file-delete endpoint returns 404, so every `clearGeneratedTiles()` was firing N failed serial HTTP requests. Texture cleanup now routed exclusively through the GM cleanup utility, which surfaces the v13 limitation to the user.
- 🐛 **Odd-row hex neighbor deltas in `base-generator`** corrected to match `wall-generator`'s odd-r convention (previously NW/NE on odd rows were shifted left by 1, skewing water-depth clustering and terrain-smoothing majority votes).
- 🐛 **Wall-generator comment claimed "flat-top" for HEXODDR** - HEXODDR is odd-r offset (pointy-top). Comment corrected; math left untouched pending live grid verification.

### Removed
- Dead `registerAutoCleanup` export in `cleanup-orphaned-tiles.js` (referenced an unregistered `autoCleanupOrphanedTiles` setting).
- Noisy debug sampling arrays (`waterSamples`, `waterOverlaySamples`) - summary counts kept.
- Verbose historical comment blocks in `tile-placer.js` (Wall-Height rationale block, "elevation text removed" breadcrumb) and `noise-generator.js` ("moved after terrain smoothing" note).

### Added (v0.2.0-dev - Phase 2)
- 🏔️ **Wall Height Module Integration** - Automatic cliff wall generation
  - New `WallGenerator` class for elevation-aware walls
  - Automatic cliff wall creation at elevation boundaries
  - HEXODDR hex neighbor detection (6 directions with odd/even row offset)
  - **Two-tier wall system**:
    - **Vision-blocking walls (5m+ elevation)**: Ethereal walls block line of sight but allow movement
    - **Movement-blocking walls (10m+ elevation)**: Terrain walls block both vision and movement
    - Hills at +5m/+10m/+15m properly block vision between 0m units
  - Configurable movement threshold (default: 10m)
  - Three wall types: terrain (blocks all), invisible (movement only), ethereal (vision only)
  - Wall coordinate calculation perpendicular to hex edges
  - Duplicate boundary removal algorithm
  - Batch wall creation using Wall Height API
  - Wall cleanup tracking via scene flags
  - **Vision blocking via cliff walls only** - tiles don't block vision, only walls at elevation changes
  - Graceful fallback when Wall Height not available
- 🏗️ **Levels Module Re-Integration** - Multi-level elevation support (Experimental)
  - Re-enabled Levels flags on tiles (`flags.levels = { rangeBottom, rangeTop }`)
  - Module detection with dependency checking (requires Wall Height)
  - Configurable layer height per tile (default: 10 units)
  - `_hasLevelsModule()` helper for safe detection
  - Proper elevation range configuration
  - Research completed on Levels V13 compatibility
  - ⚠️ **Known Issue:** Levels FoW handler throws errors during batch tile creation
  - Disabled by default with opt-in via Advanced Options
  - UI warning added: "⚠️ Experimental: May cause FoW handler errors during generation"
- 🎛️ **Phase 2 UI Controls** - Module integration settings
  - Module Integration section in Advanced Options
  - Levels Module toggle with detection status badges
  - Layer height configuration slider (5-50 units)
  - Wall generation enable/disable toggle
  - Elevation threshold slider (5-30 units)
  - Wall type dropdown (terrain/invisible/ethereal)
  - Module availability detection ("✓ Detected" / "✗ Not Available")
  - Contextual warnings for missing modules
  - Collapsible control panels
- 📚 **Documentation** - Phase 2 comprehensive guides
  - `WALL_HEIGHT_API_REFERENCE.md` - Complete Wall Height API reference
  - `PHASE_2_PLAN.md` - Implementation plan with research findings
  - Levels module compatibility research documented
  - Integration patterns and best practices

### Changed
- `api.js` - Added wall generation after tile placement
- `tile-placer.js` - Integrated wall cleanup with tile cleanup
- Scene dimension formula simplified to `(width + 1) × gridSize`
- Padding removed (set to 0) for exact tile fit
- ⚙️ **Wall Threshold Default**: Changed to **10m** (mech height) for MechWarrior Destiny
  - Elevation values use 5m increments (quantize=5)
  - UI range: 5-30m (step 5m)
  - Walls block movement at proper cliff heights
- 🌊 **Water Depth Variance**: Realistic water depth based on clustering
  - **Shallow water (-5m)**: Near shores, isolated water tiles (0-2 water neighbors)
  - **Moderate depth (-10m)**: Medium-sized bodies of water (3-4 water neighbors)
  - **Deep water (-15m)**: Large lakes/ocean centers (5-6 water neighbors)
  - Deep water terrain type: Always -15m (deepest)
  - Swamp: Fixed at -5m depth
  - **Elevation adjustment now runs AFTER terrain smoothing** to catch all water tiles
- 🎨 **Layered Tile System** - Improved transparency for Levels compatibility
  - Base layer: Colored hex tiles without elevation text
  - Overlay layer: Small transparent tiles with elevation numbers
  - Elevation text in semi-transparent circles for readability
  - Overlay tiles use `overhead: false` to prevent hover flicker
  - Z-index layering: base tile at elevation, overlay at elevation + 0.1
- 🧹 **Cleanup Utility** - Orphaned tile file detection
  - New `cleanup-orphaned-tiles.js` utility script
  - Scans `worlds/[world-id]/assets/tiles/` for unused files
  - Interactive confirmation dialog before cleanup
  - Tracks files no longer referenced by any scene
  - Macro provided for easy user access
  - Exposed via `game.hexBattlegrounds.cleanupOrphanedTiles()`

### Fixed
- ✅ Levels integration re-enabled with proper configuration
- ✅ Wall cleanup works with scene deletion
- ✅ Module detection handles missing dependencies gracefully
- ✅ Debug console.log error (undefined `col` and `row` variables)
- ✅ Wall generator `elevationDiff` variable naming bug
- ✅ Layered tile system `this.mapData` vs `this.config` property access
- ✅ Elevation overlay flicker during generation (use `{ render: false }` for batch creation with single render pass at end)
- ✅ **Water elevation bug** - Water tiles now correctly set to -5m depth
  - **Root cause:** Terrain smoothing was converting grass tiles to water AFTER elevation adjustment
  - **Fix:** Moved `_adjustElevationForTerrain()` to run AFTER `smoothTerrain()` in generation pipeline
  - Water tiles created by smoothing now properly get adjusted to negative elevation

### Known Issues
- ⚠️ **Levels Module FoW Handler Errors**: When Levels integration is enabled, the FoW (Fog of War) handler throws console errors during batch tile creation. This is the same issue that caused Levels to be disabled in Phase 1. Tiles are created successfully, but each tile generates an error. Levels integration is disabled by default and marked as experimental.
- ⚠️ **File Deletion API Unavailable**: Foundry v13 does not provide a file deletion API. The cleanup utility can identify orphaned tile files but cannot delete them programmatically. Users must manually delete files from `Data/worlds/[world-id]/assets/tiles/` directory.

### Important Notes
- 🤖 **Mech Token Configuration**: For proper vision with Wall Height module, mech tokens should be configured:
  - Set token elevation to terrain elevation (0m, 5m, 10m, 15m, etc.)
  - Set token height to 10 (representing 10m tall mechs) via `flags['wall-height'].tokenHeight = 10`
  - This allows mechs at 15m elevation (eye level 25m) to see over walls up to 25m tall
  - Mechs at 0m elevation (eye level 10m) are blocked by walls 10m+ tall

---

## [0.1.0] - 2026-01-11 (Phase 1 Complete)
- ✅ Advanced options toggle (no browser navigation)
- ✅ Randomize button clickability (full button area)
- ✅ Scene name input saving correctly
- ✅ Map width calculations (40×15 maps now proper width)
- ✅ Control button styling (follows Foundry UI guidelines)

### Documentation
- Created `FOUNDRY_HEX_GRID_REFERENCE.md` - Complete grid system reference
- Created `GRID_FIXES_APPLIED.md` - Alignment fix summary
- Created `ALIGNMENT_FIXES_FINAL.md` - Complete fix documentation
- Created `CLEANUP_AND_OPTIMIZATION.md` - Cleanup and caching guide
- Created `UI_BUTTON_INTEGRATION.md` - Button implementation guide

### Planned for v1.0.0 (Phase 1 - MVP)
- Basic procedural terrain generation using Perlin/Simplex noise
- Support for 4 terrain types: grass, forest, hills, water
- Configurable map size and hex dimensions
- Seed-based generation for reproducible maps
- Basic elevation support
- Foundry VTT scene integration
- Generation UI dialog
- Module settings configuration

### Planned for v1.1.0 (Phase 2)
- Multi-level elevation system
- Levels module integration
- Cliff wall generation
- Wall Height module support
- Enhanced elevation controls in UI

### Planned for v1.2.0 (Phase 3)
- Terrain features (rivers, lakes, forests)
- Template-based generation system
- Pre-built terrain templates
- Smooth terrain transitions
- Export/import functionality

### Planned for v1.3.0 (Phase 4)
- Performance optimization
- Visual polish
- Complete documentation
- Video tutorials
- Foundry package repository release

## [1.0.0] - 2025-01-10

Initial release - Phase 1 MVP ✅

### Added
- ✅ Module structure and initialization
- ✅ Core API framework (`HexBattlegroundsAPI`)
- ✅ Hex coordinate mathematics utilities
- ✅ Seeded random number generator (Mulberry32)
- ✅ Input validation utilities
- ✅ Simplex noise implementation with FBM
- ✅ Noise-based terrain generator
- ✅ Scene builder with HEXODDR grid support
- ✅ Tile placer with perfect hex alignment
- ✅ 4 terrain types (grass, forest, hills, water) with 15 total available
- ✅ Elevation system with visualization (brightness + text overlay)
- ✅ Seed-based reproducible generation
- ✅ Terrain smoothing to remove isolated hexes
- ✅ Statistics generation (terrain distribution, elevation stats)
- ✅ **Generation Dialog UI** - User-friendly interface
- ✅ Terrain distribution sliders with real-time feedback
- ✅ Elevation controls with collapsible section
- ✅ Seed randomization button
- ✅ Advanced options (noise parameters, smoothing)
- ✅ Validation warnings and error messages
- ✅ Macro system for easy access
- ✅ Comprehensive documentation (QUICKSTART, FIRST_USE_GUIDE, etc.)
- ✅ Testing checklist with 100+ test cases
- ✅ Forward-thinking design for Phase 4 image-based tiles

### Fixed
- ✅ Hex tile alignment using Foundry's `grid.getCenterPoint()` API
- ✅ Hex shape rendering (proper 6-sided polygons)
- ✅ Hex orientation detection (flat-top vs pointy-top)
- ✅ Canvas dimensions for full hexagon rendering
- ✅ Elevation brightness adjustment
- ✅ Duplicate function exports
- ✅ Module folder naming (hex-battlegrounds)

### Known Issues
- ⚠️ Levels module v6.0.21 FoW handler errors (tiles work, console spam only)
- ⚠️ Scene controls button not implemented (macro alternative provided)
- Basic module settings
- README and documentation

### Technical Details
- Foundry VTT v13+ compatibility
- ES6 module architecture
- MIT License
- Open source on GitHub

---

[Unreleased]: https://github.com/KarlSmith400/hex-battlegrounds/compare/v0.1.0...HEAD
[1.0.0]: https://github.com/KarlSmith400/hex-battlegrounds/releases/tag/v0.1.0
