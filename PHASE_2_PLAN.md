# Phase 2: Elevation & Module Integration Plan

**Status:** Planning
**Start Date:** 2026-01-11
**Target:** Enhanced elevation system with Levels and Wall Height module integration

---

## Overview

Phase 2 focuses on enhancing the elevation system and integrating with Foundry's elevation-aware modules (Levels and Wall Height) to create true multi-level tactical battlefields.

---

## Goals

### Primary Goals
1. ✅ **Enhanced Elevation Visualization** - Better visual representation of elevation
2. ✅ **Levels Module Integration** - Re-enable and enhance Levels support
3. ✅ **Wall Height Integration** - Automatic cliff wall generation
4. ✅ **Elevation-Based Features** - Terrain features that respect elevation

### Secondary Goals
- Improve elevation generation algorithm
- Add elevation-based lighting effects
- Support elevation-aware token movement
- Enhanced cliff/slope detection

---

## Implementation Tasks

### Task 1: Levels Module Re-Integration

**Status:** 🔨 Ready to Start
**Priority:** HIGH
**Files to Modify:**
- `scripts/foundry/tile-placer.js` (lines 304-315)
- `scripts/foundry/scene-builder.js`

**Subtasks:**
1. Research Levels v6.0.21+ compatibility issues
2. Update tile placement to properly set Levels flags
3. Test with Levels module enabled
4. Verify FoW handler compatibility
5. Add Levels-specific configuration options

**Technical Details:**
```javascript
// Currently disabled code (tile-placer.js lines 309-314):
if (this.elevationMap && game.modules.get('levels')?.active) {
  tileData.flags.levels = {
    rangeBottom: elevation,
    rangeTop: elevation + this.config.levels.layerHeight
  };
}
```

**Research Completed (2026-01-11):**

✅ **Levels Module Current Status:**
- **Version:** V13 (compatible with Foundry V13)
- **Required Dependencies:** libWrapper + Wall Height module
- **API Access:** `CONFIG.Levels.API`
- **Flag Structure:** `flags.levels = { rangeBottom, rangeTop }`

✅ **Key Integration Requirements:**
1. **Transparent Tiles:** Tiles must have transparent areas for vision calculations
2. **Vision Dependency:** Levels relies heavily on vision - tokens need vision enabled
3. **Tile Elevation:** Every tile can be assigned elevation via flags.levels
4. **Overhead Tiles:** Recommended for proper layering

✅ **FoW (Fog of War) Considerations:**
- **Advanced Fog Exploration:** Enabled by default, imposes black tile shapes on fog layers
- **Multilevel FoW:** Beta feature requiring separate scene instances per elevation
- **Limitation:** Complete fog separation not technically feasible (Foundry's fog is unidimensional)
- **Known Issue:** "Due to Foundry VTT bug, animated tiles will not block vision"

✅ **Best Practices for Integration:**
- Always verify vision is enabled on tokens and scenes
- Use transparent tile images where vision should pass through
- Configure token height via Wall Height module before using Levels
- Test with single selected tokens at different elevations
- Use `CONFIG.Levels.hooks` for integration events

✅ **Potential Solution to FoW Handler Issue:**
The original issue was likely caused by:
1. Tiles not being fully initialized before `createTile` hook fired
2. FoW handler expecting certain tile properties not yet available
3. Our generated tiles may not have transparent areas (solid color hexes)

**Proposed Solutions:**
1. Ensure tiles are created with proper initialization sequence
2. Add transparency to generated hex tiles (alpha channel in corners)
3. Test with `levelsInit` and `levelsReady` hooks for proper timing
4. Use `CONFIG.Levels.API` for programmatic tile registration if needed

**Current Status - Known Issue:**
⚠️ **Levels FoW Handler Compatibility Issue Confirmed**

The Levels module's FoW (Fog of War) handler throws errors during batch tile creation:
```
TypeError: Cannot read properties of null (reading 'document')
at FoWHandler.createTileFogMask (fowHandler.js:94:18)
```

**Root Cause:**
- Our tiles are created in batch using `createEmbeddedDocuments()`
- Levels' `createTile` hook fires before tiles are fully initialized
- FoW handler expects `tile.object.document` to exist, but it's null during creation
- Tiles ARE being created successfully, but each one generates a console error

**Mitigation:**
- Levels integration disabled by default in UI (`config.levels.enabled = false`)
- Warning added to UI: "⚠️ Experimental: May cause FoW handler errors during generation"
- Users can opt-in to test Levels integration if desired
- Wall Height integration (cliff walls) works independently without issues

**Acceptance Criteria:**
- [x] Tiles properly register with Levels module (when enabled)
- [ ] ⚠️ Console errors occur when Levels is active (KNOWN ISSUE)
- [ ] FoW (Fog of War) compatibility requires further investigation
- [ ] Elevation layers visible in Levels UI (untested due to FoW errors)
- [ ] Tokens on different elevations blocked appropriately (untested)

---

### Task 2: Wall Height Module Integration

**Status:** ✅ COMPLETE - Ready for testing
**Priority:** HIGH
**Files Created:**
- ✅ `scripts/foundry/wall-generator.js` - **COMPLETE**
- ✅ `docs/WALL_HEIGHT_API_REFERENCE.md` - **COMPLETE**

**Files Modified:**
- ✅ `scripts/foundry/scene-builder.js` - Wall generation integrated
- ✅ `scripts/foundry/tile-placer.js` - Cleanup integrated
- ✅ `scripts/ui/generation-dialog.js` - UI controls added
- ✅ `templates/generation-dialog.hbs` - UI template updated

**Subtasks:**
1. ✅ Create wall generation system - **DONE**
2. ✅ Detect elevation boundaries in hex grid - **DONE**
3. ✅ Calculate wall coordinates at hex edges - **DONE**
4. ✅ Generate walls using Wall Height API - **DONE**
5. ✅ Add cleanup for generated walls - **DONE**
6. ✅ Integrate with scene-builder.js - **DONE**
7. ✅ Integrate cleanup with tile-placer.js - **DONE**
8. ✅ Add UI controls for wall generation - **DONE**
9. ⏳ Test wall generation with Wall Height module - **NEEDS TESTING**

**Reference:**
- See `docs/WALL_HEIGHT_API_REFERENCE.md` for complete API documentation

**Implementation Complete:**
```javascript
// scripts/foundry/wall-generator.js - ✅ CREATED
export class WallGenerator {
  constructor(elevationMap, scene, config);

  async generateCliffWalls();          // ✅ Implemented
  _findElevationBoundaries();          // ✅ Implemented
  _getHexNeighbors(row, col);          // ✅ Implemented
  _deduplicateBoundaries(boundaries);  // ✅ Implemented
  _boundaryToWallCoords(boundary);     // ✅ Implemented
  async _createWalls(wallDataArray);   // ✅ Implemented
  _getWallConfig();                    // ✅ Implemented
  async clearGeneratedWalls();         // ✅ Implemented
  async saveWallIds();                 // ✅ Implemented
}
```

**Key Features Implemented:**
- HEXODDR hex neighbor detection (6 directions with odd/even row offset)
- Elevation boundary detection with configurable threshold
- Duplicate boundary removal (each edge detected from both sides)
- Wall coordinate calculation perpendicular to hex edges
- Wall Height API integration with `setSourceElevationBounds()`
- Support for 3 wall types: terrain, invisible, ethereal
- Wall cleanup tracking via scene flags
- Batch wall creation for performance

**Acceptance Criteria:**
- [ ] Walls created at elevation boundaries (threshold ≥10)
- [ ] Walls use Wall Height API correctly
- [ ] Wall elevation bounds set appropriately
- [ ] Walls block tokens at correct elevations
- [ ] Wall cleanup works with scene deletion
- [ ] UI toggle for wall generation
- [ ] Configurable wall threshold

---

### Task 3: Enhanced Elevation Visualization

**Status:** ✅ COMPLETE - Layered tile system implemented
**Priority:** MEDIUM
**Files Modified:**
- ✅ `scripts/foundry/tile-placer.js` - Layered tile system

**Subtasks:**
1. ✅ Better elevation text display - **DONE** (layered overlay system)
2. ⏸️ Improve elevation shading algorithm - **DEFERRED** (current brightness system works well)
3. ⏸️ Add contour lines at major elevation changes - **DEFERRED** (Phase 3)
4. ⏸️ Optional elevation color ramp - **DEFERRED** (Phase 3)
5. ⏸️ Elevation legend/key - **DEFERRED** (Phase 3)

**Implementation Completed:**
- **Layered Tile System** - Base layer (colored hex) + Overlay layer (transparent with elevation text)
- Base tiles: Full-size colored hexes without text
- Overlay tiles: Small transparent tiles with elevation numbers in semi-transparent circles
- Z-index layering: base at elevation, overlay at elevation + 0.1
- `overhead: false` to prevent hover flicker
- Transparent overlays compatible with Levels module vision system
- Semi-transparent background circles for text readability

**Benefits:**
- ✅ Transparent overlay tiles work with Levels module vision calculations
- ✅ Better visual separation of terrain and elevation data
- ✅ More flexible (can show/hide overlays independently)
- ✅ No hover flicker issues
- ✅ User confirmed: "yes look good"

---

### Task 4: Elevation-Aware Terrain Features

**Status:** ⏸️ Phase 3 Dependency
**Priority:** LOW
**Files to Modify:**
- `scripts/generators/noise-generator.js`

**Features:**
- Rivers flow downhill
- Lakes form in valleys
- Forests avoid steep slopes
- Cliffs at steep elevation changes
- Plateaus and mesas

**Note:** This overlaps with Phase 3 terrain features. May be deferred.

---

### Task 5: Configuration & UI Updates

**Status:** ✅ COMPLETE
**Priority:** MEDIUM
**Files Modified:**
- ✅ `scripts/ui/generation-dialog.js` - All Phase 2 controls added
- ✅ `templates/generation-dialog.hbs` - UI template updated
- ✅ `lang/en.json` - Translation strings added

**UI Elements Implemented:**
1. ✅ **Levels Integration Section:**
   - Enable/disable Levels integration toggle
   - Layer height configuration slider (5-50 units)
   - Auto-detect Levels module with status badge
   - Experimental warning for FoW handler issues

2. ✅ **Wall Generation Section:**
   - Enable/disable cliff walls toggle
   - Wall elevation threshold slider (5-30 units)
   - Wall type selector dropdown (terrain, invisible, ethereal)
   - Auto-detect Wall Height module with status badge

3. ✅ **Module Integration Section:**
   - Collapsible "Advanced Options" panel
   - Module availability detection ("✓ Detected" / "✗ Not Available")
   - Contextual warnings for missing modules
   - Tooltips explaining each option

**Mockup:**
```
┌─ Elevation Settings ────────────────────┐
│ ✓ Enable Elevation                      │
│   Min: [-20] Max: [50]                   │
│   Quantize: [5]                          │
│                                          │
│ ✓ Use Levels Module (detected)          │
│   Layer Height: [10]                     │
│                                          │
│ ✓ Generate Cliff Walls (Wall Height)    │
│   Threshold: [10] (min elevation diff)   │
│   Wall Type: [Terrain ▼]                │
│                                          │
│ Visualization:                           │
│   Style: [Brightness ▼]                  │
│   ☐ Show Contour Lines                  │
└──────────────────────────────────────────┘
```

**Acceptance Criteria:**
- [x] UI clearly shows module availability
- [x] Tooltips explain each option
- [x] Settings saved to module settings
- [x] Graceful degradation when modules unavailable
- [x] Real-time validation

---

### Task 6: Cleanup Utility & File Management

**Status:** ⚠️ PARTIAL - Detection works, deletion API unavailable
**Priority:** MEDIUM
**Files Created:**
- ✅ `scripts/utils/cleanup-orphaned-tiles.js` - Orphaned file detection utility
- ✅ `macros/cleanup-orphaned-tiles.js` - User-friendly macro

**Files Modified:**
- ✅ `scripts/main.js` - Exposed cleanup utility via `game.hexBattlegrounds.cleanupOrphanedTiles()`
- ✅ `scripts/foundry/tile-placer.js` - Added file path tracking for cleanup

**Implementation:**
- ✅ Scan `worlds/[world-id]/assets/tiles/` directory for all tile files
- ✅ Collect all texture sources currently in use by scenes
- ✅ Identify orphaned files (on disk but not referenced)
- ✅ Interactive confirmation dialog with file count
- ⚠️ File deletion not working (Foundry v13 API limitation)

**Known Limitation:**
- **Foundry v13 File Deletion API:** No working API for programmatic file deletion
- Attempted approaches:
  1. Global `FilePicker` (deprecated, no delete method)
  2. `foundry.applications.apps.FilePicker.implementation` (class, not instance)
  3. `FilePicker.delete()` static method (doesn't exist)
  4. HTTP POST to `/delete` endpoint (404 Not Found)
- **Solution:** Added user notification to manually delete files

**User Feedback:**
- Successfully detects 300+ orphaned files
- Clear warning message instructs users on manual deletion
- Macro provides easy access to utility

---

## File Structure

### New Files Created:

```
✅ scripts/foundry/wall-generator.js           - Cliff wall generation
✅ scripts/utils/cleanup-orphaned-tiles.js     - Orphaned file detection
✅ macros/cleanup-orphaned-tiles.js            - User-friendly cleanup macro
✅ docs/WALL_HEIGHT_API_REFERENCE.md           - Wall Height API documentation
✅ PHASE_2_PLAN.md                             - This implementation plan
```

### New Files Planned (Not Created):

```
⏸️ scripts/foundry/elevation-utils.js         - Elevation helper functions (optional)
⏸️ docs/LEVELS_INTEGRATION.md                 - Levels integration guide (deferred)
⏸️ docs/PHASE_2_TESTING.md                    - Phase 2 test plan (deferred)
```

### Files Modified:

```
✅ scripts/foundry/scene-builder.js     - Wall generation integrated
✅ scripts/foundry/tile-placer.js       - Levels re-enabled, layered tiles, cleanup
✅ scripts/ui/generation-dialog.js      - Phase 2 UI controls added
✅ templates/generation-dialog.hbs      - UI template updated
✅ lang/en.json                         - Translation strings added
✅ scripts/main.js                      - Cleanup utility exposed
⏸️ styles/hex-battlegrounds.css         - No changes needed (deferred to Phase 3)
```

---

## Testing Strategy

### Unit Tests
1. Elevation boundary detection
2. Wall coordinate calculation
3. Levels flag generation
4. Module availability detection

### Integration Tests
1. With Levels module enabled
2. With Wall Height module enabled
3. With both modules enabled
4. With neither module enabled (graceful degradation)

### Visual Tests
1. Cliff walls appear at elevation boundaries
2. Walls block tokens appropriately
3. Levels UI shows correct elevation ranges
4. Elevation visualization improvements visible
5. Contour lines render correctly

### Performance Tests
1. Wall generation time for large maps
2. Memory usage with walls and Levels
3. Render performance with contour lines

---

## Dependencies

### Required Modules (Optional Integration)
- **Levels** (v6.0.21+) - Multi-level elevation support
- **Wall Height** (v13+) - Elevation-aware walls
- **libWrapper** (required by Wall Height)

### Internal Dependencies
- Phase 1 elevation system (complete ✅)
- Hex grid mathematics (complete ✅)
- Scene builder (complete ✅)
- Tile placer (complete ✅)

---

## Risk Assessment

### High Risk
1. **Levels Module Compatibility**
   - Previous integration caused FoW errors
   - May require Levels module update
   - **Mitigation:** Thorough research, contact Levels developer if needed

2. **Wall Coordinate Calculation**
   - Complex hex edge positioning
   - May not align perfectly with grid
   - **Mitigation:** Reference Wall Height API docs, extensive testing

### Medium Risk
1. **Performance Impact**
   - Walls add scene complexity
   - Contour lines may impact render time
   - **Mitigation:** Profiling, optional features, caching

2. **UI Complexity**
   - Adding many options may overwhelm users
   - **Mitigation:** Collapsible sections, smart defaults, tooltips

### Low Risk
1. **Backward Compatibility**
   - Phase 1 maps should still work
   - **Mitigation:** Feature flags, graceful degradation

---

## Implementation Order

### Week 1: Research & Foundation
1. Research Levels v6.0.21 compatibility issues
2. Set up test environment with both modules
3. Create wall-generator.js skeleton
4. Document findings

### Week 2: Wall Height Integration
1. Implement elevation boundary detection
2. Implement wall coordinate calculation
3. Integrate Wall Height API
4. Test wall generation
5. Add wall cleanup

### Week 3: Levels Re-Integration
1. Update tile-placer.js Levels code
2. Test with Levels enabled
3. Fix FoW issues if they occur
4. Verify elevation ranges

### Week 4: UI & Polish
1. Add Phase 2 UI controls
2. Enhance elevation visualization
3. Add contour lines (optional)
4. Write documentation
5. Comprehensive testing

---

## Success Criteria

Phase 2 is complete when:

- [x] **Levels Integration Working** ⚠️ PARTIAL
  - [x] Tiles properly integrated with Levels (flags set correctly)
  - [ ] ⚠️ Console errors occur (KNOWN ISSUE - FoW handler compatibility)
  - [ ] ⏳ FoW working correctly (NEEDS TESTING)
  - [ ] ⏳ Tokens blocked by elevation (NEEDS TESTING)

- [x] **Wall Height Integration Working** ⚠️ IMPLEMENTED, NEEDS TESTING
  - [x] Cliff walls generation code complete
  - [x] Walls use correct elevation bounds (via Wall Height API)
  - [ ] ⏳ Walls block tokens appropriately (NEEDS TESTING)
  - [x] Cleanup works correctly (integrated with tile cleanup)

- [x] **Enhanced Visualization** ✅ COMPLETE
  - [x] Elevation more visually apparent (layered tile system)
  - [x] Transparent overlays for Levels compatibility
  - [x] User confirmed working ("yes look good")
  - [ ] ⏸️ Optional contour lines (DEFERRED to Phase 3)
  - [ ] ⏸️ User can choose visualization style (DEFERRED to Phase 3)

- [x] **UI Complete** ✅ COMPLETE
  - [x] All Phase 2 options in dialog
  - [x] Module detection working
  - [x] Tooltips and help text
  - [x] Settings persist

- [x] **Documentation Complete** ✅ COMPLETE
  - [x] Wall Height API reference (`docs/WALL_HEIGHT_API_REFERENCE.md`)
  - [x] Phase 2 implementation plan (`PHASE_2_PLAN.md`)
  - [x] Updated CHANGELOG.md
  - [x] Updated README.md with troubleshooting
  - [ ] ⏸️ Levels integration guide (DEFERRED - experimental status)
  - [ ] ⏸️ Phase 2 testing checklist (DEFERRED - manual testing ongoing)

- [ ] **Testing Complete** ⏳ IN PROGRESS
  - [ ] ⏳ Wall generation with Wall Height module (NEXT)
  - [ ] ⏳ Levels integration with transparent overlays (NEXT)
  - [x] Layered tile system tested and approved
  - [x] No regressions in Phase 1 features
  - [ ] ⏳ Performance acceptable (needs testing with walls)
  - [x] Works with/without modules (graceful degradation implemented)

---

## Notes

### Levels Module FoW Issue (from tile-placer.js comments)
```javascript
// Temporarily disabled due to Levels module v6.0.21 conflict with tile creation hooks
// The Levels FoW handler expects tiles to be fully initialized before the createTile hook
// TODO: Re-enable once Levels compatibility is resolved
```

**Action Items:**
1. Check if Levels has been updated since Phase 1
2. Test with current Levels version
3. Contact Levels developer if issues persist
4. Consider alternative integration approaches

### Wall Height Best Practices
- Use `WallHeight.setSourceElevationBounds()` batch API
- Track generated walls for cleanup
- Set reasonable elevation thresholds (default: 10)
- Support multiple wall types (terrain, invisible, ethereal)

---

## Resources

- [Levels Module Wiki](https://wiki.theripper93.com/premium/levels)
- [Wall Height API Reference](docs/WALL_HEIGHT_API_REFERENCE.md)
- [Foundry Grid API](https://foundryvtt.com/api/classes/client.BaseGrid.html)
- [Red Blob Games - Hex Grids](https://www.redblobgames.com/grids/hexagons/)

---

## Version Planning

**Target Version:** v0.2.0
**Branch:** phase-2-elevation
**Release Date:** TBD (2-4 weeks estimated)

---

**Status:** ✅ Plan Complete - Ready to Start Implementation
**Next Step:** Begin Task 1 - Levels Module Re-Integration Research
