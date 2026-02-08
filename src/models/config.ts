import { z } from 'zod';

export const WebhookConfigSchema = z.object({
  enabled: z.boolean().default(false),
  url: z
    .string()
    .url()
    .optional()
    .or(z.literal('')),
  type: z.enum(['feishu', 'telegram']).default('feishu'),
});

export const ReminderFrequencySchema = z.object({
  daily: z.boolean().default(true),
  weekly: z.boolean().default(true),
  monthly: z.boolean().default(true),
});

export const QuietHoursSchema = z.object({
  start: z.string(),
  end: z.string(),
});

export const ReminderConfigSchema = z.object({
  quiet_hours: QuietHoursSchema,
  frequency: ReminderFrequencySchema,
});

export const AgentConfigSchema = z.object({
  platform: z.enum(['claude']),
  commands_dir: z.string().default('.claude/commands'),
});

export const ConfigSchema = z.object({
  language: z.string().default('en'),
  data_dir: z.string().default('~/.lifekit'),
  webhook: WebhookConfigSchema,
  reminder: ReminderConfigSchema,
  agent: AgentConfigSchema,
});

export type Config = z.infer<typeof ConfigSchema>;
export type WebhookConfig = z.infer<typeof WebhookConfigSchema>;
export type ReminderConfig = z.infer<typeof ReminderConfigSchema>;
export type AgentConfig = z.infer<typeof AgentConfigSchema>;
