import { pathExists } from 'fs-extra';
import { join } from 'path';
import { readdirSync } from 'fs';
import { createDataDirectories } from '../services/scaffold.js';
import {
  copyAgentCommands,
  copyConfigTemplate,
  copyRemindersTemplate,
  getTemplatesDir,
} from '../services/template.js';
import { resolveDataDir } from '../lib/paths.js';
import { generatePushScript } from '../services/webhook.js';

export interface InitOptions {
  language?: string;
  json?: boolean;
  dataDir?: string;
}

interface InitResult {
  status: 'completed' | 'already_initialized';
  data_dir: string;
  config_path: string;
  agent_commands: number;
  language: string;
  next_step: string;
  foundation_complete?: boolean;
}

function detectLanguage(): string {
  const lang = process.env.LANG || process.env.LC_ALL || '';
  if (lang.startsWith('zh')) return 'zh-CN';
  if (lang.startsWith('ja')) return 'ja';
  return 'en';
}

function today(): string {
  return new Date().toISOString().split('T')[0];
}

export async function initCommand(options: InitOptions): Promise<void> {
  // When --data-dir is specified, it becomes the project root
  // All files (config.yml, .claude/, data/) will be created under it
  const projectRoot = resolveDataDir(options.dataDir ?? '.');
  const dataDir = join(projectRoot, 'data');
  const templatesDir = getTemplatesDir();

  // Detect language: flag > env > default
  const language = options.language ?? detectLanguage();

  // Check if already initialized (re-run detection)
  // config.yml is always at project root
  const configPath = join(projectRoot, 'config.yml');
  const configExists = await pathExists(configPath);

  if (configExists) {
    // Check foundation files to suggest /life.init
    const foundationDir = join(dataDir, 'foundation');
    const foundationFiles = ['anti-vision.md', 'constraints.md', 'vision.md', 'goals.md'];
    let foundationComplete = true;

    if (await pathExists(foundationDir)) {
      try {
        const existing = readdirSync(foundationDir);
        for (const file of foundationFiles) {
          if (!existing.includes(file)) {
            foundationComplete = false;
            break;
          }
        }
      } catch {
        foundationComplete = false;
      }
    } else {
      foundationComplete = false;
    }

    if (options.json) {
      const result: InitResult = {
        status: 'already_initialized',
        data_dir: dataDir,
        config_path: configPath,
        agent_commands: 9,
        language,
        next_step: foundationComplete ? '/life.daily' : '/life.init',
        foundation_complete: foundationComplete,
      };
      console.log(JSON.stringify(result, null, 2));
      return;
    }

    console.log('LifeKit 环境已初始化。');
    if (!foundationComplete) {
      console.log(
        '\n基础数据尚未完成。启动 AI Agent，运行 /life.init 完成心理挖掘之旅。',
      );
    }
    return;
  }

  // First run: zero-interaction scaffolding
  const dateStr = today();
  const templateVars: Record<string, string> = {
    date: dateStr,
    language,
    data_dir: dataDir,
  };

  // 1. Create data directory structure
  await createDataDirectories(dataDir);
  if (!options.json) {
    console.log(`✓ 数据目录已创建 → ${dataDir}`);
  }

  // 2. Generate config.yml at project root
  const configSrc = join(templatesDir, 'config.yml');
  await copyConfigTemplate(configSrc, configPath, templateVars);
  if (!options.json) {
    console.log(`✓ 配置已保存 → ${configPath}`);
  }

  // 3. Copy reminders template
  const remindersSrc = join(templatesDir, 'data', 'reminders', 'pending.md');
  const remindersDest = join(dataDir, 'reminders', 'pending.md');
  await copyRemindersTemplate(remindersSrc, remindersDest, templateVars);

  // 4. Copy 9 Agent command files
  const commandsSrc = join(templatesDir, 'commands');
  const commandsDest = join(projectRoot, '.claude', 'commands');
  await copyAgentCommands(commandsSrc, commandsDest);
  if (!options.json) {
    console.log(`✓ Agent 指令已生成 → ${commandsDest} (9 个)`);
  }

  // 5. Copy push script to data directory
  await generatePushScript(
    { enabled: true, url: '', type: 'feishu' },
    dataDir,
    projectRoot,
  );
  if (!options.json) {
    console.log(`✓ 推送脚本已复制 → ${join(dataDir, 'life-push.sh')}`);
  }

  // 6. Output result
  if (options.json) {
    const result: InitResult = {
      status: 'completed',
      data_dir: dataDir,
      config_path: configPath,
      agent_commands: 9,
      language,
      next_step: '/life.init',
    };
    console.log(JSON.stringify(result, null, 2));
  } else {
    console.log('✓ 初始化完成');
    console.log(
      '\n启动 AI Agent，运行 /life.init 开始你的心理挖掘之旅。',
    );
  }
}
