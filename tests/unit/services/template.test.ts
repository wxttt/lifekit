import {
  replaceVariables,
  copyAgentCommands,
  copyFoundationTemplates,
} from '../../../src/services/template.js';
import { join } from 'path';
import { tmpdir } from 'os';
import { mkdirSync, rmSync, writeFileSync, readFileSync, existsSync } from 'fs';
import { randomUUID } from 'crypto';

describe('template utilities', () => {
  let tmpDir: string;

  beforeEach(() => {
    tmpDir = join(tmpdir(), `lifekit-template-test-${randomUUID()}`);
    mkdirSync(tmpDir, { recursive: true });
  });

  afterEach(() => {
    rmSync(tmpDir, { recursive: true, force: true });
  });

  describe('replaceVariables', () => {
    it('should replace a single variable', () => {
      const result = replaceVariables('Hello {{name}}', { name: 'World' });
      expect(result).toBe('Hello World');
    });

    it('should replace multiple variables simultaneously', () => {
      const template = '{{greeting}}, {{name}}! Welcome to {{place}}.';
      const result = replaceVariables(template, {
        greeting: 'Hi',
        name: 'Alice',
        place: 'Wonderland',
      });
      expect(result).toBe('Hi, Alice! Welcome to Wonderland.');
    });

    it('should leave unmatched variables intact', () => {
      const result = replaceVariables('Hello {{name}}, your id is {{id}}', {
        name: 'Bob',
      });
      expect(result).toBe('Hello Bob, your id is {{id}}');
    });

    it('should handle a template with no variables', () => {
      const result = replaceVariables('No variables here', { key: 'value' });
      expect(result).toBe('No variables here');
    });
  });

  describe('copyAgentCommands', () => {
    it('should copy command files to the target directory', async () => {
      const sourceDir = join(tmpDir, 'source-commands');
      const targetDir = join(tmpDir, 'target-commands');
      mkdirSync(sourceDir, { recursive: true });

      writeFileSync(join(sourceDir, 'cmd1.md'), 'command 1 content');
      writeFileSync(join(sourceDir, 'cmd2.md'), 'command 2 content');

      await copyAgentCommands(sourceDir, targetDir);

      expect(existsSync(join(targetDir, 'cmd1.md'))).toBe(true);
      expect(existsSync(join(targetDir, 'cmd2.md'))).toBe(true);
      expect(readFileSync(join(targetDir, 'cmd1.md'), 'utf-8')).toBe(
        'command 1 content',
      );
    });
  });

  describe('copyFoundationTemplates', () => {
    it('should copy foundation template files to the target directory', async () => {
      const sourceDir = join(tmpDir, 'source-foundation');
      const targetDir = join(tmpDir, 'target-foundation');
      mkdirSync(sourceDir, { recursive: true });

      writeFileSync(join(sourceDir, 'vision.md'), 'vision template');
      writeFileSync(join(sourceDir, 'mentors.md'), 'mentors template');

      await copyFoundationTemplates(sourceDir, targetDir);

      expect(existsSync(join(targetDir, 'vision.md'))).toBe(true);
      expect(existsSync(join(targetDir, 'mentors.md'))).toBe(true);
      expect(readFileSync(join(targetDir, 'vision.md'), 'utf-8')).toBe(
        'vision template',
      );
    });
  });
});
