import { homedir } from 'os';
import { join, resolve } from 'path';
import type { FoundationModule } from '../models/foundation.js';

export function expandHome(path: string): string {
  if (path.startsWith('~/') || path === '~') {
    return join(homedir(), path.slice(1));
  }
  return path;
}

export function resolveDataDir(dataDir: string): string {
  return resolve(expandHome(dataDir));
}

const FOUNDATION_FILE_MAP: Record<FoundationModule, string> = {
  'anti-vision': 'anti-vision.md',
  vision: 'vision.md',
  constraints: 'constraints.md',
  'goal-hierarchy': 'goal-hierarchy.md',
  mentors: 'mentors.md',
};

export function getFoundationPath(
  dataDir: string,
  module: FoundationModule,
): string {
  return join(resolveDataDir(dataDir), 'foundation', FOUNDATION_FILE_MAP[module]);
}

export function getDailyPath(dataDir: string, date: string): string {
  return join(resolveDataDir(dataDir), 'daily', `${date}.md`);
}

export function getConfigPath(dataDir: string): string {
  return join(resolveDataDir(dataDir), 'config.yml');
}
