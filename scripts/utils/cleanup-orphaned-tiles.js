/**
 * Utility script to clean up orphaned tile files from the file system
 * These files are created by Foundry when tiles use data URLs,
 * but aren't deleted when scenes are removed
 * @module cleanup-orphaned-tiles
 */

/**
 * Find all tile files that don't belong to any existing scene
 * @returns {Promise<Array<string>>} Array of orphaned file paths
 */
async function findOrphanedTileFiles() {
  if (!game.user.isGM) {
    ui.notifications.error('Only GMs can clean up orphaned tiles');
    return [];
  }

  console.log('Hex Battlegrounds | Scanning for orphaned tile files...');

  // Get all tile files from the world's assets/tiles directory
  try {
    // Use FilePicker static methods (v13 compatibility)
    // FilePicker.browse and FilePicker.delete are static methods available globally
    const result = await FilePicker.browse('data', 'worlds/' + game.world.id + '/assets/tiles', {
      extensions: ['.png', '.jpg', '.jpeg', '.webp']
    });

    if (!result.files || result.files.length === 0) {
      console.log('Hex Battlegrounds | No tile files found');
      return [];
    }

    console.log(`Hex Battlegrounds | Found ${result.files.length} tile files on disk`);

    // Collect all texture sources currently in use by any scene
    const activeTilePaths = new Set();
    for (const scene of game.scenes) {
      for (const tile of scene.tiles) {
        const src = tile.texture?.src;
        if (src && !src.startsWith('data:')) {
          activeTilePaths.add(src);
        }
      }
    }

    console.log(`Hex Battlegrounds | Found ${activeTilePaths.size} active tile textures in scenes`);

    // Find orphaned files (files on disk not referenced by any scene)
    const orphanedFiles = result.files.filter(filePath => !activeTilePaths.has(filePath));

    console.log(`Hex Battlegrounds | Found ${orphanedFiles.length} orphaned tile files`);
    return orphanedFiles;

  } catch (error) {
    console.error('Hex Battlegrounds | Error scanning tile files:', error);
    ui.notifications.error('Failed to scan tile files: ' + error.message);
    return [];
  }
}

/**
 * Delete orphaned tile files from the file system
 * @param {Array<string>} filePaths - Array of file paths to delete
 * @returns {Promise<number>} Number of files successfully deleted
 */
async function deleteOrphanedFiles(filePaths) {
  if (!game.user.isGM) {
    ui.notifications.error('Only GMs can delete files');
    return 0;
  }

  if (!filePaths || filePaths.length === 0) {
    return 0;
  }

  console.log(`Hex Battlegrounds | Deleting ${filePaths.length} orphaned files...`);

  const errors = [];

  const results = await Promise.all(filePaths.map(async (path) => {
    try {
      const deleteResponse = await fetch(foundry.utils.getRoute('/delete'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ source: 'data', target: path })
      });

      if (deleteResponse.ok) return true;
      throw new Error(`HTTP ${deleteResponse.status}: ${deleteResponse.statusText}`);
    } catch (error) {
      errors.push({ path, error: error.message });
      return false;
    }
  }));

  const deletedCount = results.filter(Boolean).length;

  if (deletedCount > 0) {
    console.log(`Hex Battlegrounds | Successfully deleted ${deletedCount} orphaned files`);
  }

  if (errors.length > 0) {
    console.warn(`Hex Battlegrounds | Failed to delete ${errors.length} files:`, errors);
  }

  return deletedCount;
}

/**
 * Interactive cleanup dialog for GMs
 * Shows a confirmation dialog before deleting orphaned files
 */
export async function cleanupOrphanedTiles() {
  if (!game.user.isGM) {
    ui.notifications.error('Only GMs can clean up orphaned tiles');
    return;
  }

  // Find orphaned files
  const orphanedFiles = await findOrphanedTileFiles();

  if (orphanedFiles.length === 0) {
    ui.notifications.info('No orphaned tile files found!');
    return;
  }

  // Calculate total file size (approximate)
  const estimatedSize = (orphanedFiles.length * 10).toFixed(1); // Assume ~10KB per tile

  // Show confirmation dialog
  const content = `
    <div style="margin: 1em 0;">
      <p><strong>Found ${orphanedFiles.length} orphaned tile files</strong></p>
      <p>Estimated disk space: ~${estimatedSize} KB</p>
      <p style="margin-top: 1em;">These files are no longer referenced by any scene and can be safely deleted.</p>
      <p style="color: #999; font-size: 0.9em; margin-top: 1em;">
        <i class="fas fa-info-circle"></i>
        This operation cannot be undone. Make a backup if you're unsure.
      </p>
    </div>
  `;

  const confirmed = await Dialog.confirm({
    title: 'Clean Up Orphaned Tile Files',
    content: content,
    yes: () => true,
    no: () => false,
    defaultYes: false
  });

  if (!confirmed) {
    ui.notifications.info('Cleanup cancelled');
    return;
  }

  // Delete orphaned files
  ui.notifications.info('Cleaning up orphaned files...');
  const deletedCount = await deleteOrphanedFiles(orphanedFiles);

  if (deletedCount > 0) {
    ui.notifications.info(`Successfully deleted ${deletedCount} orphaned tile files!`);
  } else {
    // File deletion via Foundry API not working in v13
    console.warn('Hex Battlegrounds | File deletion API unavailable in Foundry v13');
    ui.notifications.warn(`Found ${orphanedFiles.length} orphaned files, but Foundry v13 doesn't provide a file deletion API. Please manually delete the files in: Data/worlds/${game.world.id}/assets/tiles`);
  }
}
