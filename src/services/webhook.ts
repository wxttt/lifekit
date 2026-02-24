import { readFile, writeFile, chmod } from 'fs/promises';
import { ensureDir } from 'fs-extra';
import { join, dirname } from 'path';
import { replaceVariables, getTemplatesDir } from './template.js';
import type { WebhookConfig } from '../models/config.js';

export async function generatePushScript(
  webhookConfig: WebhookConfig,
  dataDir: string,
  configDir?: string,
  templatesDir?: string,
): Promise<void> {
  if (!webhookConfig.enabled) {
    return;
  }

  const srcFile = join(
    templatesDir ?? getTemplatesDir(),
    'scripts',
    'life-push.sh',
  );
  const content = await readFile(srcFile, 'utf-8');
  const replaced = replaceVariables(content, {
    data_dir: dataDir,
    config_dir: configDir ?? dataDir,
  });

  const destFile = join(dataDir, 'life-push.sh');
  await ensureDir(dirname(destFile));
  await writeFile(destFile, replaced, 'utf-8');
  await chmod(destFile, 0o755);
}
