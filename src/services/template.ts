import { readFile, writeFile } from 'fs/promises';
import { ensureDir } from 'fs-extra';
import { join, resolve } from 'path';
import { readdirSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

export function replaceVariables(
  content: string,
  variables: Record<string, string>,
): string {
  let result = content;
  for (const [key, value] of Object.entries(variables)) {
    result = result.replaceAll(`{{${key}}}`, value);
  }
  return result;
}

export function getTemplatesDir(): string {
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = dirname(__filename);
  return resolve(__dirname, '..', '..', 'templates');
}

export async function copyAgentCommands(
  sourceDir: string,
  targetDir: string,
): Promise<void> {
  await ensureDir(targetDir);
  const files = readdirSync(sourceDir).filter((f) => f.endsWith('.md'));
  for (const file of files) {
    const content = await readFile(join(sourceDir, file), 'utf-8');
    await writeFile(join(targetDir, file), content, 'utf-8');
  }
}

export async function copyFoundationTemplates(
  sourceDir: string,
  targetDir: string,
  variables?: Record<string, string>,
): Promise<void> {
  await ensureDir(targetDir);
  const files = readdirSync(sourceDir).filter((f) => f.endsWith('.md'));
  for (const file of files) {
    let content = await readFile(join(sourceDir, file), 'utf-8');
    if (variables) {
      content = replaceVariables(content, variables);
    }
    await writeFile(join(targetDir, file), content, 'utf-8');
  }
}

export async function copyConfigTemplate(
  sourceFile: string,
  destFile: string,
  variables?: Record<string, string>,
): Promise<void> {
  await ensureDir(dirname(destFile));
  let content = await readFile(sourceFile, 'utf-8');
  if (variables) {
    content = replaceVariables(content, variables);
  }
  await writeFile(destFile, content, 'utf-8');
}

export async function copyRemindersTemplate(
  sourceFile: string,
  destFile: string,
  variables?: Record<string, string>,
): Promise<void> {
  await ensureDir(dirname(destFile));
  let content = await readFile(sourceFile, 'utf-8');
  if (variables) {
    content = replaceVariables(content, variables);
  }
  await writeFile(destFile, content, 'utf-8');
}
