/**
 * Macro: Cleanup Orphaned Tile Files
 *
 * This macro helps clean up orphaned tile image files created by Hex Battlegrounds.
 * When Foundry creates tiles with data URLs, it converts them to actual files in:
 * Data/worlds/[world-name]/assets/tiles/
 *
 * These files can accumulate over time when scenes are deleted.
 * This macro finds and deletes files that are no longer referenced by any scene.
 *
 * USAGE:
 * 1. Create a new Script macro
 * 2. Copy this code into the macro
 * 3. Run the macro (GM only)
 * 4. Confirm deletion when prompted
 *
 * SAFETY:
 * - Only GMs can run this macro
 * - Shows confirmation dialog before deletion
 * - Only deletes files not referenced by any scene
 * - Logs all operations to console
 */

// Check if Hex Battlegrounds is loaded
if (!game.modules.get('hex-battlegrounds')?.active) {
  ui.notifications.error('Hex Battlegrounds module is not active');
  return;
}

// Check if user is GM
if (!game.user.isGM) {
  ui.notifications.error('Only GMs can clean up orphaned tiles');
  return;
}

// Run cleanup utility
await game.hexBattlegrounds.cleanupOrphanedTiles();
