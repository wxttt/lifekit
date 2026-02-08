import { readFile, writeFile } from 'fs/promises';
import { parse, stringify } from 'yaml';
import { z } from 'zod';
import { ensureDir } from 'fs-extra';
import { dirname } from 'path';

export async function readYaml<T>(
  path: string,
  schema: z.ZodType<T>,
): Promise<T> {
  const content = await readFile(path, 'utf-8');
  const data = parse(content);
  return schema.parse(data);
}

export async function writeYaml(
  path: string,
  data: unknown,
): Promise<void> {
  await ensureDir(dirname(path));
  const content = stringify(data, { lineWidth: 0 });
  await writeFile(path, content, 'utf-8');
}
