import { readFileSync, readdirSync } from 'fs';
import { parse } from 'yaml';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

describe('Agent Command Templates Contract', () => {
  const commandsDir = join(__dirname, '../../templates/commands');

  const expectedFiles = [
    'life.init.md',
    'life.insight.md',
    'life.plan.md',
    'life.daily.md',
    'life.review.md',
    'life.capture.md',
    'life.summary.md',
    'life.remind.md',
    'life.config.md',
  ];

  it('all 9 command template files exist', () => {
    const files = readdirSync(commandsDir);
    for (const file of expectedFiles) {
      expect(files).toContain(file);
    }
  });

  for (const file of expectedFiles) {
    describe(file, () => {
      it('has valid YAML frontmatter with description', () => {
        const content = readFileSync(join(commandsDir, file), 'utf-8');
        // 提取 frontmatter（--- 之间的内容）
        const match = content.match(/^---\n([\s\S]*?)\n---/);
        expect(match).not.toBeNull();
        const frontmatter = parse(match![1]);
        expect(frontmatter).toHaveProperty('description');
        expect(typeof frontmatter.description).toBe('string');
        expect(frontmatter.description.length).toBeGreaterThan(0);
      });

      it('content matches snapshot', () => {
        const content = readFileSync(join(commandsDir, file), 'utf-8');
        expect(content).toMatchSnapshot();
      });
    });
  }
});
