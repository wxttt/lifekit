import { readFile, writeFile, chmod } from 'fs/promises';
import { ensureDir } from 'fs-extra';
import { join, resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import { replaceVariables, getTemplatesDir } from './template.js';
import type { WebhookConfig } from '../models/config.js';

export async function generatePushScript(
  webhookConfig: WebhookConfig,
  dataDir: string,
  templatesDir?: string,
): Promise<void> {
  if (!webhookConfig.enabled) {
    return;
  }

  const srcFile = join(
    templatesDir ?? getTemplatesDir(),
    'scripts',
    'lifekit-push.sh',
  );
  const content = await readFile(srcFile, 'utf-8');
  const replaced = replaceVariables(content, {
    webhook_url: webhookConfig.url ?? '',
    webhook_type: webhookConfig.type,
    data_dir: dataDir,
  });

  const destFile = join(dataDir, 'lifekit-push.sh');
  await ensureDir(dirname(destFile));
  await writeFile(destFile, replaced, 'utf-8');
  await chmod(destFile, 0o755);
}
