import { ConfigSchema } from '../../../src/models/config.js';

describe('ConfigSchema', () => {
  const validConfig = {
    language: 'zh-CN',
    data_dir: '~/my-lifekit',
    webhook: {
      enabled: true,
      url: 'https://hooks.example.com/webhook',
      type: 'feishu' as const,
    },
    reminder: {
      quiet_hours: { start: '22:00', end: '08:00' },
      frequency: { daily: true, weekly: true, monthly: false },
    },
    agent: {
      platform: 'claude' as const,
      commands_dir: '.claude/commands',
    },
  };

  it('should accept a valid complete configuration', () => {
    const result = ConfigSchema.safeParse(validConfig);
    expect(result.success).toBe(true);
  });

  it('should reject an invalid webhook URL', () => {
    const invalid = {
      ...validConfig,
      webhook: { ...validConfig.webhook, url: 'not-a-url' },
    };
    const result = ConfigSchema.safeParse(invalid);
    expect(result.success).toBe(false);
  });

  it('should allow an empty string as webhook URL', () => {
    const withEmpty = {
      ...validConfig,
      webhook: { ...validConfig.webhook, url: '' },
    };
    const result = ConfigSchema.safeParse(withEmpty);
    expect(result.success).toBe(true);
  });

  it('should reject an unsupported agent platform', () => {
    const invalid = {
      ...validConfig,
      agent: { ...validConfig.agent, platform: 'openai' },
    };
    const result = ConfigSchema.safeParse(invalid);
    expect(result.success).toBe(false);
  });

  it('should apply correct default values', () => {
    const minimal = {
      webhook: {
        type: 'feishu',
      },
      reminder: {
        quiet_hours: { start: '22:00', end: '08:00' },
        frequency: {},
      },
      agent: {
        platform: 'claude',
      },
    };
    const result = ConfigSchema.safeParse(minimal);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.language).toBe('en');
      expect(result.data.data_dir).toBe('.');
      expect(result.data.webhook.enabled).toBe(true);
      expect(result.data.agent.commands_dir).toBe('.claude/commands');
      expect(result.data.reminder.frequency.daily).toBe(true);
      expect(result.data.reminder.frequency.weekly).toBe(true);
      expect(result.data.reminder.frequency.monthly).toBe(true);
    }
  });

  it('should default webhook enabled to true', () => {
    const withoutEnabled = {
      webhook: {
        type: 'feishu',
      },
      reminder: {
        quiet_hours: { start: '22:00', end: '08:00' },
        frequency: {},
      },
      agent: {
        platform: 'claude',
      },
    };
    const result = ConfigSchema.safeParse(withoutEnabled);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.webhook.enabled).toBe(true);
    }
  });
});
