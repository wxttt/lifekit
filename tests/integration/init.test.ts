import { join } from 'path';
import { tmpdir } from 'os';
import { mkdirSync, rmSync, existsSync, readFileSync, readdirSync } from 'fs';
import { randomUUID } from 'crypto';
import { parse } from 'yaml';
import {
  createDataDirectories,
} from '../../src/services/scaffold.js';
import {
  copyAgentCommands,
  copyConfigTemplate,
  copyRemindersTemplate,
  getTemplatesDir,
} from '../../src/services/template.js';
import { ConfigSchema } from '../../src/models/config.js';

describe('init integration flow', () => {
  let tmpDir: string;
  let dataDir: string;
  let commandsDir: string;
  const templatesDir = getTemplatesDir();

  beforeEach(() => {
    tmpDir = join(tmpdir(), `lifekit-integration-${randomUUID()}`);
    dataDir = join(tmpDir, 'data');
    commandsDir = join(tmpDir, '.claude', 'commands');
    mkdirSync(tmpDir, { recursive: true });
  });

  afterEach(() => {
    rmSync(tmpDir, { recursive: true, force: true });
  });

  it('full init flow creates all expected files and directories (v2 zero-interaction)', async () => {
    const variables = {
      date: '2026-02-07',
      language: 'zh-CN',
      data_dir: dataDir,
    };

    // Step 1: Create data directories
    await createDataDirectories(dataDir);

    // Step 2: Copy config template
    const configSrc = join(templatesDir, 'config.yml');
    const configDest = join(dataDir, 'config.yml');
    await copyConfigTemplate(configSrc, configDest, variables);

    // Step 3: Copy reminders template
    const remindersSrc = join(templatesDir, 'data', 'reminders', 'pending.md');
    const remindersDest = join(dataDir, 'reminders', 'pending.md');
    await copyRemindersTemplate(remindersSrc, remindersDest, variables);

    // Step 4: Copy Agent commands (7 including lifekit.init.md)
    const commandsSrc = join(templatesDir, 'commands');
    await copyAgentCommands(commandsSrc, commandsDir);

    // Verify: foundation/ directory exists but is empty (Agent creates files)
    const foundationDir = join(dataDir, 'foundation');
    expect(existsSync(foundationDir)).toBe(true);
    const foundationContents = readdirSync(foundationDir);
    expect(foundationContents.length).toBe(0);

    // Verify: config.yml is valid
    expect(existsSync(configDest)).toBe(true);
    const configContent = readFileSync(configDest, 'utf-8');
    const configData = parse(configContent);
    const configResult = ConfigSchema.safeParse(configData);
    expect(configResult.success).toBe(true);
    expect(configData.language).toBe('zh-CN');

    // Verify: reminders/pending.md exists
    expect(existsSync(remindersDest)).toBe(true);

    // Verify: Agent command files (7 including lifekit.init.md)
    const commandFiles = readdirSync(commandsDir).filter(f => f.endsWith('.md'));
    expect(commandFiles.length).toBe(7);
    const expectedCommands = [
      'lifekit.init.md',
      'lifekit.daily.md',
      'lifekit.review.md',
      'lifekit.capture.md',
      'lifekit.summary.md',
      'lifekit.remind.md',
      'lifekit.config.md',
    ];
    for (const cmd of expectedCommands) {
      expect(commandFiles).toContain(cmd);
    }

    // Verify: directory structure
    expect(existsSync(join(dataDir, 'daily'))).toBe(true);
    expect(existsSync(join(dataDir, 'reviews', 'weekly'))).toBe(true);
    expect(existsSync(join(dataDir, 'reviews', 'monthly'))).toBe(true);
    expect(existsSync(join(dataDir, 'reviews', 'yearly'))).toBe(true);
    expect(existsSync(join(dataDir, 'projects'))).toBe(true);
    expect(existsSync(join(dataDir, 'reminders'))).toBe(true);
  });

  it('agent command files have valid YAML frontmatter', async () => {
    const commandsSrc = join(templatesDir, 'commands');
    await copyAgentCommands(commandsSrc, commandsDir);

    const files = readdirSync(commandsDir).filter(f => f.endsWith('.md'));
    for (const file of files) {
      const content = readFileSync(join(commandsDir, file), 'utf-8');
      const match = content.match(/^---\n([\s\S]*?)\n---/);
      expect(match).not.toBeNull();
      const fm = parse(match![1]);
      expect(fm).toHaveProperty('description');
      expect(typeof fm.description).toBe('string');
    }
  });
});
