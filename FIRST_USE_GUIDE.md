# First Use Guide - Getting Started in 5 Minutes

## Step 1: Restart Foundry VTT
Close and reopen Foundry to load the new UI files.

## Step 2: Create the Macro (One-Time Setup)

1. **Open Macro Directory**
   - Look for the macro icon in the right sidebar
   - Click to open the Macro Directory

2. **Create New Macro**
   - Click "Create Macro" button
   - Fill in the details:
     - **Name**: `Open Hex Generator` (or any name you like)
     - **Type**: `Script`
     - **Image**: (optional) Choose an icon you like

3. **Copy the Macro Code**
   - Open the file: `hex-battlegrounds/macros/open-generator.js`
   - Copy ALL the code from that file
   - Paste it into the macro's "Command" field

4. **Save the Macro**
   - Click "Save Changes"
   - The macro should now appear in your Macro Directory

5. **Add to Hotbar (Optional)**
   - Drag the macro from the directory to your hotbar at the bottom of the screen
   - Now you can click it anytime!

## Step 3: Open the Dialog

Click your new macro (or run in console: `game.hexBattlegrounds.openGenerator()`)

You should see a dialog titled **"Hex Battlegrounds Generator"**

## Step 4: Generate Your First Map

### Quick Start (Use Defaults)
1. The dialog opens with sensible defaults already filled in:
   - Scene Name: "Hex Terrain - [timestamp]"
   - Map Size: 20×15 hexes
   - Hex Size: 100 pixels
   - Terrain: 50% grass, 20% forest, 20% hills, 10% water
   - Elevation: Enabled (-10 to +20, quantize 5)
   - Random seed

2. Click **"Generate"** at the bottom

3. Wait ~1-2 seconds

4. **Success!** A new scene opens with your generated terrain!

### What You Should See

Your generated map will have:
- **Green tiles** = Grass (flat, open terrain)
- **Dark green tiles** = Forest (light woods)
- **Brown tiles** = Hills (elevated terrain)
- **Blue tiles** = Water (shallow water)

Tiles with elevation ≥5 or ≤-5 will show white numbers indicating their height.

## Step 5: Experiment with Settings

### Try Different Terrain Mixes

**Forest Heavy Map:**
- Grass: 20%
- Forest: 60%
- Hills: 10%
- Water: 10%
- Click "Generate"

**Island Chain:**
- Grass: 30%
- Forest: 10%
- Hills: 10%
- Water: 50%
- Click "Generate"

**Mountainous Terrain:**
- Grass: 30%
- Forest: 10%
- Hills: 50%
- Water: 10%
- Click "Generate"

### Adjust Map Size

Use the sliders to change:
- **Width**: 10-60 hexes
- **Height**: 10-40 hexes
- **Hex Size**: 50-200 pixels

**Small skirmish (15×10)**: Quick generation, tight combat
**Standard battle (20×15)**: Balanced, good performance
**Large engagement (30×20)**: Epic scale, more detail

### Play with Elevation

**Flat Map:**
- Uncheck "Enable Elevation"
- All tiles at same height

**Extreme Mountains:**
- Check "Enable Elevation"
- Min: -30
- Max: 60
- Quantize: 10
- Dramatic height differences!

### Use Seeds for Reproducible Maps

**Find a map you like:**
1. Generate with random seed
2. Like the result? Note the seed number
3. Generate again with same seed = identical map!

**Share with friends:**
- "Hey, try seed 42069 with 30×20 and default terrain!"

## Troubleshooting

### "Module not found" Error
**Problem**: Module not enabled
**Fix**: Go to Game Settings → Manage Modules → Enable "Hex Battlegrounds"

### Macro Does Nothing
**Problem**: Module hasn't loaded yet
**Fix**: Wait a few seconds after Foundry opens, then try again

### Dialog Won't Open
**Problem**: JavaScript error
**Fix**:
1. Press F12 to open browser console
2. Look for red error messages
3. Make sure all files are present in the module folder

### Generation Fails
**Problem**: Invalid configuration
**Fix**:
- Make sure terrain percentages are close to 100% (warning will show)
- Scene name can't be empty
- Check browser console (F12) for detailed errors

### Terrain Looks Weird
**Problem**: Unusual seed or settings
**Fix**:
- Click "Randomize" for a new seed
- Try default settings first
- Some seeds just produce weird maps - try another!

### Performance is Slow
**Problem**: Map too large
**Fix**:
- Start with 20×15 maps
- 30×20 is the practical maximum for good performance
- Larger maps (40×30+) take 5-10 seconds

## UI Controls Reference

### Main Controls
- **Scene Name**: Name of the generated scene
- **Tile Mode**: (Disabled - Phase 4 feature)
- **Width/Height/Hex Size**: Map dimensions

### Terrain Sliders
- Drag sliders to adjust terrain percentages
- Numbers update in real-time
- Warning shows if total ≠ 100%
- Click "Normalize" to auto-balance to 100%

### Elevation Section
- Check "Enable Elevation" to use
- Controls collapse/expand when clicked
- Min: Lowest elevation (can be negative)
- Max: Highest elevation (positive)
- Quantize: Snap to multiples (5 = snaps to -10, -5, 0, 5, 10, etc.)

### Seed Section
- Leave empty for random
- Enter number for reproducible maps
- Click dice icon to randomize

### Advanced Options
- Click to expand/collapse
- **Scale**: Size of terrain features (0.05-0.2)
  - Smaller = larger features
  - Larger = more varied, smaller features
- **Octaves**: Detail layers (1-8)
  - More = more detail
- **Persistence**: Detail strength (0-1)
  - Higher = stronger details
- **Lacunarity**: Frequency change (1-4)
  - Higher = more variation
- **Smoothing**: Passes (0-5)
  - More = smoother terrain transitions
- **Hex Distance**: Real-world meters per hex

### Buttons
- **Generate**: Create the map (disabled if invalid settings)
- **Cancel**: Close dialog without generating

## Tips for Great Maps

### Natural-Looking Terrain
- Use 40-60% of one dominant terrain type
- Balance remaining 40-60% across others
- Water at 10-20% creates natural bodies
- Hills at 20-30% adds variety without overwhelming

### Performance vs Detail
- **Fast** (15×10): ~0.5 seconds, good for testing
- **Balanced** (20×15): ~1.5 seconds, best for play
- **Detailed** (30×20): ~3 seconds, epic battles

### Interesting Elevation
- Range of 30-40 levels (e.g., -10 to +20) is ideal
- Quantize 5 or 10 for tactical gameplay
- Quantize 1 for natural-looking slopes

### Finding Good Seeds
- Generate 5-10 maps with random seeds
- Note seeds you like (they're shown in the dialog)
- Seeds 100-1000 tend to produce varied terrain
- Seeds 10000+ sometimes produce interesting patterns

## What's Next?

Once you're comfortable with basic generation:
1. Try all preset combinations (forest heavy, water world, etc.)
2. Experiment with noise parameters in Advanced Options
3. Find your favorite seeds and save them
4. Generate multiple scenes for a campaign

## Need More Help?

- **Full Documentation**: See QUICKSTART.md
- **API Usage**: For advanced/programmatic use
- **Testing**: See TESTING_CHECKLIST.md
- **Troubleshooting**: See INSTALLATION.md

---

**Enjoy creating your hex battlegrounds!** 🗺️⚔️
