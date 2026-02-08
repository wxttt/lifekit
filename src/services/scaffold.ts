import { ensureDir } from 'fs-extra';
import { join } from 'path';
import { resolveDataDir } from '../lib/paths.js';

const DATA_SUBDIRECTORIES = [
  'foundation',
  'daily',
  join('reviews', 'weekly'),
  join('reviews', 'monthly'),
  join('reviews', 'yearly'),
  'projects',
  'reminders',
];

export async function createDataDirectories(dataDir: string): Promise<void> {
  const resolved = resolveDataDir(dataDir);
  for (const subdir of DATA_SUBDIRECTORIES) {
    await ensureDir(join(resolved, subdir));
  }
}
