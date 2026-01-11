# Hex Battlegrounds - Installation Guide

## For Local Development

### Step 1: Copy Module to Foundry Directory

The module folder **must** be named `hex-battlegrounds` (lowercase, with hyphen) to match the module ID in `module.json`.

**Windows:**
```
C:\Users\[YourUsername]\AppData\Local\FoundryVTT\Data\modules\hex-battlegrounds\
```

**Linux:**
```
~/.local/share/FoundryVTT/Data/modules/hex-battlegrounds/
```

**Mac:**
```
~/Library/Application Support/FoundryVTT/Data/modules/hex-battlegrounds/
```

### Step 2: Verify Directory Structure

After copying, your directory should look like this:

```
modules/
└── hex-battlegrounds/           ← Folder name MUST match module ID
    ├── module.json              ← Required
    ├── scripts/
    │   ├── main.js
    │   ├── api.js
    │   ├── generators/
    │   ├── terrain/
    │   ├── foundry/
    │   ├── ui/
    │   └── utils/
    ├── styles/
    │   └── hex-battlegrounds.css
    ├── lang/
    │   └── en.json
    ├── assets/
    ├── templates/
    ├── README.md
    ├── LICENSE
    └── CHANGELOG.md
```

### Step 3: Restart Foundry VTT

1. Completely close Foundry VTT (not just the browser)
2. Restart Foundry VTT
3. Launch your world

### Step 4: Enable the Module

1. Go to **Game Settings** → **Manage Modules**
2. Search for "Hex Battlegrounds"
3. Check the box to enable it
4. Click **Save Module Settings**
5. Return to your world

## Troubleshooting

### Module Not Appearing in List

**Issue:** Module doesn't show up in Manage Modules

**Solutions:**
1. ✅ **Check folder name** - Must be `hex-battlegrounds` (not `Hex_BattleGrounds`)
2. ✅ **Verify module.json exists** - Must be in root of module folder
3. ✅ **Check Foundry version** - Requires Foundry VTT v13 or higher
4. ✅ **Check for JSON errors** - Open module.json and verify it's valid JSON

### Console Errors After Enabling

**Issue:** Module enabled but shows errors in console (F12)

**Common causes:**
1. **Missing files** - Verify all script files exist
2. **Path issues** - Ensure all paths use forward slashes `/`
3. **Import errors** - Check that all imports in `main.js` and `api.js` are correct

### "API is not defined"

**Issue:** `game.modules.get('hex-battlegrounds').api` returns undefined

**Solution:**
- Module initialization might have failed
- Check browser console (F12) for errors
- Verify the module is actually enabled
- Try: `game.modules.get('hex-battlegrounds')` first to see if module exists

## Verifying Installation

Once the module is enabled, open the browser console (F12) and run:

```javascript
// Check if module is loaded
console.log(game.modules.get('hex-battlegrounds'));

// Check if API is available
console.log(game.modules.get('hex-battlegrounds')?.api);

// Test API methods exist
const api = game.modules.get('hex-battlegrounds')?.api;
console.log('generate:', typeof api?.generate);
console.log('generateMapData:', typeof api?.generateMapData);
```

You should see:
- Module object with `id: "hex-battlegrounds"`
- API object with methods
- All function types should show as "function"

## Quick Test

After successful installation, test with:

```javascript
const api = game.modules.get('hex-battlegrounds').api;

// Small test generation
await api.generate({
  name: "Installation Test",
  width: 10,
  height: 10,
  terrain: {
    grass: 0.6,
    forest: 0.2,
    hills: 0.1,
    water: 0.1
  },
  seed: 1
});
```

If this creates a new scene with colored tiles, the installation is successful! ✅

## Development Mode

### Using Symlinks (Recommended for Development)

Instead of copying files, create a symbolic link:

**Windows (Run as Administrator):**
```cmd
mklink /D "C:\Users\[YourUsername]\AppData\Local\FoundryVTT\Data\modules\hex-battlegrounds" "E:\Onedrive\tabletop\Mechwarrior\Destiny\Hex_BattleGrounds"
```

**Linux/Mac:**
```bash
ln -s "/path/to/Hex_BattleGrounds" "~/.local/share/FoundryVTT/Data/modules/hex-battlegrounds"
```

This way, changes to your source files are immediately reflected in Foundry.

### Hot Reload

After making code changes:
1. **Option 1:** Reload the page (F5)
2. **Option 2:** Disable and re-enable the module
3. **Option 3:** Use the `/reload` command in Foundry

## Checking Foundry Version

To check your Foundry VTT version:

1. Open Foundry (before launching a world)
2. Look at the bottom right corner
3. Or in-world, run: `console.log(game.version)`

**Hex Battlegrounds requires Foundry VTT v13 or higher.**

If you're on an older version, either:
- Update Foundry VTT
- Or modify `module.json` compatibility:
  ```json
  "compatibility": {
    "minimum": "11",
    "verified": "13"
  }
  ```

## Common Installation Mistakes

❌ **Wrong folder name:** `Hex_BattleGrounds` instead of `hex-battlegrounds`
❌ **Nested folders:** `modules/hex-battlegrounds/hex-battlegrounds/module.json`
❌ **Missing files:** Scripts folder not copied
❌ **Old Foundry version:** Running v11 or v12
❌ **JSON syntax error:** Edited module.json and broke JSON format

## Getting Help

If you're still having issues:

1. **Check browser console (F12)** - Look for error messages
2. **Verify file structure** - Compare with list above
3. **Check Foundry logs** - Look in `logs/foundry.log`
4. **Test JSON validity** - Use [jsonlint.com](https://jsonlint.com) on module.json

## Manual File Check

Run this in your terminal/command prompt:

**Windows:**
```cmd
cd C:\Users\karls\AppData\Local\FoundryVTT\Data\modules\hex-battlegrounds
dir
type module.json
```

**Linux/Mac:**
```bash
cd ~/.local/share/FoundryVTT/Data/modules/hex-battlegrounds
ls -la
cat module.json
```

You should see all the files and a valid JSON output.

---

**Once installed, see [QUICKSTART.md](QUICKSTART.md) for usage instructions!**
