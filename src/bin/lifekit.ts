#!/usr/bin/env node

import { Command } from 'commander';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { initCommand } from '../commands/init.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const pkg = JSON.parse(
  readFileSync(join(__dirname, '..', '..', 'package.json'), 'utf-8'),
);

const program = new Command();

program
  .name('lifekit')
  .description('LifeKit - 基于 Dan Koe 框架的生命系统环境配置工具')
  .version(pkg.version);

program
  .command('init', { isDefault: true })
  .description('初始化 LifeKit 生命系统')
  .option('--resume', '从上次中断处继续', false)
  .option('--module <name>', '更新指定模块')
  .option('--json', 'JSON 格式输出', false)
  .option('--data-dir <path>', '数据目录路径', '~/.lifekit')
  .action(async (opts) => {
    await initCommand({
      resume: opts.resume,
      module: opts.module,
      json: opts.json,
      dataDir: opts.dataDir,
    });
  });

await program.parseAsync(process.argv);
