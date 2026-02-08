import { createDataDirectories } from '../../../src/services/scaffold.js';
import { join } from 'path';
import { tmpdir } from 'os';
import { mkdirSync, rmSync, existsSync } from 'fs';
import { randomUUID } from 'crypto';

describe('createDataDirectories', () => {
  let tmpDir: string;

  beforeEach(() => {
    tmpDir = join(tmpdir(), `lifekit-scaffold-test-${randomUUID()}`);
    mkdirSync(tmpDir, { recursive: true });
  });

  afterEach(() => {
    rmSync(tmpDir, { recursive: true, force: true });
  });

  const expectedSubDirs = [
    'foundation',
    'daily',
    'reviews/weekly',
    'reviews/monthly',
    'reviews/yearly',
    'projects',
    'reminders',
  ];

  it('should create all expected subdirectories', async () => {
    await createDataDirectories(tmpDir);

    for (const subDir of expectedSubDirs) {
      const fullPath = join(tmpDir, subDir);
      expect(existsSync(fullPath)).toBe(true);
    }
  });

  it('should be idempotent (running twice does not throw)', async () => {
    await createDataDirectories(tmpDir);
    await expect(createDataDirectories(tmpDir)).resolves.not.toThrow();

    for (const subDir of expectedSubDirs) {
      const fullPath = join(tmpDir, subDir);
      expect(existsSync(fullPath)).toBe(true);
    }
  });
});
