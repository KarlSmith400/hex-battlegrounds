# Ready for Testing - UI Buttons Complete

## What's Been Implemented

All UI improvements and button integrations are now complete! Here's what's ready:

### 1. ✅ Generation Dialog Fixes
- **Seed input**: Now wider (200px) with monospace font for easy reading
- **Advanced options**: Fixed - no longer opens browser, toggles correctly
- **Seed randomize button**: Now has visual feedback and is fully clickable
- **Scene name**: Now properly saves custom names
- **Map dimensions**: Fixed width calculations - 40×15 and larger maps now generate correctly

### 2. ✅ Scene Control Button (Context-Sensitive)
- **Location**: Left sidebar, Tiles control group
- **When visible**: Only when a scene is active
- **How to access**:
  1. Open or create a scene
  2. Click "Tiles" in the left sidebar controls
  3. Look for the map icon button
  4. Click to open the generator dialog

### 3. ✅ Sidebar Button (Always Visible)
- **Location**: Left sidebar tabs (with Chat, Actors, Items, etc.)
- **When visible**: Always - even without an active scene
- **How to access**: Look for the green map icon button in the vertical sidebar
- **Note**: This is the primary access method

### 4. ✅ Documentation Created
- **File**: `docs/UI_BUTTON_INTEGRATION.md`
- **Contents**:
  - Complete implementation guide
  - Foundry v13 compatibility notes
  - Troubleshooting steps
  - Code examples
  - Future reference for maintenance

## How to Test

### Step 1: Restart Foundry
Close and reopen Foundry VTT completely to load the new code.

### Step 2: Check Console on Load
1. Press F12 to open browser console
2. Look for these messages:
   - `Hex Battlegrounds | Initializing module`
   - `Hex Battlegrounds | Module ready`
   - `Hex Battlegrounds loaded successfully`
   - `Hex Battlegrounds | renderSidebarTab hook fired`
   - `Hex Battlegrounds | Found sidebar tabs, adding button`
   - `Hex Battlegrounds | Added sidebar button successfully`

### Step 3: Find the Sidebar Button
**Location**: Left sidebar, with the vertical tab buttons (Chat, Actors, Items, etc.)

**Appearance**:
- Green background button
- Map icon (📍)
- 40px × 40px square
- Should be at the bottom of the sidebar tabs

**What to check**:
- [ ] Button is visible
- [ ] Button has green background
- [ ] Button has map icon
- [ ] Hovering shows slight glow and scale effect
- [ ] Tooltip shows "Hex Battlegrounds" on hover

### Step 4: Click the Sidebar Button
1. Click the button
2. Generation Dialog should open immediately
3. Check console for: `Hex Battlegrounds | Sidebar button clicked`

### Step 5: Test the Scene Control Button (Optional)
1. Open or create a scene
2. Click "Tiles" in the left sidebar controls
3. Look for the map icon button in the tiles toolbar
4. Click it - should also open the dialog
5. Check console for: `Hex Battlegrounds | Button clicked!`

### Step 6: Test All Dialog Fixes
Use the testing checklist:

1. **Scene Name**:
   - [ ] Type a custom name like "My Battle Map"
   - [ ] Click Generate
   - [ ] Verify scene is created with that exact name

2. **Seed Input**:
   - [ ] Check if you can read the full seed number
   - [ ] Click the dice icon to randomize
   - [ ] Input should flash briefly
   - [ ] New seed should be visible

3. **Randomize Button**:
   - [ ] Click anywhere on the button (left, right, center, on icon)
   - [ ] Should work from any click position
   - [ ] Input field should update and flash

4. **Advanced Options**:
   - [ ] Click "Advanced Options"
   - [ ] Section should expand (not open browser)
   - [ ] Click again to collapse

5. **Map Size (40×15)**:
   - [ ] Set width to 40, height to 15
   - [ ] Generate map
   - [ ] Verify map is wide enough with padding on all sides

## Troubleshooting

### Sidebar Button Not Visible

**Check Console**:
If you see "Hex Battlegrounds | Added sidebar button successfully" but button isn't visible, check:

1. **Is CSS loaded?**
   ```javascript
   // In console:
   document.querySelector('.hex-battlegrounds-sidebar-button')
   // Should return the button element
   ```

2. **Is button in DOM but hidden?**
   ```javascript
   // In console:
   const btn = document.getElementById('hex-battlegrounds-sidebar-btn');
   console.log(btn);
   console.log(getComputedStyle(btn).display);
   // Should show 'flex'
   ```

3. **Check z-index/positioning**:
   - Use browser inspector (F12)
   - Click element picker
   - Try to click on the button location
   - Check if something is overlaying it

### Button Doesn't Open Dialog

**Check Console Errors**:
Look for red error messages when clicking. Common issues:

1. **GenerationDialog class not loaded**: Verify all files are present
2. **Module not initialized**: Wait a few seconds after Foundry loads
3. **JavaScript error**: Check for typos or missing files

### renderSidebarTab Hook Didn't Fire

**Possible causes**:
1. Module not enabled in settings
2. Foundry hasn't fully loaded yet
3. Hook name changed in newer Foundry version

**Alternative test**:
```javascript
// Try manually in console:
game.hexBattlegrounds.openGenerator()
// Should open the dialog regardless of button
```

## What's Working

Based on the implementation:

✅ **Scene Control Button**: Integrated into Tiles control group
✅ **Sidebar Button**: Always-visible button using `renderSidebarTab` hook
✅ **Duplicate Prevention**: Checks if button exists before adding
✅ **Proper CSS**: Styled to match Foundry's UI
✅ **Click Handlers**: Full event prevention and dialog opening
✅ **Logging**: Comprehensive console logs for debugging
✅ **Documentation**: Complete guide in `docs/UI_BUTTON_INTEGRATION.md`

## Implementation Details

### Files Modified:
1. `scripts/main.js` - Added `addSidebarButton()` function (lines 128-169)
2. `scripts/main.js` - Fixed scene controls for Foundry v13 (lines 78-119)
3. `styles/hex-battlegrounds.css` - Added sidebar button styling (lines 25-58)
4. `docs/UI_BUTTON_INTEGRATION.md` - **NEW** comprehensive documentation

### Key Code Sections:

**Sidebar Button Function** ([main.js:128-169](scripts/main.js#L128-L169)):
- Uses `Hooks.once('renderSidebarTab', ...)`
- Targets `#sidebar-tabs` element
- Prevents duplicates
- Appends button with click handler

**Scene Control Button** ([main.js:78-119](scripts/main.js#L78-L119)):
- Uses `Hooks.on('getSceneControlButtons', ...)`
- Adds to tiles control group
- Compatible with Foundry v13 object structure

### Foundry v13 Compatibility:
- Controls are now **objects**, not arrays
- Tools are now **objects**, not arrays
- Use `Object.values(controls).find(...)` instead of `controls.find(...)`
- Add tools as properties: `tools['name'] = {...}` not `tools.push({...})`

## Next Steps

1. **Test the sidebar button** - This is the primary way users will access the generator
2. **Test the scene control button** - Alternative access when working with scenes
3. **Verify all dialog fixes** - Seed input, scene name, map dimensions, etc.
4. **Report any issues** - If button doesn't appear or doesn't work

## Success Criteria

The implementation is successful if:

- ✅ Sidebar button appears on Foundry load
- ✅ Button is clickable and opens the Generation Dialog
- ✅ Scene control button appears when in Tiles mode with active scene
- ✅ Both buttons open the same dialog
- ✅ All previous dialog fixes still work
- ✅ No console errors (except known Levels module spam)

## Documentation

For detailed technical information, see:
- **UI Integration Guide**: [docs/UI_BUTTON_INTEGRATION.md](docs/UI_BUTTON_INTEGRATION.md)
- **Testing Checklist**: [TESTING_CHECKLIST.md](TESTING_CHECKLIST.md)
- **Quick Start Guide**: [QUICKSTART.md](QUICKSTART.md)
- **First Use Guide**: [FIRST_USE_GUIDE.md](FIRST_USE_GUIDE.md)

---

**Status**: ✅ Ready for Testing
**Last Updated**: 2025-01-11
**Module Version**: 1.0.0
**Foundry Version**: v13

**Ready to test!** Restart Foundry and look for the green map button in your sidebar. 🗺️
