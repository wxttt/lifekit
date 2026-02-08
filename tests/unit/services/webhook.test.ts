import { generatePushScript } from '../../../src/services/webhook.js';
import { join } from 'path';
import { tmpdir } from 'os';
import { mkdirSync, rmSync, readdirSync, readFileSync, statSync } from 'fs';
import { randomUUID } from 'crypto';

describe('generatePushScript', () => {
  let tmpDir: string;

  beforeEach(() => {
    tmpDir = join(tmpdir(), `lifekit-webhook-test-${randomUUID()}`);
    mkdirSync(tmpDir, { recursive: true });
  });

  afterEach(() => {
    rmSync(tmpDir, { recursive: true, force: true });
  });

  it('should generate a script file when webhook is enabled', async () => {
    const config = {
      enabled: true,
      url: 'https://hooks.example.com/webhook',
      type: 'feishu' as const,
    };

    await generatePushScript(config, tmpDir);

    const files = readdirSync(tmpDir);
    expect(files.length).toBeGreaterThan(0);

    const scriptPath = join(tmpDir, files[0]);
    const content = readFileSync(scriptPath, 'utf-8');
    expect(content).toContain('https://hooks.example.com/webhook');
  });

  it('should not generate a script when webhook is disabled', async () => {
    const config = {
      enabled: false,
      url: 'https://hooks.example.com/webhook',
      type: 'feishu' as const,
    };

    await generatePushScript(config, tmpDir);

    const files = readdirSync(tmpDir);
    expect(files.length).toBe(0);
  });

  it('should set executable permissions on the generated script', async () => {
    const config = {
      enabled: true,
      url: 'https://hooks.example.com/webhook',
      type: 'telegram' as const,
    };

    await generatePushScript(config, tmpDir);

    const files = readdirSync(tmpDir);
    expect(files.length).toBeGreaterThan(0);

    const scriptPath = join(tmpDir, files[0]);
    const stat = statSync(scriptPath);
    // Check that owner-execute bit is set (0o100)
    const isExecutable = (stat.mode & 0o100) !== 0;
    expect(isExecutable).toBe(true);
  });
});
