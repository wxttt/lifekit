# 技术研究报告：LifeKit CLI

**功能分支**: `001-lifekit-cli`
**研究日期**: 2026-02-07
**关联规格**: [spec.md](./spec.md)

## 研究概要

本报告记录 LifeKit 实现规划阶段的技术选型研究结果。

**架构概要**：LifeKit 由两层组成：
1. **CLI 层** — 仅 `lifekit init`，负责环境初始化
2. **Agent 指令层** — `.claude/commands/lifekit.*.md` 文件，用户通过
   slash command 完成所有日常事务

CLI 层的职责极其有限：交互式引导、创建数据目录、生成模板文件、
写入配置。不涉及 Markdown 解析、AI 调用或 HTTP 请求。

---

## 领域 1：CLI 框架 — Commander.js

**决策**: Commander.js v14+
**理由**: 零依赖，100M+ 周下载量，十年稳定性。LifeKit 仅需
`lifekit init` 一个默认命令，Commander 的流式 API 完美适配。

**关键模式**:
```typescript
const program = new Command();
program
  .name('lifekit')
  .description('LifeKit 环境初始化工具')
  .version('1.0.0')
  .action(initCommand);
await program.parseAsync(process.argv);
```

**被否决方案**:
- **Yargs**: 依赖更多，无优于 Commander 之处
- **Oclif**: 为 50+ 命令设计，严重过度工程
- **Citty**: 未到 1.0，API 稳定性无保障

---

## 领域 2：交互式引导 — @inquirer/prompts

**决策**: @inquirer/prompts v4+
**理由**: 原生 async/await、模块化导入（tree-shakeable）、TypeScript
类型完善。支持 input/select/confirm/checkbox/editor 等提示类型。

**LifeKit 初始化使用的提示类型**:
- `input` — 愿景描述、约束条目、导师姓名等文本输入
- `editor` — 长文本输入（负面愿景/正面愿景的详细描述）
- `select` — 语言选择、webhook 类型选择
- `confirm` — 模块完成确认、webhook 配置确认
- `checkbox` — 约束类别选择

**关键模式**: 顺序链式调用，天然支持条件分支和中断恢复。

**被否决方案**:
- **inquirer (legacy)**: 回调风格，不推荐
- **prompts**: 更轻量但功能较少
- **clack**: UI 更美观但社区较小

---

## 领域 3：Schema 验证 — zod

**决策**: zod v3+
**理由**: 宪法原则 IV 直接引用。零依赖、最佳 TypeScript 推断
（`z.infer<typeof Schema>`）。用于验证 config.yml 内容和初始化
引导的用户输入。

**LifeKit 验证场景**:
- config.yml 结构验证（语言、数据目录、webhook 配置）
- 初始化引导输入验证（非空、格式正确）
- 未来 Agent 指令文件也可在文档中引用 schema 定义

**被否决方案**:
- **io-ts**: fp-ts 依赖增加学习曲线
- **Valibot**: 生态较小
- **ArkType**: 年轻，生态小

---

## 领域 4：YAML 处理 — yaml

**决策**: yaml v2.3+
**理由**: 比 js-yaml 性能更好，支持注释保留，现代化维护。用于
读写 config.yml。

**LifeKit 使用场景**:
- `lifekit init` 创建 config.yml
- 读取 config.yml 获取数据目录路径等配置
- 未来可能的 `lifekit init --reconfigure`

**被否决方案**:
- **js-yaml**: 不保留注释，性能较低
- **yamljs**: 已停止维护

---

## 领域 5：文件操作 — fs-extra

**决策**: fs-extra v11+
**理由**: 补充 Node.js 原生 fs 的不足。`ensureDir`、`copy`、
`pathExists` 等方法在创建数据目录结构时高频使用。

**LifeKit 使用场景**:
- 创建嵌套目录结构（foundation/、daily/、reviews/ 等）
- 从模板目录复制 Agent 指令文件
- 检测已有初始化状态（pathExists）
- 原子性写入配置文件

**被否决方案**:
- **Node.js 原生 fs/promises**: 缺少 ensureDir 等便利方法

---

## 领域 6：测试框架 — Vitest

**决策**: Vitest v1+
**理由**: 原生 TypeScript/ESM 支持、快速执行、Jest 兼容 API。
宪法原则 III 要求 TDD。

**LifeKit 测试策略**:
- **单元测试**: mock @inquirer/prompts，测试 init 逻辑分支
- **集成测试**: temp 目录运行 init，验证生成的完整文件结构
- **契约测试**: 验证 config.yml schema、Markdown 模板内容正确性
- **快照测试**: Agent 指令文件内容的快照比对

**被否决方案**:
- **Jest + ts-jest**: ESM 支持不稳定，配置开销大
- **node:test**: 功能有限

---

## 领域 7：Agent 指令文件模式（speckit 参考）

**决策**: 复制 speckit 的 `.claude/commands/*.md` 模式

**speckit 模式分析**:
- **文件命名**: `speckit.[command-name].md`
- **结构**: YAML frontmatter（`description` + `handoffs`）+ Markdown 正文
- **handoffs**: 定义命令间流转（label, agent, prompt, send）
- **$ARGUMENTS**: 用户输入通过变量替换注入
- **生成方式**: speckit 是静态提交的；LifeKit 由 init 从模板复制

**LifeKit 指令文件列表**:

| 文件 | 用途 | handoffs |
|------|------|----------|
| `lifekit.daily.md` | 每日杠杆任务、热情块、日志、质询 | → review, capture |
| `lifekit.review.md` | 周/月/年回顾，两周规则 | → summary, daily |
| `lifekit.capture.md` | 快速灵感记录 | → daily |
| `lifekit.summary.md` | AI 进度总结、偏差检测 | → review |
| `lifekit.remind.md` | 查看提醒、被动接受信息 | → daily |
| `lifekit.config.md` | 配置管理 | — |

**指令文件内容要素**:
1. YAML frontmatter（description, handoffs）
2. 命令用途说明
3. 数据文件路径定义（从 config.yml 读取 data_dir）
4. 执行步骤（Agent 要做什么）
5. 输出格式规范
6. 约束和注意事项

---

## 领域 8：Webhook 推送脚本

**决策**: init 时生成独立 bash 脚本 (`lifekit-push.sh`)

**飞书 Webhook**:
- URL: `https://open.feishu.cn/open-apis/bot/v2/hook/{WEBHOOK_ID}`
- 无需 token header（基础模式）
- 限流：100 次/分钟
- 消息格式：`{"msg_type": "text", "content": {"text": "..."}}`

**Telegram Bot API**:
- URL: `https://api.telegram.org/bot{TOKEN}/sendMessage`
- 参数：`chat_id` + `text` + `parse_mode`
- 限流：1 条/秒/单聊

**脚本设计**:
- 使用 `curl -fsSL --max-time 10`
- 指数退避重试（429 处理）
- 从 config.yml 用 grep 提取 webhook 配置
- 从 `reminders/pending.md` 读取待推送提醒
- 推送结果记录到 `reminders/push-log.md`
- `chmod 755` 可执行权限

---

## 领域 9：模板嵌入策略

**决策**: templates/ 目录随 npm 包发布，init 时用 fs-extra 复制

**目录结构**:
```
templates/
├── commands/              # Agent 指令文件模板
│   ├── lifekit.daily.md
│   ├── lifekit.review.md
│   ├── lifekit.capture.md
│   ├── lifekit.summary.md
│   ├── lifekit.remind.md
│   └── lifekit.config.md
├── data/                  # 数据目录结构模板
│   ├── foundation/
│   │   ├── anti-vision.md
│   │   ├── vision.md
│   │   ├── constraints.md
│   │   ├── goals.md
│   │   └── mentors.md
│   ├── daily/             # (空目录)
│   ├── reviews/           # (空目录)
│   ├── projects/          # (空目录)
│   └── reminders/
│       └── pending.md
├── config.yml             # 配置模板
└── scripts/
    └── lifekit-push.sh    # Webhook 推送脚本模板
```

**变量替换**: 模板中使用 `{{variableName}}` 占位符，init 时替换为
用户输入值。

**package.json files 字段**:
```json
{
  "files": ["dist", "templates"]
}
```

**被否决方案**:
- **copy-template-dir**: 增加额外依赖，fs-extra 足够
- **TypeScript 内嵌字符串**: 难以维护

---

## 领域 10：不再需要的依赖

由于架构变更（CLI 仅做 init，日常操作由 Agent 完成），以下依赖
不再需要：

| 依赖 | 原用途 | 不再需要的原因 |
|------|--------|---------------|
| unified/remark | Markdown AST 解析/变换 | CLI 不解析 Markdown，仅创建模板文件 |
| remark-gfm | GFM 复选框支持 | Agent 直接用文件工具读写 Markdown |
| gray-matter | Frontmatter 提取 | CLI 不读取已有 Markdown 文件 |
| @anthropic-ai/sdk | AI 模型调用 | Agent 自带模型能力 |
| 内置 fetch | Webhook HTTP | bash 脚本用 curl 完成 |

---

## 决策汇总

| 领域 | 决策 | 生产依赖 | 核心理由 |
|------|------|---------|---------|
| CLI 框架 | Commander.js | 1 | 零依赖，单命令最简方案 |
| 交互式引导 | @inquirer/prompts | 1 | async/await，TypeScript 原生 |
| Schema 验证 | zod | 1 | 宪法引用，最佳 TS 推断 |
| YAML 处理 | yaml | 1 | 注释保留，高性能 |
| 文件操作 | fs-extra | 1 | ensureDir 等便利方法 |
| 测试 | Vitest | 0（devDep） | 原生 TS/ESM，快速 |

**生产依赖总数：5 个**（commander, @inquirer/prompts, zod, yaml, fs-extra）

较前一版减少 ~3-4 个依赖（remark 生态、@anthropic-ai/sdk），完全对齐
宪法原则 V（简洁性与 YAGNI）。
