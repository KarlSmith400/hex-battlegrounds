/**
 * Generation Dialog UI
 *
 * Provides a user-friendly interface for terrain generation
 */

import { HexBattlegroundsAPI } from '../api.js';

/* -------------------------------------------- */
/*  Generation Dialog Class                     */
/* -------------------------------------------- */

export class GenerationDialog extends Application {
  constructor(options = {}) {
    super(options);

    // Default configuration values
    this.config = {
      name: 'Battle Map',
      width: 20,
      height: 15,
      hexSize: 100,
      hexDistance: 30,
      tileMode: 'programmatic',
      terrain: {
        grass: 0.4,
        forest: 0.2,
        hills: 0.15,
        canyon: 0.05,
        water: 0.2
      },
      elevation: {
        enabled: true,
        min: -10,
        max: 20,
        smoothing: 3,
        quantize: 5
      },
      noise: {
        scale: 0.1,
        octaves: 4,
        persistence: 0.5,
        lacunarity: 2.0
      },
      seed: '',
      // Phase 2: Module Integration
      levels: {
        enabled: false,
        layerHeight: 10
      },
      cliffWalls: {
        enabled: true,
        threshold: 10, // 10m (mech height) - impassable cliff, blocks movement & vision
        wallType: 'terrain'
      }
    };
  }

  /* -------------------------------------------- */
  /*  Application Configuration                   */
  /* -------------------------------------------- */

  static get defaultOptions() {
    return foundry.utils.mergeObject(super.defaultOptions, {
      id: 'hex-battlegrounds-generator',
      title: 'Hex Battlegrounds Generator',
      template: 'modules/hex-battlegrounds/templates/generation-dialog.hbs',
      classes: ['hex-battlegrounds', 'generation-dialog'],
      width: 520,
      height: 'auto',
      resizable: false,
      closeOnSubmit: false,
      submitOnChange: false,
      submitOnClose: false
    });
  }

  /* -------------------------------------------- */
  /*  Data Preparation                            */
  /* -------------------------------------------- */

  getData() {
    const data = super.getData();

    // Prepare terrain percentages for display
    data.config = foundry.utils.duplicate(this.config);

    // Convert terrain decimals to percentages
    data.terrainPercents = {};
    for (const [type, value] of Object.entries(this.config.terrain)) {
      data.terrainPercents[type] = Math.round(value * 100);
    }

    // Tile mode options
    data.tileModes = {
      programmatic: 'Programmatic (Canvas)',
      images: 'Image-Based (Coming Soon)',
      hybrid: 'Hybrid (Coming Soon)'
    };

    // Check if image mode is available
    data.imageModesDisabled = true; // Phase 1: disabled

    // Phase 2: Module availability detection
    data.levelsAvailable = this._checkLevelsAvailable();
    data.wallHeightAvailable = this._checkWallHeightAvailable();

    return data;
  }

  /**
   * Check if Levels module is available
   * @returns {boolean}
   * @private
   */
  _checkLevelsAvailable() {
    const levelsActive = game.modules.get('levels')?.active === true;
    const levelsAPI = typeof CONFIG !== 'undefined' && CONFIG.Levels?.API;
    const wallHeightActive = game.modules.get('wall-height')?.active === true;

    return levelsActive && levelsAPI && wallHeightActive;
  }

  /**
   * Check if Wall Height module is available
   * @returns {boolean}
   * @private
   */
  _checkWallHeightAvailable() {
    return game.modules.get('wall-height')?.active === true &&
           typeof globalThis.WallHeight !== 'undefined' &&
           typeof globalThis.WallHeight.setSourceElevationBounds === 'function';
  }

  /* -------------------------------------------- */
  /*  Event Listeners                             */
  /* -------------------------------------------- */

  activateListeners(html) {
    super.activateListeners(html);

    // Scene name input
    html.find('#scene-name').on('change', this._onSceneNameChange.bind(this));

    // Terrain sliders
    html.find('.terrain-slider').on('input', this._onTerrainSliderChange.bind(this));

    // Map size inputs
    html.find('.map-size-input').on('change', this._onMapSizeChange.bind(this));

    // Elevation toggle
    html.find('#elevation-enabled').on('change', this._onElevationToggle.bind(this));

    // Elevation range inputs
    html.find('.elevation-input').on('change', this._onElevationChange.bind(this));

    // Advanced options toggle
    html.find('#advanced-toggle').on('click', this._onAdvancedToggle.bind(this));

    // Seed input
    html.find('#seed-input').on('change', this._onSeedChange.bind(this));

    // Generate button
    html.find('#generate-btn').on('click', this._onGenerate.bind(this));

    // Cancel button
    html.find('#cancel-btn').on('click', this._onCancel.bind(this));

    // Randomize seed button
    html.find('#randomize-seed').on('click', this._onRandomizeSeed.bind(this));

    // Normalize terrain button
    html.find('#normalize-terrain').on('click', this._onNormalizeTerrain.bind(this));

    // Phase 2: Module integration controls
    html.find('#levels-enabled').on('change', this._onLevelsToggle.bind(this));
    html.find('#layer-height').on('change', this._onLayerHeightChange.bind(this));
    html.find('#walls-enabled').on('change', this._onWallsToggle.bind(this));
    html.find('#wall-threshold').on('change', this._onWallThresholdChange.bind(this));
    html.find('#wall-type').on('change', this._onWallTypeChange.bind(this));
  }

  /* -------------------------------------------- */
  /*  Event Handlers                              */
  /* -------------------------------------------- */

  /**
   * Handle scene name input change
   * @param {Event} event
   * @private
   */
  _onSceneNameChange(event) {
    this.config.name = event.currentTarget.value.trim();
  }

  /**
   * Handle terrain slider changes
   * @param {Event} event
   * @private
   */
  _onTerrainSliderChange(event) {
    const slider = event.currentTarget;
    const terrainType = slider.dataset.terrain;
    const value = parseInt(slider.value) / 100;

    this.config.terrain[terrainType] = value;

    // Update the percentage display
    const percentDisplay = slider.parentElement.querySelector('.terrain-percent');
    if (percentDisplay) {
      percentDisplay.textContent = `${slider.value}%`;
    }

    // Update the warning if terrain doesn't sum to 100%
    this._updateTerrainWarning();
  }

  /**
   * Handle map size input changes
   * @param {Event} event
   * @private
   */
  _onMapSizeChange(event) {
    const input = event.currentTarget;
    const field = input.dataset.field;
    const value = parseInt(input.value);

    if (field === 'width') this.config.width = value;
    else if (field === 'height') this.config.height = value;
    else if (field === 'hexSize') this.config.hexSize = value;

    this._updateEstimates();
  }

  /**
   * Handle elevation toggle
   * @param {Event} event
   * @private
   */
  _onElevationToggle(event) {
    const enabled = event.currentTarget.checked;
    this.config.elevation.enabled = enabled;

    // Show/hide elevation controls
    const controls = this.element.find('.elevation-controls');
    if (enabled) {
      controls.slideDown(200);
    } else {
      controls.slideUp(200);
    }
  }

  /**
   * Handle elevation range changes
   * @param {Event} event
   * @private
   */
  _onElevationChange(event) {
    const input = event.currentTarget;
    const field = input.dataset.field;
    const value = parseInt(input.value);

    if (field === 'min') this.config.elevation.min = value;
    else if (field === 'max') this.config.elevation.max = value;
    else if (field === 'quantize') this.config.elevation.quantize = value;
  }

  /**
   * Handle advanced options toggle
   * @param {Event} event
   * @private
   */
  _onAdvancedToggle(event) {
    event.preventDefault();
    const advancedSection = this.element.find('.advanced-options');
    const toggleIcon = this.element.find('#advanced-toggle i');

    advancedSection.slideToggle(200);
    toggleIcon.toggleClass('fa-chevron-down fa-chevron-up');
  }

  /**
   * Handle seed input change
   * @param {Event} event
   * @private
   */
  _onSeedChange(event) {
    this.config.seed = event.currentTarget.value.trim();
  }

  /**
   * Handle randomize seed button
   * @param {Event} event
   * @private
   */
  _onRandomizeSeed(event) {
    event.preventDefault();
    const randomSeed = Math.floor(Math.random() * 1000000);
    this.config.seed = randomSeed.toString();

    // Update the input field
    const seedInput = this.element.find('#seed-input');
    seedInput.val(this.config.seed);

    // Add visual feedback - flash the input
    seedInput.addClass('seed-updated');
    setTimeout(() => seedInput.removeClass('seed-updated'), 300);
  }

  /**
   * Handle normalize terrain button
   * @param {Event} event
   * @private
   */
  _onNormalizeTerrain(event) {
    event.preventDefault();

    // Calculate current sum
    const sum = Object.values(this.config.terrain).reduce((a, b) => a + b, 0);

    // Normalize to 1.0
    if (sum > 0) {
      for (const type in this.config.terrain) {
        this.config.terrain[type] = this.config.terrain[type] / sum;
      }
    }

    // Update sliders
    this.element.find('.terrain-slider').each((i, slider) => {
      const type = slider.dataset.terrain;
      const percent = Math.round(this.config.terrain[type] * 100);
      slider.value = percent;
      $(slider).siblings('.terrain-percent').text(`${percent}%`);
    });

    this._updateTerrainWarning();
  }

  /* -------------------------------------------- */
  /*  Phase 2: Module Integration Event Handlers  */
  /* -------------------------------------------- */

  /**
   * Handle Levels module toggle
   * @param {Event} event
   * @private
   */
  _onLevelsToggle(event) {
    this.config.levels.enabled = event.currentTarget.checked;

    // Show/hide layer height controls
    this.element.find('#levels-enabled').closest('.module-option')
      .find('.module-controls').toggle(this.config.levels.enabled);
  }

  /**
   * Handle layer height change
   * @param {Event} event
   * @private
   */
  _onLayerHeightChange(event) {
    const input = event.currentTarget;
    const parsed = parseInt(input.value);
    const clamped = Number.isFinite(parsed) ? Math.max(5, Math.min(50, parsed)) : 10;
    this.config.levels.layerHeight = clamped;
    if (String(clamped) !== input.value) input.value = String(clamped);
  }

  /**
   * Handle wall generation toggle
   * @param {Event} event
   * @private
   */
  _onWallsToggle(event) {
    this.config.cliffWalls.enabled = event.currentTarget.checked;

    // Show/hide wall controls
    this.element.find('#walls-enabled').closest('.module-option')
      .find('.module-controls').toggle(this.config.cliffWalls.enabled);
  }

  /**
   * Handle wall threshold change
   * @param {Event} event
   * @private
   */
  _onWallThresholdChange(event) {
    const input = event.currentTarget;
    const parsed = parseInt(input.value);
    const clamped = Number.isFinite(parsed) ? Math.max(5, Math.min(30, parsed)) : 10;
    this.config.cliffWalls.threshold = clamped;
    if (String(clamped) !== input.value) input.value = String(clamped);
  }

  /**
   * Handle wall type change
   * @param {Event} event
   * @private
   */
  _onWallTypeChange(event) {
    this.config.cliffWalls.wallType = event.currentTarget.value;
  }

  /**
   * Handle generate button click
   * @param {Event} event
   * @private
   */
  async _onGenerate(event) {
    event.preventDefault();

    // Validate configuration
    const validation = this._validateConfig();
    if (!validation.valid) {
      ui.notifications.error(validation.error);
      return;
    }

    // Disable generate button
    const button = this.element.find('#generate-btn');
    button.prop('disabled', true).text('Generating...');

    try {
      // Prepare config for API
      const apiConfig = this._prepareAPIConfig();

      // Show generation start notification
      ui.notifications.info('Generating terrain... This may take a few moments for large maps.');

      // Call the API
      const scene = await HexBattlegroundsAPI.generate(apiConfig);

      ui.notifications.info(`Scene "${scene.name}" generated successfully!`);

      // Close dialog on success
      this.close();
    } catch (error) {
      console.error('Hex Battlegrounds | Generation failed:', error);
      ui.notifications.error(`Generation failed: ${error.message}`);

      // Re-enable button
      button.prop('disabled', false).text('Generate');
    }
  }

  /**
   * Handle cancel button click
   * @param {Event} event
   * @private
   */
  _onCancel(event) {
    event.preventDefault();
    this.close();
  }

  /* -------------------------------------------- */
  /*  Helper Methods                              */
  /* -------------------------------------------- */

  /**
   * Update terrain warning if sum != 100%
   * @private
   */
  _updateTerrainWarning() {
    const sum = Object.values(this.config.terrain).reduce((a, b) => a + b, 0);
    const warning = this.element.find('#terrain-warning');

    if (Math.abs(sum - 1.0) > 0.01) {
      const percent = Math.round(sum * 100);
      warning.text(`Warning: Total is ${percent}% (should be 100%)`).show();
    } else {
      warning.hide();
    }
  }

  /**
   * Update estimates (tile count, generation time)
   * @private
   */
  _updateEstimates() {
    const tileCount = this.config.width * this.config.height;
    const estimatedTime = Math.round((tileCount / 200) * 10) / 10; // Rough estimate

    const estimateText = `~${tileCount} tiles, ~${estimatedTime}s`;
    this.element.find('#generation-estimate').text(estimateText);
  }

  /**
   * Validate configuration before generation
   * @returns {Object} { valid: boolean, error: string }
   * @private
   */
  _validateConfig() {
    // Check map size
    if (this.config.width < 5 || this.config.width > 100) {
      return { valid: false, error: 'Width must be between 5 and 100' };
    }
    if (this.config.height < 5 || this.config.height > 100) {
      return { valid: false, error: 'Height must be between 5 and 100' };
    }

    // Check hex size
    if (this.config.hexSize < 25 || this.config.hexSize > 300) {
      return { valid: false, error: 'Hex size must be between 25 and 300' };
    }

    // Check terrain distribution
    const terrainSum = Object.values(this.config.terrain).reduce((a, b) => a + b, 0);
    if (Math.abs(terrainSum - 1.0) > 0.05) {
      return { valid: false, error: 'Terrain percentages must sum to 100% (use Normalize button)' };
    }

    // Check elevation
    if (this.config.elevation.enabled) {
      if (this.config.elevation.min >= this.config.elevation.max) {
        return { valid: false, error: 'Elevation min must be less than max' };
      }
    }

    // Warn about large maps
    const tileCount = this.config.width * this.config.height;
    if (tileCount > 2000) {
      return { valid: false, error: 'Map is very large (>2000 tiles). Consider reducing size for better performance.' };
    }

    return { valid: true };
  }

  /**
   * Prepare config for API call
   * @returns {Object} API configuration
   * @private
   */
  _prepareAPIConfig() {
    const config = foundry.utils.duplicate(this.config);

    // Convert seed to number if provided
    if (config.seed && config.seed.trim() !== '') {
      config.seed = parseInt(config.seed);
      if (isNaN(config.seed)) {
        config.seed = undefined;
      }
    } else {
      config.seed = undefined;
    }

    return config;
  }
}

/* -------------------------------------------- */
/*  Exports                                     */
/* -------------------------------------------- */

export default GenerationDialog;
