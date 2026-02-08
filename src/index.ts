// Models
export { ConfigSchema, type Config, type WebhookConfig } from './models/config.js';
export {
  AntiVisionSchema,
  VisionSchema,
  ConstraintSchema,
  GoalHierarchySchema,
  MentorSchema,
  FOUNDATION_MODULES,
  getFoundationSchema,
  type FoundationModule,
} from './models/foundation.js';

// Lib
export { readYaml, writeYaml } from './lib/yaml.js';
export {
  expandHome,
  resolveDataDir,
  getFoundationPath,
  getDailyPath,
  getConfigPath,
} from './lib/paths.js';

// Services
export { createDataDirectories } from './services/scaffold.js';
export {
  replaceVariables,
  getTemplatesDir,
  copyAgentCommands,
  copyFoundationTemplates,
  copyConfigTemplate,
  copyRemindersTemplate,
} from './services/template.js';
export { generatePushScript } from './services/webhook.js';
