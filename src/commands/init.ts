import { input, select, confirm, editor } from '@inquirer/prompts';
import { pathExists } from 'fs-extra';
import { join } from 'path';
import { createDataDirectories } from '../services/scaffold.js';
import {
  copyAgentCommands,
  copyFoundationTemplates,
  copyConfigTemplate,
  copyRemindersTemplate,
  replaceVariables,
  getTemplatesDir,
} from '../services/template.js';
import { generatePushScript } from '../services/webhook.js';
import { resolveDataDir, getFoundationPath } from '../lib/paths.js';
import { readFile } from 'fs/promises';
import type { FoundationModule } from '../models/foundation.js';
import { FOUNDATION_MODULES } from '../models/foundation.js';
import type { WebhookConfig } from '../models/config.js';

export interface InitOptions {
  resume?: boolean;
  module?: string;
  json?: boolean;
  dataDir?: string;
}

interface InitResult {
  status: 'completed' | 'resumed' | 'updated';
  modules: Record<string, { path: string; created: boolean }>;
  agent_commands_generated: boolean;
  webhook_script_generated: boolean;
  language: string;
}

const MODULE_LABELS: Record<FoundationModule, string> = {
  'anti-vision': '负面愿景 (Anti-Vision)',
  vision: '正面愿景 (Vision)',
  constraints: '硬性约束 (Constraints)',
  'goal-hierarchy': '目标层级 (Goal Hierarchy)',
  mentors: '导师栈 (Mentor Stack)',
};

function today(): string {
  return new Date().toISOString().split('T')[0];
}

async function guideAntiVision(): Promise<string> {
  const content = await editor({
    message:
      '请描述你绝对无法忍受的生活状态（负面愿景）。\n每行一条，例如：\n- 在毫无意义的工作中耗尽生命\n- 失去对自身健康的掌控\n',
  });
  return content.trim();
}

async function guideVision(): Promise<Record<string, string>> {
  const identity = await editor({
    message: '描述你理想中的身份（你想成为什么样的人）：',
  });
  const work = await editor({
    message: '描述你理想中的工作方式：',
  });
  const health = await editor({
    message: '描述你理想中的健康状态：',
  });
  const relationships = await editor({
    message: '描述你理想中的关系：',
  });
  return {
    vision_identity: identity.trim(),
    vision_work: work.trim(),
    vision_health: health.trim(),
    vision_relationships: relationships.trim(),
  };
}

async function guideConstraints(): Promise<string> {
  const lines: string[] = [];
  console.log(
    '请输入你的硬性约束（转型过程中不可牺牲的底线）。输入空行结束。',
  );
  let adding = true;
  while (adding) {
    const constraint = await input({
      message: `约束 ${lines.length + 1}（留空结束）：`,
    });
    if (constraint.trim() === '') {
      adding = false;
    } else {
      lines.push(`- [x] ${constraint.trim()}`);
    }
  }
  return lines.join('\n');
}

async function guideGoals(): Promise<Record<string, string>> {
  const goals10y = await input({
    message: '你的 10 年方向（一句话描述）：',
  });
  const goals1y = await editor({
    message: '你的 1 年转型目标（每行一条）：',
  });
  const goalsQuarter = await input({
    message: '当前季度聚焦（一句话描述）：',
  });
  return {
    goals_10y: goals10y.trim(),
    goals_1y: goals1y.trim(),
    goals_quarter: goalsQuarter.trim(),
  };
}

async function guideMentors(): Promise<string> {
  const lines: string[] = [];
  console.log(
    '请输入你的导师栈（3-5 位值得研究其思维模型的榜样）。输入空行结束。',
  );
  let adding = true;
  while (adding) {
    const name = await input({
      message: `导师 ${lines.length + 1} 姓名（留空结束）：`,
    });
    if (name.trim() === '') {
      adding = false;
    } else {
      const domain = await input({ message: '  影响领域：' });
      const model = await input({ message: '  关键思维模型：' });
      const source = await input({ message: '  来源参考：' });
      lines.push(
        `## ${name.trim()}\n- **影响领域**: ${domain.trim()}\n- **关键思维模型**: ${model.trim()}\n- **来源**: ${source.trim()}`,
      );
    }
  }
  return lines.join('\n\n');
}

async function isModuleComplete(
  dataDir: string,
  module: FoundationModule,
): Promise<boolean> {
  const path = getFoundationPath(dataDir, module);
  return pathExists(path);
}

async function addHistoryVersion(
  filePath: string,
  dateStr: string,
): Promise<string> {
  const existing = await readFile(filePath, 'utf-8');
  const fmEnd = existing.indexOf('---', existing.indexOf('---') + 3);
  if (fmEnd === -1) return existing;
  const afterFm = existing.slice(fmEnd + 3).trim();
  return `\n\n## 历史版本 - ${dateStr}\n\n${afterFm}`;
}

export async function initCommand(options: InitOptions): Promise<void> {
  const dataDir = resolveDataDir(options.dataDir ?? '~/.lifekit');
  const templatesDir = getTemplatesDir();
  const result: InitResult = {
    status: 'completed',
    modules: {},
    agent_commands_generated: false,
    webhook_script_generated: false,
    language: 'en',
  };

  // Check if already initialized
  const configExists = await pathExists(join(dataDir, 'config.yml'));
  const allComplete = configExists
    ? await Promise.all(
        FOUNDATION_MODULES.map((m) => isModuleComplete(dataDir, m)),
      ).then((results) => results.every(Boolean))
    : false;

  if (allComplete && !options.resume && !options.module) {
    if (options.json) {
      result.status = 'completed';
      console.log(JSON.stringify(result, null, 2));
      return;
    }
    console.log('LifeKit 初始化已完成。');
    const wantUpdate = await confirm({
      message: '是否要更新某个模块？',
      default: false,
    });
    if (!wantUpdate) return;
    const moduleChoice = await select({
      message: '选择要更新的模块：',
      choices: FOUNDATION_MODULES.map((m) => ({
        value: m,
        name: MODULE_LABELS[m],
      })),
    });
    options.module = moduleChoice;
  }

  // Step 1: Language selection
  let language = 'zh-CN';
  if (!configExists) {
    language = await select({
      message: '请选择系统语言 / Select language:',
      choices: [
        { value: 'zh-CN', name: '中文' },
        { value: 'en', name: 'English' },
        { value: 'ja', name: '日本語' },
      ],
    });
  }
  result.language = language;

  // Step 2: Create data directory structure
  await createDataDirectories(dataDir);
  if (!options.json) {
    console.log(`✓ 数据目录已创建 → ${dataDir}`);
  }

  // Step 3: Guide foundation modules
  const dateStr = today();
  const templateVars: Record<string, string> = {
    date: dateStr,
    language,
    data_dir: options.dataDir ?? '~/.lifekit',
  };

  if (options.module) {
    const mod = options.module as FoundationModule;
    if (!FOUNDATION_MODULES.includes(mod)) {
      console.error(`未知模块：${options.module}`);
      process.exit(1);
    }
    const filePath = getFoundationPath(dataDir, mod);
    let historyAppend = '';
    if (await pathExists(filePath)) {
      historyAppend = await addHistoryVersion(filePath, dateStr);
    }
    const vars = await guideModule(mod);
    Object.assign(templateVars, vars);
    if (historyAppend) {
      templateVars[`${mod.replace('-', '_')}_history`] = historyAppend;
    }
    result.modules[mod] = { path: filePath, created: true };
    result.status = 'updated';
  } else {
    for (const mod of FOUNDATION_MODULES) {
      const complete = await isModuleComplete(dataDir, mod);
      if (complete && options.resume) {
        if (!options.json) {
          console.log(`  ↳ ${MODULE_LABELS[mod]} — 已存在，跳过`);
        }
        result.modules[mod] = {
          path: getFoundationPath(dataDir, mod),
          created: false,
        };
        continue;
      }
      if (complete) {
        result.modules[mod] = {
          path: getFoundationPath(dataDir, mod),
          created: false,
        };
        continue;
      }
      const vars = await guideModule(mod);
      Object.assign(templateVars, vars);
      result.modules[mod] = {
        path: getFoundationPath(dataDir, mod),
        created: true,
      };
    }
    if (options.resume) result.status = 'resumed';
  }

  // Write foundation files
  const foundationSrc = join(templatesDir, 'data', 'foundation');
  const foundationDest = join(dataDir, 'foundation');
  await copyFoundationTemplates(foundationSrc, foundationDest, templateVars);
  for (const mod of FOUNDATION_MODULES) {
    if (result.modules[mod]?.created && !options.json) {
      console.log(
        `✓ ${MODULE_LABELS[mod]}已保存 → ${result.modules[mod].path}`,
      );
    }
  }

  // Step 4: Config
  const configSrc = join(templatesDir, 'config.yml');
  const configDest = join(dataDir, 'config.yml');
  await copyConfigTemplate(configSrc, configDest, templateVars);
  if (!options.json) {
    console.log(`✓ 配置已保存 → ${configDest}`);
  }

  // Step 5: Reminders template
  const remindersSrc = join(templatesDir, 'data', 'reminders', 'pending.md');
  const remindersDest = join(dataDir, 'reminders', 'pending.md');
  await copyRemindersTemplate(remindersSrc, remindersDest, templateVars);

  // Step 6: Webhook configuration
  let webhookConfig: WebhookConfig = {
    enabled: false,
    url: '',
    type: 'feishu',
  };
  if (!configExists || options.module === undefined) {
    const enableWebhook = await confirm({
      message: '是否配置 Webhook 推送提醒到飞书/Telegram？',
      default: false,
    });
    if (enableWebhook) {
      const webhookType = await select({
        message: '选择 Webhook 类型：',
        choices: [
          { value: 'feishu' as const, name: '飞书' },
          { value: 'telegram' as const, name: 'Telegram' },
        ],
      });
      const webhookUrl = await input({
        message: '请输入 Webhook URL：',
      });
      webhookConfig = {
        enabled: true,
        url: webhookUrl.trim(),
        type: webhookType,
      };
    }
  }

  await generatePushScript(webhookConfig, dataDir, templatesDir);
  result.webhook_script_generated = webhookConfig.enabled;
  if (webhookConfig.enabled && !options.json) {
    console.log(
      `✓ 推送脚本已生成 → ${join(dataDir, 'lifekit-push.sh')}`,
    );
  }

  // Step 7: Copy Agent command files
  const commandsSrc = join(templatesDir, 'commands');
  const commandsDest = join(process.cwd(), '.claude', 'commands');
  await copyAgentCommands(commandsSrc, commandsDest);
  result.agent_commands_generated = true;
  if (!options.json) {
    console.log(`✓ Agent 指令已生成 → ${commandsDest}`);
  }

  // Final output
  if (options.json) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    console.log(
      '\n初始化完成。在此目录启动 AI Agent，使用 /lifekit.daily 开始你的第一天。',
    );
  }
}

async function guideModule(
  module: FoundationModule,
): Promise<Record<string, string>> {
  switch (module) {
    case 'anti-vision': {
      const content = await guideAntiVision();
      return { anti_vision_content: content };
    }
    case 'vision': {
      return await guideVision();
    }
    case 'constraints': {
      const content = await guideConstraints();
      return { constraints_content: content };
    }
    case 'goal-hierarchy': {
      return await guideGoals();
    }
    case 'mentors': {
      const content = await guideMentors();
      return { mentors_content: content };
    }
  }
}
