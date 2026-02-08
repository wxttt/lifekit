# Implementation Plan: LifeKit CLI

**Branch**: `001-lifekit-cli` | **Date**: 2026-02-07 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-lifekit-cli/spec.md`

## Summary

LifeKit 是一个基于 Dan Koe "一年修复人生"框架的环境配置工具。
架构分为两层：(1) TypeScript CLI 层仅负责 `lifekit init` 交互式
初始化——创建数据目录、生成 Agent 指令文件和配置；(2) Agent 指令层
（`.claude/commands/lifekit.*.md`）由 AI Agent 执行所有日常事务。

技术选型：Commander.js（CLI）、@inquirer/prompts（交互引导）、
zod（schema 验证）、yaml（配置）、fs-extra（文件操作）、Vitest（测试）。
生产依赖仅 5 个。

## Technical Context

**Language/Version**: TypeScript 5.x, Node.js 20+ (LTS)
**Primary Dependencies**: commander, @inquirer/prompts, zod, yaml, fs-extra
**Storage**: Markdown files with YAML frontmatter (local filesystem)
**Testing**: Vitest 1+
**Target Platform**: macOS / Linux (terminal CLI + AI Agent environment)
**Project Type**: Single project (init CLI + Agent command templates)
**Performance Goals**: Init 完成 < 5s（不含用户交互时间）
**Constraints**: 生产依赖 ≤ 5 个；CLI 仅暴露 init 命令
**Scale/Scope**: 单用户本地工具；6 个 Agent 指令文件；1 个 bash 推送脚本

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### I. Library-First Architecture — PASS

CLI init 模块独立可导入。核心逻辑拆分为：
- `models/` — zod schema 定义（config, foundation entities）
- `services/scaffold.ts` — 目录创建和模板复制
- `services/template.ts` — 变量替换引擎
- `services/webhook.ts` — 推送脚本生成
- `lib/yaml.ts` — YAML 读写工具

每个模块独立可测试，不依赖完整应用上下文。

### II. CLI Interface Contract — PASS (with justification)

`lifekit init` 命令遵循 CLI 契约：
- stdin/stdout/stderr 文本 I/O
- `--json` 支持（输出初始化结果的 JSON）
- `--help` 自动生成
- 退出码 POSIX 约定（0=成功, 1=错误, 2=前置条件失败）

**注意**：日常操作功能（daily, review, summary 等）不通过 CLI
暴露，而是通过 Agent 指令文件暴露。这是架构设计决策（FR-018），
不违反本原则——CLI 层的功能（init）完整遵循 CLI 契约。Agent 指令
文件是另一种接口形态，不在 CLI 契约范围内。

### III. Test-First Development — PASS

TDD 流程适用于所有 CLI 层代码：
- init 命令的引导流程（mock prompts）
- 目录结构创建验证
- 模板变量替换正确性
- config.yml schema 验证
- Agent 指令文件生成完整性（快照测试）
- webhook 推送脚本生成

### IV. Type Safety and Contracts — PASS

- TypeScript strict mode 启用
- zod schema 验证所有系统边界输入（config.yml, 用户输入）
- 公共 API 使用显式 TypeScript 接口
- `z.infer<typeof Schema>` 自动推导类型

### V. Simplicity and YAGNI — PASS

- 5 个生产依赖（较前一版减少 ~3-4 个）
- CLI 仅一个命令（init），无多余子命令
- 不解析 Markdown（Agent 负责）
- 不调用 AI API（Agent 自带）
- 不发 HTTP 请求（bash 脚本 curl）
- 模板文件直接复制，无复杂模板引擎

## Project Structure

### Documentation (this feature)

```text
specs/001-lifekit-cli/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output (Agent command contracts)
└── tasks.md             # Phase 2 output (/speckit.tasks)
```

### Source Code (repository root)

```text
src/
├── bin/
│   └── lifekit.ts              # CLI 入口（shebang + Commander）
├── commands/
│   └── init.ts                 # init 命令处理器（引导流程编排）
├── models/
│   ├── config.ts               # config.yml zod schema
│   └── foundation.ts           # Foundation 实体 schema（验证用）
├── services/
│   ├── scaffold.ts             # 数据目录结构创建
│   ├── template.ts             # 模板文件复制 + 变量替换
│   └── webhook.ts              # 推送脚本生成
├── lib/
│   ├── yaml.ts                 # YAML 读写工具
│   └── paths.ts                # 路径解析工具
└── index.ts                    # 公共 API 入口

templates/
├── commands/                   # Agent 指令文件模板
│   ├── lifekit.daily.md
│   ├── lifekit.review.md
│   ├── lifekit.capture.md
│   ├── lifekit.summary.md
│   ├── lifekit.remind.md
│   └── lifekit.config.md
├── data/                       # 数据目录结构模板
│   ├── foundation/
│   │   ├── anti-vision.md
│   │   ├── vision.md
│   │   ├── constraints.md
│   │   ├── goals.md
│   │   └── mentors.md
│   ├── daily/
│   ├── reviews/
│   ├── projects/
│   └── reminders/
│       └── pending.md
├── config.yml                  # 配置文件模板
└── scripts/
    └── lifekit-push.sh         # Webhook 推送脚本模板

tests/
├── unit/
│   ├── models/
│   │   ├── config.test.ts
│   │   └── foundation.test.ts
│   ├── services/
│   │   ├── scaffold.test.ts
│   │   ├── template.test.ts
│   │   └── webhook.test.ts
│   └── lib/
│       ├── yaml.test.ts
│       └── paths.test.ts
├── integration/
│   └── init.test.ts            # 完整 init 流程测试
└── contract/
    ├── config-schema.test.ts   # config.yml schema 契约测试
    └── commands.test.ts        # Agent 指令文件内容快照测试
```

**Structure Decision**: 单项目结构。CLI 代码在 `src/`，模板文件
在 `templates/`（随 npm 包发布），测试在 `tests/`。遵循
Library-First 原则，每个 `services/` 和 `lib/` 模块独立可测试。

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| Agent 指令文件不遵循 CLI 契约 | 架构设计：日常操作由 Agent 执行而非 CLI（FR-018） | 将所有功能做成 CLI 命令会导致无法使用 Agent 自带 AI 能力，违背用户明确需求 |
