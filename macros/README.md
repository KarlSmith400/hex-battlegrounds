# Hex Battlegrounds Macros

This folder contains ready-to-use macros for the Hex Battlegrounds module.

## Available Macros

### open-generator.js
Opens the Terrain Generation Dialog.

**How to Install:**
1. Open Foundry VTT
2. Go to the Macro Directory (right sidebar)
3. Click "Create Macro"
4. Set the following:
   - **Name**: "Open Hex Generator" (or any name you like)
   - **Type**: Script
   - **Image**: Choose an icon (optional)
5. Copy the contents of `open-generator.js` and paste into the macro
6. Click "Save Changes"
7. (Optional) Drag the macro to your hotbar for quick access

**Usage:**
- Click the macro to open the generation dialog
- Or run in console: `game.hexBattlegrounds.openGenerator()`

## Alternative Access Methods

### Console Command
```javascript
game.hexBattlegrounds.openGenerator();
```

### Direct Class Access
```javascript
new (game.modules.get('hex-battlegrounds').dialog)().render(true);
```

### API Generation (No UI)
```javascript
const api = game.modules.get('hex-battlegrounds').api;
await api.generate({
  name: "My Battle Map",
  width: 20,
  height: 15,
  hexSize: 100,
  terrain: {
    grass: 0.4,
    forest: 0.3,
    hills: 0.2,
    water: 0.1
  },
  elevation: {
    enabled: true,
    min: -10,
    max: 20,
    quantize: 5
  }
});
```
