/**
 * Hex Battlegrounds
 * Procedural Hex Terrain Generator for Foundry VTT
 *
 * @module hex-battlegrounds
 * @version 1.0.0
 * @author Your Name
 * @license MIT
 */

import { HexBattlegroundsAPI } from './api.js';
import { GenerationDialog } from './ui/generation-dialog.js';
import { cleanupOrphanedTiles } from './utils/cleanup-orphaned-tiles.js';

/* -------------------------------------------- */
/*  Module Constants                             */
/* -------------------------------------------- */

const MODULE_ID = 'hex-battlegrounds';
const MODULE_TITLE = 'Hex Battlegrounds';

/* -------------------------------------------- */
/*  Module Initialization                        */
/* -------------------------------------------- */

/**
 * Initialize the Hex Battlegrounds module
 */
Hooks.once('init', async function() {
  console.log(`${MODULE_TITLE} | Initializing module`);

  // Register module settings
  registerSettings();

  // Register API
  game.modules.get(MODULE_ID).api = HexBattlegroundsAPI;

  // Make dialog available globally
  game.modules.get(MODULE_ID).dialog = GenerationDialog;

  // Expose cleanup utility
  game.modules.get(MODULE_ID).cleanupOrphanedTiles = cleanupOrphanedTiles;

  console.log(`${MODULE_TITLE} | Initialization complete`);
});

/**
 * Set up module after Foundry is ready
 */
Hooks.once('ready', async function() {
  console.log(`${MODULE_TITLE} | Module ready`);

  // Check for Levels module
  const hasLevels = game.modules.get('levels')?.active;
  if (hasLevels) {
    console.log(`${MODULE_TITLE} | Levels module detected - multi-elevation support enabled`);
  }

  // Check for Wall Height module
  const hasWallHeight = game.modules.get('wall-height')?.active;
  if (hasWallHeight) {
    console.log(`${MODULE_TITLE} | Wall Height module detected - elevation-aware walls enabled`);
  }

  // Notify user module is ready
  ui.notifications.info(`${MODULE_TITLE} loaded successfully`);

  // Create helper functions
  game.hexBattlegrounds = {
    openGenerator: () => {
      new GenerationDialog().render(true);
    },
    cleanupOrphanedTiles: cleanupOrphanedTiles
  };

  // Add button to sidebar (always visible)
  addSidebarButton();
});

/* -------------------------------------------- */
/*  Scene Cleanup Hooks                          */
/* -------------------------------------------- */

/**
 * Clean up generated tiles when a scene is deleted
 */
Hooks.on('preDeleteScene', async (scene, options, userId) => {
  // Check if this is a generated scene
  const isGenerated = scene.getFlag('hex-battlegrounds', 'generated');

  if (isGenerated) {
    console.log(`${MODULE_TITLE} | Cleaning up generated scene: ${scene.name}`);

    // Count tiles for logging
    const generatedTiles = scene.tiles.filter(tile =>
      tile.getFlag('hex-battlegrounds', 'generated') === true
    );

    console.log(`${MODULE_TITLE} | Scene had ${generatedTiles.length} generated tiles`);
    console.log(`${MODULE_TITLE} | Tiles will be automatically deleted with scene`);
  }
});

/**
 * Notify user when cleanup is complete
 */
Hooks.on('deleteScene', (scene, options, userId) => {
  const isGenerated = scene.getFlag('hex-battlegrounds', 'generated');

  if (isGenerated && game.user.id === userId) {
    ui.notifications.info(`${MODULE_TITLE} | Cleaned up generated scene: ${scene.name}`);
  }
});

/**
 * Add scene controls for terrain generation
 */
Hooks.on('getSceneControlButtons', (controls) => {
  console.log('Hex Battlegrounds | getSceneControlButtons hook fired');
  console.log('Hex Battlegrounds | Controls type:', typeof controls);
  console.log('Hex Battlegrounds | Controls is array:', Array.isArray(controls));

  // Handle both array and object structures (Foundry v13 variations)
  const isArray = Array.isArray(controls);
  const isObject = !isArray && typeof controls === 'object';

  if (!isArray && !isObject) {
    console.error('Hex Battlegrounds | Controls is neither array nor object!');
    return;
  }

  // Define the control structure
  const hexControl = {
    name: 'hex-battlegrounds',
    title: 'Hex Battlegrounds',
    icon: 'fas fa-map',
    visible: true,
    tools: isArray ? [
      {
        name: 'generate',
        title: 'Generate Hex Terrain',
        icon: 'fas fa-map',
        button: true,
        onClick: () => {
          console.log('Hex Battlegrounds | Top-level button clicked!');
          new GenerationDialog().render(true);
        }
      }
    ] : {
      'generate': {
        name: 'generate',
        title: 'Generate Hex Terrain',
        icon: 'fas fa-map',
        button: true,
        onClick: () => {
          console.log('Hex Battlegrounds | Top-level button clicked!');
          new GenerationDialog().render(true);
        }
      }
    },
    activeTool: 'generate'
  };

  // Add top-level control
  if (isArray) {
    controls.push(hexControl);
    console.log('Hex Battlegrounds | Added top-level control (array method)');
  } else {
    controls['hex-battlegrounds'] = hexControl;
    console.log('Hex Battlegrounds | Added top-level control (object method)');
  }

  // Also add to Token controls as backup
  let tokenControl;
  if (isArray) {
    tokenControl = controls.find(c => c.name === 'token');
  } else {
    tokenControl = Object.values(controls).find(c => c.name === 'token');
  }

  if (tokenControl && tokenControl.tools) {
    const toolsIsArray = Array.isArray(tokenControl.tools);
    const toolsIsObject = !toolsIsArray && typeof tokenControl.tools === 'object';

    if (toolsIsArray) {
      tokenControl.tools.push({
        name: 'hex-battlegrounds',
        title: 'Generate Hex Terrain',
        icon: 'fas fa-map',
        button: true,
        onClick: () => {
          console.log('Hex Battlegrounds | Token control button clicked!');
          new GenerationDialog().render(true);
        }
      });
      console.log('Hex Battlegrounds | Added button to Token controls (array)');
    } else if (toolsIsObject) {
      tokenControl.tools['hex-battlegrounds'] = {
        name: 'hex-battlegrounds',
        title: 'Generate Hex Terrain',
        icon: 'fas fa-map',
        button: true,
        onClick: () => {
          console.log('Hex Battlegrounds | Token control button clicked!');
          new GenerationDialog().render(true);
        }
      };
      console.log('Hex Battlegrounds | Added button to Token controls (object)');
    }
  } else {
    console.warn('Hex Battlegrounds | Token control not found');
  }
});

/* -------------------------------------------- */
/*  UI Helper Functions                          */
/* -------------------------------------------- */

/**
 * Add a button to the UI sidebar for easy access (always visible)
 */
function addSidebarButton() {
  // Try multiple approaches to add the button

  // Approach 1: Try immediately after a short delay (most reliable for Foundry v13)
  setTimeout(() => {
    console.log('Hex Battlegrounds | Attempting to add sidebar button (timeout method)');
    tryAddButton();
  }, 500);

  // Approach 2: Also hook into renderSidebarTab as backup
  Hooks.once('renderSidebarTab', () => {
    console.log('Hex Battlegrounds | renderSidebarTab hook fired');
    setTimeout(() => tryAddButton(), 100);
  });

  // Approach 3: Also try on renderSidebar
  Hooks.once('renderSidebar', () => {
    console.log('Hex Battlegrounds | renderSidebar hook fired');
    setTimeout(() => tryAddButton(), 100);
  });
}

/**
 * Actually add the button to the DOM
 */
function tryAddButton() {
  // Check if button already exists
  if (document.getElementById('hex-battlegrounds-sidebar-btn')) {
    console.log('Hex Battlegrounds | Button already exists, skipping');
    return;
  }

  // Find the correct container - try scene navigation first (where other module buttons appear)
  let sidebarContainer = document.querySelector('#scene-navigation');

  if (!sidebarContainer) {
    // Try the sidebar element itself
    sidebarContainer = document.querySelector('#sidebar');
  }

  if (!sidebarContainer) {
    // Last resort: sidebar tabs
    sidebarContainer = document.querySelector('#sidebar-tabs');
  }

  if (!sidebarContainer) {
    console.warn('Hex Battlegrounds | Could not find sidebar container');
    console.warn('Hex Battlegrounds | Available containers:', {
      '#scene-navigation': document.querySelector('#scene-navigation'),
      '#sidebar': document.querySelector('#sidebar'),
      '#sidebar-tabs': document.querySelector('#sidebar-tabs')
    });
    return;
  }

  console.log('Hex Battlegrounds | Found sidebar container:', sidebarContainer);
  console.log('Hex Battlegrounds | Container ID:', sidebarContainer.id);

  // Create button element
  const button = document.createElement('button');
  button.id = 'hex-battlegrounds-sidebar-btn';
  button.className = 'hex-battlegrounds-sidebar-button';
  button.title = 'Open Hex Battlegrounds Generator';
  button.setAttribute('data-tooltip', 'Hex Battlegrounds');
  button.innerHTML = '<i class="fas fa-map"></i>';

  // Add click handler with error handling
  button.addEventListener('click', (e) => {
    console.log('Hex Battlegrounds | Sidebar button clicked - handler fired');
    e.preventDefault();
    e.stopPropagation();

    try {
      console.log('Hex Battlegrounds | Attempting to open GenerationDialog');
      console.log('Hex Battlegrounds | GenerationDialog class:', GenerationDialog);
      const dialog = new GenerationDialog();
      console.log('Hex Battlegrounds | Dialog instantiated:', dialog);
      dialog.render(true);
      console.log('Hex Battlegrounds | Dialog render called');
    } catch (error) {
      console.error('Hex Battlegrounds | Error opening dialog:', error);
      ui.notifications.error('Failed to open Hex Battlegrounds Generator. Check console for details.');
    }
  });

  // Append to sidebar container
  sidebarContainer.appendChild(button);
  console.log('Hex Battlegrounds | Added sidebar button successfully');
  console.log('Hex Battlegrounds | Button element:', button);
  console.log('Hex Battlegrounds | Button parent:', sidebarContainer);
  console.log('Hex Battlegrounds | Button computed style:', window.getComputedStyle(button).display);
}

/* -------------------------------------------- */
/*  Module Settings                              */
/* -------------------------------------------- */

/**
 * Register module settings
 */
function registerSettings() {
  // Default map size
  game.settings.register(MODULE_ID, 'defaultMapWidth', {
    name: 'Default Map Width',
    hint: 'Default width in hexes for new terrain generation',
    scope: 'world',
    config: true,
    type: Number,
    default: 30,
    range: {
      min: 10,
      max: 60,
      step: 1
    }
  });

  game.settings.register(MODULE_ID, 'defaultMapHeight', {
    name: 'Default Map Height',
    hint: 'Default height in hexes for new terrain generation',
    scope: 'world',
    config: true,
    type: Number,
    default: 20,
    range: {
      min: 10,
      max: 40,
      step: 1
    }
  });

  // Default hex size
  game.settings.register(MODULE_ID, 'defaultHexSize', {
    name: 'Default Hex Size',
    hint: 'Default hex size in pixels',
    scope: 'world',
    config: true,
    type: Number,
    default: 100,
    range: {
      min: 50,
      max: 200,
      step: 10
    }
  });

  // Default hex distance
  game.settings.register(MODULE_ID, 'defaultHexDistance', {
    name: 'Default Hex Distance',
    hint: 'Real-world distance per hex in meters',
    scope: 'world',
    config: true,
    type: Number,
    default: 30,
    range: {
      min: 10,
      max: 100,
      step: 5
    }
  });

  // Terrain percentages
  game.settings.register(MODULE_ID, 'defaultTerrainGrass', {
    name: 'Default Grass Percentage',
    hint: 'Percentage of grass terrain (0-1)',
    scope: 'world',
    config: true,
    type: Number,
    default: 0.50,
    range: {
      min: 0,
      max: 1,
      step: 0.05
    }
  });

  game.settings.register(MODULE_ID, 'defaultTerrainForest', {
    name: 'Default Forest Percentage',
    hint: 'Percentage of forest terrain (0-1)',
    scope: 'world',
    config: true,
    type: Number,
    default: 0.20,
    range: {
      min: 0,
      max: 1,
      step: 0.05
    }
  });

  game.settings.register(MODULE_ID, 'defaultTerrainHills', {
    name: 'Default Hills Percentage',
    hint: 'Percentage of hills terrain (0-1)',
    scope: 'world',
    config: true,
    type: Number,
    default: 0.15,
    range: {
      min: 0,
      max: 1,
      step: 0.05
    }
  });

  game.settings.register(MODULE_ID, 'defaultTerrainWater', {
    name: 'Default Water Percentage',
    hint: 'Percentage of water terrain (0-1)',
    scope: 'world',
    config: true,
    type: Number,
    default: 0.10,
    range: {
      min: 0,
      max: 1,
      step: 0.05
    }
  });

  // Levels integration
  game.settings.register(MODULE_ID, 'useLevelsModule', {
    name: 'Use Levels Module',
    hint: 'Enable Levels module integration for multi-elevation support',
    scope: 'world',
    config: true,
    type: Boolean,
    default: true
  });

  // Enable elevation
  game.settings.register(MODULE_ID, 'enableElevation', {
    name: 'Enable Elevation',
    hint: 'Generate elevation data for terrain',
    scope: 'world',
    config: true,
    type: Boolean,
    default: true
  });

  // Debug mode
  game.settings.register(MODULE_ID, 'debugMode', {
    name: 'Debug Mode',
    hint: 'Enable debug logging for troubleshooting',
    scope: 'world',
    config: true,
    type: Boolean,
    default: false
  });
}

/* -------------------------------------------- */
/*  Exports                                      */
/* -------------------------------------------- */

export { MODULE_ID, MODULE_TITLE };
