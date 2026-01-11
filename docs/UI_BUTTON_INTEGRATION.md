# UI Button Integration - Foundry VTT v13

## Overview

This document explains how the Hex Battlegrounds module integrates UI buttons into Foundry VTT v13, following official best practices.

## Methods Used

### 1. Scene Control Button (Toolbar Button)

**Location**: Left sidebar control panel (only visible when a scene is active)

**Hook**: `getSceneControlButtons`

**File**: `scripts/main.js` (lines 74-115)

**Purpose**: Adds a button to the Tiles control group that appears when working with scenes.

**Implementation**:
```javascript
Hooks.on('getSceneControlButtons', (controls) => {
  // In Foundry v13, controls is an object with control groups as properties
  let tilesControl = Object.values(controls).find(c => c.name === 'tiles');

  if (tilesControl && tilesControl.tools) {
    // tools is a plain object, add our button as a property
    tilesControl.tools['hex-battlegrounds'] = {
      name: 'hex-battlegrounds',
      title: 'Hex Battlegrounds Generator',
      icon: 'fas fa-map',  // FontAwesome icon
      button: true,        // Makes it a button (not a tool mode)
      onClick: () => {
        new GenerationDialog().render(true);
      }
    };
  }
});
```

**Key Points**:
- In Foundry v13, `controls` is an **object** (not an array like in v12)
- `tools` is also an **object** where you add properties (not an array to push to)
- Set `button: true` to make it a clickable button rather than a tool mode
- This button only appears when a scene is active and you're in the Tiles control group

---

### 2. Sidebar Button (Always Visible)

**Location**: Left sidebar tabs (always visible, even without an active scene)

**Hook**: `renderSidebarTab`

**File**: `scripts/main.js` (lines 128-169)

**Purpose**: Adds a persistent button to the sidebar that's always accessible.

**Implementation**:
```javascript
function addSidebarButton() {
  // renderSidebarTab fires when any sidebar tab renders (Chat, Actors, etc.)
  Hooks.once('renderSidebarTab', async () => {
    // Find the sidebar tabs container
    const sidebarTabs = document.querySelector('#sidebar-tabs');

    if (!sidebarTabs) return;

    // Check if button already exists (prevent duplicates)
    if (document.getElementById('hex-battlegrounds-sidebar-btn')) return;

    // Create button element
    const button = document.createElement('button');
    button.id = 'hex-battlegrounds-sidebar-btn';
    button.className = 'hex-battlegrounds-sidebar-button';
    button.title = 'Open Hex Battlegrounds Generator';
    button.setAttribute('data-tooltip', 'Hex Battlegrounds');
    button.innerHTML = '<i class="fas fa-map"></i>';

    // Add click handler
    button.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      new GenerationDialog().render(true);
    });

    // Append to sidebar tabs
    sidebarTabs.appendChild(button);
  });
}
```

**Key Points**:
- Use `renderSidebarTab` hook (fires reliably when sidebar renders)
- Use `Hooks.once()` to only add the button one time
- Check for existing button to prevent duplicates
- Target `#sidebar-tabs` DOM element
- Use `appendChild()` to add to the vertical button strip

**CSS Styling** (`styles/hex-battlegrounds.css`):
```css
.hex-battlegrounds-sidebar-button {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  padding: 0;
  margin: 2px;
  background-color: var(--hex-primary);
  color: white;
  border: 1px solid rgba(0, 0, 0, 0.3);
  border-radius: 4px;
  cursor: pointer;
  font-size: 18px;
  transition: all 0.2s ease;
}
```

---

### 3. Global API Access

**Location**: `game.hexBattlegrounds`

**File**: `scripts/main.js` (lines 64-69)

**Purpose**: Provides global access for macros and other modules.

**Implementation**:
```javascript
game.hexBattlegrounds = {
  openGenerator: () => {
    new GenerationDialog().render(true);
  }
};
```

**Usage**:
- Console: `game.hexBattlegrounds.openGenerator()`
- Macro: Same as above
- Other modules: `game.modules.get('hex-battlegrounds').api.generate(...)`

---

## Application Dialog Class

**File**: `scripts/ui/generation-dialog.js`

**Base Class**: `Application` (Foundry's official UI framework)

**Purpose**: Creates the modal dialog for terrain generation.

**Key Methods**:

### `defaultOptions()`
Configures the dialog's appearance and behavior:
```javascript
static get defaultOptions() {
  return foundry.utils.mergeObject(super.defaultOptions, {
    id: 'hex-battlegrounds-generator',
    title: 'Hex Battlegrounds Generator',
    template: 'modules/hex-battlegrounds/templates/generation-dialog.hbs',
    classes: ['hex-battlegrounds', 'generation-dialog'],
    width: 520,
    height: 'auto',
    resizable: false,
    closeOnSubmit: false
  });
}
```

### `getData()`
Prepares data for the Handlebars template:
```javascript
getData() {
  return {
    config: this.config,
    terrainPercents: { /* ... */ },
    tileModes: { /* ... */ }
  };
}
```

### `activateListeners(html)`
Registers event handlers for UI interactions:
```javascript
activateListeners(html) {
  super.activateListeners(html);
  html.find('#generate-btn').on('click', this._onGenerate.bind(this));
  // ...
}
```

---

## Hooks Used

### Initialization Hooks
- `init` - Module initialization, register settings
- `ready` - Module ready, add sidebar button, expose API

### UI Hooks
- `renderSidebarTab` - Add sidebar button (always visible)
- `getSceneControlButtons` - Add scene control button (scene-dependent)

---

## Why This Approach?

1. **Two Access Methods**: Sidebar button (always visible) + Scene control button (contextual)
2. **Official Foundry Patterns**: Uses documented hooks and Application class
3. **Prevents Duplicates**: Checks for existing buttons before adding
4. **Global API**: Allows macro and module integration
5. **Follows v13 Changes**: Handles object-based controls structure

---

## Foundry v13 Breaking Changes

### Controls Structure
- **v12**: `controls` was an **array**
- **v13**: `controls` is an **object** with named properties

### Finding Controls
```javascript
// v12 (array)
const tilesControl = controls.find(c => c.name === 'tiles');

// v13 (object)
const tilesControl = Object.values(controls).find(c => c.name === 'tiles');
// OR
const tilesControl = controls.tiles;
```

### Adding Tools
```javascript
// v12 (array)
tilesControl.tools.push({ /* ... */ });

// v13 (object)
tilesControl.tools['my-tool'] = { /* ... */ };
```

---

## Testing Your Buttons

1. **Sidebar Button**: Should appear immediately after Foundry loads, even without a scene
2. **Scene Control Button**: Open a scene → Click Tiles (left sidebar) → Look for map icon
3. **Both Should Work**: Click either button to open the generation dialog
4. **Console API**: `game.hexBattlegrounds.openGenerator()` should also work

---

## Troubleshooting

### Button Not Appearing

**Check Console Logs**:
- Look for "Hex Battlegrounds | renderSidebarTab hook fired"
- Look for "Hex Battlegrounds | Added sidebar button successfully"
- Look for "Hex Battlegrounds | Added scene control button successfully"

**Verify Hook Firing**:
```javascript
// Temporary debug code
Hooks.on('renderSidebarTab', () => {
  console.log('renderSidebarTab fired!');
});
```

**Check DOM**:
```javascript
// In browser console
document.querySelector('#sidebar-tabs')
document.querySelector('#hex-battlegrounds-sidebar-btn')
```

### Button Not Clickable

**Check z-index** in CSS:
```css
.hex-battlegrounds-sidebar-button {
  position: relative;
  z-index: 100;
  pointer-events: auto;
}
```

**Check Event Handler**:
```javascript
button.addEventListener('click', (e) => {
  e.preventDefault();
  e.stopPropagation();
  console.log('Button clicked!'); // Should see this
  new GenerationDialog().render(true);
});
```

---

## Future Considerations

### Phase 2+
- Consider adding button to header area for even quicker access
- Add keyboard shortcuts (e.g., Ctrl+Shift+H)
- Add context menu integration

### Alternative Patterns
- **FormApplication**: If you need form-specific features (validation, auto-submit)
- **DocumentSheet**: If you need to edit Documents (Actors, Items, etc.)
- **HeaderButton**: Foundry's new v13 header button system (if documented)

---

## References

- Foundry VTT v13 API Documentation
- `Application` class documentation
- `Hooks` documentation (getSceneControlButtons, renderSidebarTab)
- Module development best practices

---

**Last Updated**: 2025-01-11
**Module Version**: 1.0.0
**Foundry Version**: v13
