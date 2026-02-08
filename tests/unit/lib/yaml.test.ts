import { readYaml, writeYaml } from '../../../src/lib/yaml.js';
import { z } from 'zod';
import { join } from 'path';
import { tmpdir } from 'os';
import { mkdirSync, rmSync } from 'fs';
import { randomUUID } from 'crypto';

describe('yaml utilities', () => {
  let tmpDir: string;

  beforeEach(() => {
    tmpDir = join(tmpdir(), `lifekit-yaml-test-${randomUUID()}`);
    mkdirSync(tmpDir, { recursive: true });
  });

  afterEach(() => {
    rmSync(tmpDir, { recursive: true, force: true });
  });

  const TestSchema = z.object({
    name: z.string(),
    count: z.number(),
  });

  describe('readYaml', () => {
    it('should parse valid YAML and pass schema validation', async () => {
      const filePath = join(tmpDir, 'valid.yml');
      await writeYaml(filePath, { name: 'test', count: 42 });

      const result = await readYaml(filePath, TestSchema);
      expect(result).toEqual({ name: 'test', count: 42 });
    });

    it('should throw when file does not exist', async () => {
      const filePath = join(tmpDir, 'nonexistent.yml');
      await expect(readYaml(filePath, TestSchema)).rejects.toThrow();
    });

    it('should throw when data does not match schema', async () => {
      const filePath = join(tmpDir, 'invalid.yml');
      await writeYaml(filePath, { name: 123, count: 'not-a-number' });

      await expect(readYaml(filePath, TestSchema)).rejects.toThrow();
    });
  });

  describe('writeYaml + readYaml round-trip', () => {
    it('should write and read back identical data', async () => {
      const filePath = join(tmpDir, 'roundtrip.yml');
      const data = { name: 'round-trip', count: 99 };

      await writeYaml(filePath, data);
      const result = await readYaml(filePath, TestSchema);

      expect(result).toEqual(data);
    });

    it('should create parent directories when writing', async () => {
      const filePath = join(tmpDir, 'nested', 'deep', 'config.yml');
      const data = { name: 'nested', count: 1 };

      await writeYaml(filePath, data);
      const result = await readYaml(filePath, TestSchema);

      expect(result).toEqual(data);
    });
  });
});
