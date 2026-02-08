import { readFileSync } from 'fs';
import { parse } from 'yaml';
import { ConfigSchema } from '../../src/models/config.js';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

describe('Config Schema Contract', () => {
  const templatePath = join(__dirname, '../../templates/config.yml');

  it('config template matches ConfigSchema after variable substitution', () => {
    let content = readFileSync(templatePath, 'utf-8');
    // 替换模板变量为有效值
    content = content.replace(/\{\{language\}\}/g, 'zh-CN');
    content = content.replace(/\{\{data_dir\}\}/g, '~/.lifekit');
    const data = parse(content);
    const result = ConfigSchema.safeParse(data);
    expect(result.success).toBe(true);
  });

  it('config template has all required top-level keys', () => {
    let content = readFileSync(templatePath, 'utf-8');
    content = content.replace(/\{\{language\}\}/g, 'en');
    content = content.replace(/\{\{data_dir\}\}/g, '~/.lifekit');
    const data = parse(content);
    expect(data).toHaveProperty('language');
    expect(data).toHaveProperty('data_dir');
    expect(data).toHaveProperty('webhook');
    expect(data).toHaveProperty('reminder');
    expect(data).toHaveProperty('agent');
  });
});
