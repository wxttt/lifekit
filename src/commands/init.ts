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
  const dataDir = resolveDataDir(options.dataDir ?? '~/.lifekit');
  const templatesDir = getTemplatesDir();

  // Detect language: flag > env > default
  const language = options.language ?? detectLanguage();

  // Check if already initialized (re-run detection)
  const configPath = join(dataDir, 'config.yml');
  const configExists = await pathExists(configPath);

  if (configExists) {
    // Check foundation files to suggest /lifekit.init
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
        data_dir: options.dataDir ?? '~/.lifekit',
        config_path: configPath,
        agent_commands: 7,
        language,
        next_step: foundationComplete ? '/lifekit.daily' : '/lifekit.init',
        foundation_complete: foundationComplete,
      };
      console.log(JSON.stringify(result, null, 2));
      return;
    }

    console.log('LifeKit 环境已初始化。');
    if (!foundationComplete) {
      console.log(
        '\n基础数据尚未完成。启动 AI Agent，运行 /lifekit.init 完成心理挖掘之旅。',
      );
    }
    return;
  }

  // First run: zero-interaction scaffolding
  const dateStr = today();
  const templateVars: Record<string, string> = {
    date: dateStr,
    language,
    data_dir: options.dataDir ?? '~/.lifekit',
  };

  // 1. Create data directory structure
  await createDataDirectories(dataDir);
  if (!options.json) {
    console.log(`✓ 数据目录已创建 → ${dataDir}`);
  }

  // 2. Generate config.yml
  const configSrc = join(templatesDir, 'config.yml');
  await copyConfigTemplate(configSrc, configPath, templateVars);
  if (!options.json) {
    console.log(`✓ 配置已保存 → ${configPath}`);
  }

  // 3. Copy reminders template
  const remindersSrc = join(templatesDir, 'data', 'reminders', 'pending.md');
  const remindersDest = join(dataDir, 'reminders', 'pending.md');
  await copyRemindersTemplate(remindersSrc, remindersDest, templateVars);

  // 4. Copy 7 Agent command files
  const commandsSrc = join(templatesDir, 'commands');
  const commandsDest = join(process.cwd(), '.claude', 'commands');
  await copyAgentCommands(commandsSrc, commandsDest);
  if (!options.json) {
    console.log(`✓ Agent 指令已生成 → ${commandsDest} (7 个)`);
  }

  // 5. Output result
  if (options.json) {
    const result: InitResult = {
      status: 'completed',
      data_dir: options.dataDir ?? '~/.lifekit',
      config_path: configPath,
      agent_commands: 7,
      language,
      next_step: '/lifekit.init',
    };
    console.log(JSON.stringify(result, null, 2));
  } else {
    console.log('✓ 初始化完成');
    console.log(
      '\n启动 AI Agent，运行 /lifekit.init 开始你的心理挖掘之旅。',
    );
  }
}
