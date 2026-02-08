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
  copyFoundationTemplates,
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
    dataDir = join(tmpDir, 'data');
    commandsDir = join(tmpDir, '.claude', 'commands');
    mkdirSync(tmpDir, { recursive: true });
  });

  afterEach(() => {
    rmSync(tmpDir, { recursive: true, force: true });
  });

  it('full init flow creates all expected files and directories', async () => {
    const variables = {
      date: '2026-02-07',
      language: 'zh-CN',
      data_dir: dataDir,
      anti_vision_content: '- 在毫无意义的工作中耗尽生命',
      vision_identity: '成为独立创造者',
      vision_work: '数字产品',
      vision_health: '每日运动',
      vision_relationships: '深度连接',
      constraints_content: '- [x] 每日 7 小时睡眠',
      goals_10y: '时间自由',
      goals_1y: '建立品牌',
      goals_quarter: '写作习惯',
      mentors_content: '## Dan Koe\n- **影响领域**: 品牌\n- **关键思维模型**: 注意力\n- **来源**: YouTube',
    };

    // Step 1: Create data directories
    await createDataDirectories(dataDir);

    // Step 2: Copy foundation templates
    const foundationSrc = join(templatesDir, 'data', 'foundation');
    const foundationDest = join(dataDir, 'foundation');
    await copyFoundationTemplates(foundationSrc, foundationDest, variables);

    // Step 3: Copy config template
    const configSrc = join(templatesDir, 'config.yml');
    const configDest = join(dataDir, 'config.yml');
    await copyConfigTemplate(configSrc, configDest, variables);

    // Step 4: Copy reminders template
    const remindersSrc = join(templatesDir, 'data', 'reminders', 'pending.md');
    const remindersDest = join(dataDir, 'reminders', 'pending.md');
    await copyRemindersTemplate(remindersSrc, remindersDest, variables);

    // Step 5: Generate push script
    await generatePushScript(
      { enabled: true, url: 'https://hooks.example.com/test', type: 'feishu' },
      dataDir,
      templatesDir,
    );

    // Step 6: Copy Agent commands
    const commandsSrc = join(templatesDir, 'commands');
    await copyAgentCommands(commandsSrc, commandsDir);

    // Verify: foundation files (5)
    const foundationFiles = ['anti-vision.md', 'vision.md', 'constraints.md', 'goals.md', 'mentors.md'];
    for (const file of foundationFiles) {
      expect(existsSync(join(foundationDest, file))).toBe(true);
    }

    // Verify: foundation content has substituted variables
    const antiVision = readFileSync(join(foundationDest, 'anti-vision.md'), 'utf-8');
    expect(antiVision).toContain('在毫无意义的工作中耗尽生命');
    expect(antiVision).toContain('created: "2026-02-07"');

    // Verify: config.yml is valid
    expect(existsSync(configDest)).toBe(true);
    const configContent = readFileSync(configDest, 'utf-8');
    const configData = parse(configContent);
    const configResult = ConfigSchema.safeParse(configData);
    expect(configResult.success).toBe(true);
    expect(configData.language).toBe('zh-CN');

    // Verify: reminders/pending.md exists
    expect(existsSync(remindersDest)).toBe(true);

    // Verify: push script exists and is executable
    const scriptPath = join(dataDir, 'lifekit-push.sh');
    expect(existsSync(scriptPath)).toBe(true);
    const scriptContent = readFileSync(scriptPath, 'utf-8');
    expect(scriptContent).toContain('https://hooks.example.com/test');

    // Verify: Agent command files (6)
    const commandFiles = readdirSync(commandsDir).filter(f => f.endsWith('.md'));
    expect(commandFiles.length).toBe(6);
    const expectedCommands = [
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
