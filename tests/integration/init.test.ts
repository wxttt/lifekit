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
import { generatePushScript } from '../../src/services/webhook.js';
import { ConfigSchema } from '../../src/models/config.js';

describe('init integration flow', () => {
  let tmpDir: string;
  let dataDir: string;
  let commandsDir: string;
  const templatesDir = getTemplatesDir();

  beforeEach(() => {
    tmpDir = join(tmpdir(), `lifekit-integration-${randomUUID()}`);
    // tmpDir is the project root, data is a subdirectory
    dataDir = join(tmpDir, 'data');
    commandsDir = join(tmpDir, '.claude', 'commands');
    // Don't create tmpDir yet - let the test create it
  });

  afterEach(() => {
    rmSync(tmpDir, { recursive: true, force: true });
  });

  it('full init flow creates all expected files and directories (v4 zero-interaction)', async () => {
    const variables = {
      date: '2026-02-07',
      language: 'zh-CN',
      data_dir: dataDir,
    };

    // Step 1: Create data directories under tmpDir/data
    await createDataDirectories(dataDir);

    // Step 2: Copy config template to project root (tmpDir)
    const configSrc = join(templatesDir, 'config.yml');
    const configDest = join(tmpDir, 'config.yml');
    await copyConfigTemplate(configSrc, configDest, variables);

    // Step 3: Copy reminders template to tmpDir/data/reminders/
    const remindersSrc = join(templatesDir, 'data', 'reminders', 'pending.md');
    const remindersDest = join(dataDir, 'reminders', 'pending.md');
    await copyRemindersTemplate(remindersSrc, remindersDest, variables);

    // Step 4: Copy Agent commands to tmpDir/.claude/commands/ (9 files)
    const commandsSrc = join(templatesDir, 'commands');
    await copyAgentCommands(commandsSrc, commandsDir);

    // Step 5: Copy push script to data directory (tmpDir/data/)
    await generatePushScript(
      { enabled: true, url: '', type: 'feishu' },
      dataDir,
      tmpDir,
    );

    // Verify: foundation/ directory exists but is empty (Agent creates files)
    const foundationDir = join(dataDir, 'foundation');
    expect(existsSync(foundationDir)).toBe(true);
    const foundationContents = readdirSync(foundationDir);
    expect(foundationContents.length).toBe(0);

    // Verify: config.yml is at project root (tmpDir)
    expect(existsSync(configDest)).toBe(true);
    const configContent = readFileSync(configDest, 'utf-8');
    const configData = parse(configContent);
    const configResult = ConfigSchema.safeParse(configData);
    expect(configResult.success).toBe(true);
    expect(configData.language).toBe('zh-CN');

    // Verify: data_dir is an absolute path
    expect(configData.data_dir).toMatch(/^\//);
    expect(configData.data_dir).toBe(dataDir);

    // Verify: webhook.enabled is true
    expect(configData.webhook.enabled).toBe(true);

    // Verify: reminders/pending.md exists
    expect(existsSync(remindersDest)).toBe(true);

    // Verify: Agent command files (9 including life.init.md, life.insight.md, life.plan.md)
    const commandFiles = readdirSync(commandsDir).filter(f => f.endsWith('.md'));
    expect(commandFiles.length).toBe(9);
    const expectedCommands = [
      'life.init.md',
      'life.insight.md',
      'life.plan.md',
      'life.daily.md',
      'life.review.md',
      'life.capture.md',
      'life.summary.md',
      'life.remind.md',
      'life.config.md',
    ];
    for (const cmd of expectedCommands) {
      expect(commandFiles).toContain(cmd);
    }

    // Verify: push script exists in data directory
    expect(existsSync(join(dataDir, 'life-push.sh'))).toBe(true);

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

  it('--data-dir option creates all files within specified directory', async () => {
    // Simulate: cd projects/ && lifekit init --data-dir ./danny
    // Expected: all files (config.yml, .claude/, data/) under ./danny/
    const targetDir = join(tmpDir, 'danny');
    const targetDataDir = join(targetDir, 'data');
    const variables = {
      date: '2026-02-07',
      language: 'zh-CN',
      data_dir: targetDataDir,
    };

    // Perform init steps
    await createDataDirectories(targetDataDir);
    const configDest = join(targetDir, 'config.yml');
    await copyConfigTemplate(join(templatesDir, 'config.yml'), configDest, variables);
    await copyRemindersTemplate(
      join(templatesDir, 'data', 'reminders', 'pending.md'),
      join(targetDataDir, 'reminders', 'pending.md'),
      variables,
    );
    const targetCommandsDir = join(targetDir, '.claude', 'commands');
    await copyAgentCommands(join(templatesDir, 'commands'), targetCommandsDir);
    await generatePushScript({ enabled: true, url: '', type: 'feishu' }, targetDataDir, targetDir);

    // Verify: config.yml is in targetDir (danny/), not parent (tmpDir)
    expect(existsSync(configDest)).toBe(true);
    expect(existsSync(join(tmpDir, 'config.yml'))).toBe(false);

    // Verify: .claude/ is in targetDir
    expect(existsSync(targetCommandsDir)).toBe(true);
    expect(readdirSync(targetCommandsDir).length).toBe(9);

    // Verify: data/ is in targetDir
    expect(existsSync(targetDataDir)).toBe(true);
    expect(existsSync(join(targetDataDir, 'daily'))).toBe(true);
    expect(existsSync(join(targetDataDir, 'foundation'))).toBe(true);

    // Verify: config.yml has correct data_dir (absolute path to danny/data/)
    const configContent = readFileSync(configDest, 'utf-8');
    const configData = parse(configContent);
    expect(configData.data_dir).toBe(targetDataDir);
  });
});
