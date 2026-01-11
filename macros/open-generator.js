/**
 * Hex Battlegrounds - Open Generator Dialog
 *
 * This macro opens the terrain generation dialog.
 *
 * To use:
 * 1. Create a new macro in Foundry VTT
 * 2. Set type to "Script"
 * 3. Copy this code into the macro
 * 4. (Optional) Add to hotbar for quick access
 */

if (!game.modules.get('hex-battlegrounds')?.active) {
  ui.notifications.error('Hex Battlegrounds module is not active!');
} else if (game.hexBattlegrounds?.openGenerator) {
  game.hexBattlegrounds.openGenerator();
} else {
  ui.notifications.error('Hex Battlegrounds is not fully loaded yet. Please wait a moment and try again.');
}
