import {
  expandHome,
  getFoundationPath,
  getDailyPath,
  getConfigPath,
} from '../../../src/lib/paths.js';
import { homedir } from 'os';
import { join } from 'path';

describe('paths utilities', () => {
  describe('expandHome', () => {
    it('should replace ~/foo with homedir + /foo', () => {
      const result = expandHome('~/foo');
      expect(result).toBe(join(homedir(), 'foo'));
    });

    it('should leave an absolute path unchanged', () => {
      const result = expandHome('/abs/path');
      expect(result).toBe('/abs/path');
    });

    it('should expand a bare tilde (~)', () => {
      const result = expandHome('~');
      expect(result).toBe(homedir());
    });

    it('should not expand a tilde in the middle of a path', () => {
      const result = expandHome('/some/~path');
      expect(result).toBe('/some/~path');
    });
  });

  describe('getFoundationPath', () => {
    it('should return dataDir/foundation/module.md', () => {
      const result = getFoundationPath('/data', 'vision');
      expect(result).toBe(join('/data', 'foundation', 'vision.md'));
    });

    it('should handle anti-vision module correctly', () => {
      const result = getFoundationPath('/data', 'anti-vision');
      expect(result).toBe(join('/data', 'foundation', 'anti-vision.md'));
    });

    it('should handle goal-hierarchy module correctly', () => {
      const result = getFoundationPath('/data', 'goal-hierarchy');
      expect(result).toBe(join('/data', 'foundation', 'goal-hierarchy.md'));
    });

    it('should handle mentors module correctly', () => {
      const result = getFoundationPath('/data', 'mentors');
      expect(result).toBe(join('/data', 'foundation', 'mentors.md'));
    });

    it('should handle constraints module correctly', () => {
      const result = getFoundationPath('/data', 'constraints');
      expect(result).toBe(join('/data', 'foundation', 'constraints.md'));
    });
  });

  describe('getDailyPath', () => {
    it('should return dataDir/daily/date.md', () => {
      const result = getDailyPath('/data', '2025-01-15');
      expect(result).toBe(join('/data', 'daily', '2025-01-15.md'));
    });
  });

  describe('getConfigPath', () => {
    it('should return cwd/config.yml (project root)', () => {
      const result = getConfigPath();
      expect(result).toBe(join(process.cwd(), 'config.yml'));
    });
  });
});
