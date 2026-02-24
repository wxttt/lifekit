import { generatePushScript } from '../../../src/services/webhook.js';
import { join } from 'path';
import { tmpdir } from 'os';
import { mkdirSync, rmSync, readdirSync, readFileSync, statSync } from 'fs';
import { randomUUID } from 'crypto';

describe('generatePushScript', () => {
  let tmpDir: string;
  let configDir: string;

  beforeEach(() => {
    tmpDir = join(tmpdir(), `lifekit-webhook-test-${randomUUID()}`);
    configDir = join(tmpdir(), `lifekit-webhook-config-${randomUUID()}`);
    mkdirSync(tmpDir, { recursive: true });
    mkdirSync(configDir, { recursive: true });
  });

  afterEach(() => {
    rmSync(tmpDir, { recursive: true, force: true });
    rmSync(configDir, { recursive: true, force: true });
  });

  it('should generate life-push.sh when webhook is enabled', async () => {
    const config = {
      enabled: true,
      url: 'https://hooks.example.com/webhook',
      type: 'feishu' as const,
    };

    await generatePushScript(config, tmpDir, configDir);

    const files = readdirSync(tmpDir);
    expect(files).toContain('life-push.sh');

    const scriptPath = join(tmpDir, 'life-push.sh');
    const content = readFileSync(scriptPath, 'utf-8');
    // v4: script reads config at runtime, should contain CONFIG_DIR reference
    expect(content).toContain('CONFIG_DIR=');
    expect(content).toContain('config.yml');
  });

  it('should not generate a script when webhook is disabled', async () => {
    const config = {
      enabled: false,
      url: 'https://hooks.example.com/webhook',
      type: 'feishu' as const,
    };

    await generatePushScript(config, tmpDir, configDir);

    const files = readdirSync(tmpDir);
    expect(files.length).toBe(0);
  });

  it('should set executable permissions on the generated script', async () => {
    const config = {
      enabled: true,
      url: 'https://hooks.example.com/webhook',
      type: 'telegram' as const,
    };

    await generatePushScript(config, tmpDir, configDir);

    const files = readdirSync(tmpDir);
    expect(files).toContain('life-push.sh');

    const scriptPath = join(tmpDir, 'life-push.sh');
    const stat = statSync(scriptPath);
    // Check that owner-execute bit is set (0o100)
    const isExecutable = (stat.mode & 0o100) !== 0;
    expect(isExecutable).toBe(true);
  });

  it('should replace data_dir and config_dir template variables', async () => {
    const config = {
      enabled: true,
      url: '',
      type: 'feishu' as const,
    };

    await generatePushScript(config, tmpDir, configDir);

    const content = readFileSync(join(tmpDir, 'life-push.sh'), 'utf-8');
    expect(content).toContain(`DATA_DIR="${tmpDir}"`);
    expect(content).toContain(`CONFIG_DIR="${configDir}"`);
    expect(content).not.toContain('{{data_dir}}');
    expect(content).not.toContain('{{config_dir}}');
  });
});
