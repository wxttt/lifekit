# Tasks: LifeKit CLI

**Input**: Design documents from `/specs/001-lifekit-cli/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: Included per Constitution Principle III (Test-First Development).

**Organization**: Tasks grouped by user story. US1 (init CLI) contains all TypeScript code. US2-US5 deliver Agent command template content (Markdown instruction files).

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization, TypeScript/Vitest configuration, dependency installation

- [x] T001 Create project directory structure per plan.md: `src/bin/`, `src/commands/`, `src/models/`, `src/services/`, `src/lib/`, `templates/commands/`, `templates/data/foundation/`, `templates/data/daily/`, `templates/data/reviews/`, `templates/data/projects/`, `templates/data/reminders/`, `templates/scripts/`, `tests/unit/models/`, `tests/unit/services/`, `tests/unit/lib/`, `tests/integration/`, `tests/contract/`
- [x] T002 Initialize npm project with `package.json`: name `lifekit`, `bin` entry `dist/bin/lifekit.js`, production deps (commander, @inquirer/prompts, zod, yaml, fs-extra), dev deps (typescript, vitest, tsx, @types/fs-extra, @types/node), `files` field includes `dist/` and `templates/`
- [x] T003 [P] Configure TypeScript in `tsconfig.json`: strict mode enabled, ESM module output, Node20+ target, `outDir: dist/`, include `src/`
- [x] T004 [P] Configure Vitest in `vitest.config.ts` and add npm scripts in `package.json`: `build`, `test`, `dev` (tsx watch mode)

**Checkpoint**: Project compiles (`tsc --noEmit`) and `vitest run` executes with zero tests

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core models and utilities that ALL user stories depend on

**CRITICAL**: No user story work can begin until this phase is complete

- [x] T005 [P] Implement ConfigSchema zod model in `src/models/config.ts` per data-model.md: language, data_dir, webhook (enabled, url, type), reminder (quiet_hours, frequency), agent (platform, commands_dir) with defaults
- [x] T006 [P] Implement Foundation entity schemas in `src/models/foundation.ts` per data-model.md: AntiVisionSchema, VisionSchema, ConstraintSchema, GoalHierarchySchema, MentorSchema — frontmatter-only validation (created, updated, module literal fields)
- [x] T007 [P] Implement YAML read/write utility in `src/lib/yaml.ts`: `readYaml<T>(path, schema)` with zod parse, `writeYaml(path, data)` using yaml package
- [x] T008 [P] Implement path resolution utility in `src/lib/paths.ts`: `expandHome(path)` replaces `~`, `resolveDataDir(configPath)`, `getFoundationPath(dataDir, module)`, `getDailyPath(dataDir, date)`
- [x] T009 Create public API entry in `src/index.ts`: re-export models, services, and lib modules

**Checkpoint**: Foundation ready — user story implementation can now begin

---

## Phase 3: User Story 1 — 生命系统初始化 (Priority: P1) MVP

**Goal**: `lifekit init` interactive CLI that creates data directory, guides user through 5 foundation modules, generates Agent command files, config, and optional webhook push script.

**Independent Test**: Run `lifekit init` in temp directory, verify all expected files created with valid content.

### Tests for User Story 1

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [x] T010 [P] [US1] Unit tests for config model in `tests/unit/models/config.test.ts`: valid config accepted, invalid webhook URL rejected, unknown platform rejected, defaults applied correctly
- [x] T011 [P] [US1] Unit tests for foundation model in `tests/unit/models/foundation.test.ts`: each schema accepts valid frontmatter, rejects missing/wrong fields
- [x] T012 [P] [US1] Unit tests for yaml utility in `tests/unit/lib/yaml.test.ts`: readYaml parses valid YAML with schema validation, writeYaml produces parseable output, round-trip preserves data
- [x] T013 [P] [US1] Unit tests for paths utility in `tests/unit/lib/paths.test.ts`: expandHome replaces `~`, getFoundationPath returns correct subpath per module name
- [x] T014 [P] [US1] Unit tests for scaffold service in `tests/unit/services/scaffold.test.ts`: creates all expected subdirectories (foundation/, daily/, reviews/weekly/, reviews/monthly/, reviews/yearly/, projects/, reminders/), idempotent on re-run
- [x] T015 [P] [US1] Unit tests for template service in `tests/unit/services/template.test.ts`: copies template files to target, replaces `{{var}}` placeholders with provided values, preserves directory structure
- [x] T016 [P] [US1] Unit tests for webhook service in `tests/unit/services/webhook.test.ts`: generates executable push script with correct webhook URL/type, skips generation when webhook disabled
- [x] T017 [P] [US1] Contract test for config schema in `tests/contract/config-schema.test.ts`: validate `templates/config.yml` template matches ConfigSchema after variable substitution
- [x] T018 [P] [US1] Contract test for Agent command files in `tests/contract/commands.test.ts`: snapshot test all 6 files in `templates/commands/`, verify each has YAML frontmatter with `description` field
- [x] T019 [US1] Integration test for full init flow in `tests/integration/init.test.ts`: mock @inquirer/prompts responses, run init in temp directory, verify foundation/*.md files (5), config.yml, .claude/commands/lifekit.*.md files (6), directory structure (daily/, reviews/, projects/, reminders/)

### Implementation for User Story 1

- [x] T020 [P] [US1] Create foundation data template files in `templates/data/foundation/`: anti-vision.md, vision.md, constraints.md, goals.md, mentors.md — each with YAML frontmatter (`created: {{date}}`, `updated: {{date}}`, `module: <name>`) and Markdown section headers per data-model.md entity definitions
- [x] T021 [P] [US1] Create config template in `templates/config.yml`: full ConfigSchema structure with `{{language}}` and `{{data_dir}}` placeholders, webhook disabled by default, all reminder frequencies enabled
- [x] T022 [P] [US1] Create reminders template in `templates/data/reminders/pending.md`: frontmatter with `last_checked` placeholder, empty action and passive acceptance sections per data-model.md Reminder entity
- [x] T023 [P] [US1] Create push script template in `templates/scripts/lifekit-push.sh`: bash script with `{{webhook_url}}` and `{{webhook_type}}` placeholders, grep config.yml for settings, grep pending.md for unchecked reminders, curl POST (feishu JSON format and telegram sendMessage format), exponential backoff on 429, log results to push-log.md, chmod 755
- [x] T024 [US1] Implement scaffold service in `src/services/scaffold.ts`: `createDataDirectories(dataDir)` using fs-extra ensureDir for all subdirectories per data-model.md directory layout
- [x] T025 [US1] Implement template service in `src/services/template.ts`: `copyAgentCommands(templateDir, targetDir)` copies 6 command .md files, `copyFoundationTemplates(templateDir, dataDir, vars)` copies and substitutes foundation templates, `replaceVariables(content, vars)` for `{{key}}` substitution
- [x] T026 [US1] Implement webhook service in `src/services/webhook.ts`: `generatePushScript(templateDir, dataDir, webhookConfig)` copies lifekit-push.sh template, substitutes webhook URL/type, sets executable permission
- [x] T027 [US1] Implement init command handler in `src/commands/init.ts`: interactive flow using @inquirer/prompts — (1) language select, (2) create data dir + config.yml, (3) guide 5 foundation modules sequentially (anti-vision via editor, vision via editor, constraints via input loop, goals via editor, mentors via input loop), (4) webhook config (confirm → url/type input), (5) call scaffold/template/webhook services, (6) copy Agent commands to `.claude/commands/`, (7) `--resume` flag: detect existing foundation files and skip completed modules, (8) `--module` flag: update single module with history preservation per FR-017, (9) `--json` flag: JSON output
- [x] T028 [US1] Create CLI entry point in `src/bin/lifekit.ts`: `#!/usr/bin/env node`, Commander program with name `lifekit`, version from package.json, init as default action, options: --resume, --module, --json, --data-dir
- [x] T029 [US1] Create skeleton Agent command template files in `templates/commands/`: lifekit.daily.md, lifekit.review.md, lifekit.capture.md, lifekit.summary.md, lifekit.remind.md, lifekit.config.md — each with valid YAML frontmatter (description + handoffs per research.md speckit pattern) and placeholder body text (full content authored in US2-US5)

**Checkpoint**: `lifekit init` runs end-to-end. All foundation files, config, Agent commands, and push script generated correctly. US1 fully functional and testable.

---

## Phase 4: User Story 2 — 每日杠杆任务管理 (Priority: P2)

**Goal**: Full Agent command template content for `/lifekit.daily` and `/lifekit.capture`, enabling daily lever task management, enthusiasm tracking, journaling, and quick capture.

**Independent Test**: After init, verify templates contain complete Agent instructions per contracts/daily.md and contracts/capture.md. Snapshot tests updated.

### Implementation for User Story 2

- [x] T030 [P] [US2] Author full content for `templates/commands/lifekit.daily.md` per contracts/daily.md: YAML frontmatter (description, handoffs to capture + review), Agent instructions — read config.yml for data_dir/language, check foundation/ exists, create/read daily/YYYY-MM-DD.md, lever task CRUD (1-3 tasks, GFM checkboxes, first-task-first rule FR-004), enthusiasm block recording (topic + duration + optional project), self-inquiry (curated prompts referencing vision/constraints), data file paths table, output format, frontmatter schema (date, lever_count, completed, enthusiasm_minutes)
- [x] T031 [P] [US2] Author full content for `templates/commands/lifekit.capture.md` per contracts/capture.md: YAML frontmatter (description, handoffs to daily), Agent instructions — read config.yml, check foundation/ exists, auto-create daily file if missing (minimal structure), append `$ARGUMENTS` text to `## 日志` as `### 灵感捕获 HH:mm`, zero-friction (no prompts, no confirmation), confirm success
- [x] T032 [US2] Update snapshot tests in `tests/contract/commands.test.ts` for lifekit.daily.md and lifekit.capture.md with full content

**Checkpoint**: `/lifekit.daily` and `/lifekit.capture` Agent commands fully instructed. Snapshot tests pass.

---

## Phase 5: User Story 3 — 周期性回顾与校准 (Priority: P3)

**Goal**: Full Agent command template content for `/lifekit.review`, enabling weekly/monthly/yearly review cycles with two-week rule, milestone tracking, and goal reassessment.

**Independent Test**: After init, verify template contains complete Agent instructions per contracts/review.md. Snapshot test updated.

### Implementation for User Story 3

- [x] T033 [US3] Author full content for `templates/commands/lifekit.review.md` per contracts/review.md: YAML frontmatter (description, handoffs to summary + daily), Agent instructions — (weekly) read 7 daily files, aggregate metrics (lever completion rate, enthusiasm minutes, journal count), compare with previous week review, execute two-week rule FR-008 (consecutive 2-week zero progress → flag + suggest adjustment), create reviews/weekly/YYYY-WNN.md, attach passive acceptance FR-012; (monthly) aggregate weekly reviews, read projects/, calculate milestone completion %, flag upcoming deadlines, guide next month project definition FR-009, create reviews/monthly/YYYY-MM.md; (yearly) aggregate monthly reviews, read foundation/, vision evolution summary, completed projects showcase, guide goal hierarchy reassessment FR-010, create reviews/yearly/YYYY.md; data file paths table, review frontmatter schema per data-model.md
- [x] T034 [US3] Update snapshot test in `tests/contract/commands.test.ts` for lifekit.review.md with full content

**Checkpoint**: `/lifekit.review weekly|monthly|yearly` Agent command fully instructed. Snapshot test passes.

---

## Phase 6: User Story 4 — 智能提醒与被动接受 (Priority: P4)

**Goal**: Full Agent command template content for `/lifekit.remind` and `/lifekit.config`, enabling reminder management, passive acceptance delivery, and configuration viewing/editing.

**Independent Test**: After init, verify templates contain complete Agent instructions per contracts/remind.md and contracts/config.md. Snapshot tests updated.

### Implementation for User Story 4

- [x] T035 [P] [US4] Author full content for `templates/commands/lifekit.remind.md` per contracts/remind.md: YAML frontmatter (description, handoffs to daily), Agent instructions — read config.yml for data_dir + reminder config, check reminders/pending.md for queued reminders, generate new reminders (overdue lever tasks from recent daily files → action reminder, project milestones within 3 days from projects/ → project reminder, phase-matched passive acceptance FR-012: daily=emotional labor, weekly=feedback delay, monthly=failure signal value, yearly=vision evolution), display all pending reminders, append new reminders to pending.md, mark viewed as delivered, note that webhook push is handled separately by lifekit-push.sh
- [x] T036 [P] [US4] Author full content for `templates/commands/lifekit.config.md` per contracts/config.md: YAML frontmatter (description), Agent instructions — read config.yml, display all settings in structured format (language, data_dir, webhook.*, reminder.*, agent.*), modify config on user instruction (validate against ConfigSchema types/ranges), use Edit tool to update config.yml, confirm changes, configurable items table per contract
- [x] T037 [US4] Update snapshot tests in `tests/contract/commands.test.ts` for lifekit.remind.md and lifekit.config.md with full content

**Checkpoint**: `/lifekit.remind` and `/lifekit.config` Agent commands fully instructed. Snapshot tests pass.

---

## Phase 7: User Story 5 — 进度总结与偏差检测 (Priority: P5)

**Goal**: Full Agent command template content for `/lifekit.summary`, enabling AI-driven progress summarization, trend analysis, deviation detection, and corrective suggestions.

**Independent Test**: After init, verify template contains complete Agent instructions per contracts/summary.md. Snapshot test updated.

### Implementation for User Story 5

- [x] T038 [US5] Author full content for `templates/commands/lifekit.summary.md` per contracts/summary.md: YAML frontmatter (description, handoffs to review), Agent instructions — read config.yml, validate minimum 4 weeks of daily data (show current data count if insufficient), aggregate all activity data (daily/, reviews/, projects/, foundation/), AI analysis instructions: trend analysis (completion rate, enthusiasm time, journal activity over time), identify strongest/weakest areas, pattern insights, personalized suggestions; deviation detection FR-014: compare daily task patterns with foundation/vision.md keywords per dimension, check constraint compliance with foundation/constraints.md, detect vision-action inconsistency, cite specific vision statements and deviating tasks; corrective suggestions FR-015: present actionable corrections, user accepts → Agent uses Edit tool to update foundation/goal/constraint Markdown files, user rejects with reason → record reason and suppress similar alerts for configurable period; output format per contract (trends table, strongest/weakest areas, deviation report with citations, suggestion prompts)
- [x] T039 [US5] Update snapshot test in `tests/contract/commands.test.ts` for lifekit.summary.md with full content

**Checkpoint**: `/lifekit.summary` Agent command fully instructed with AI analysis, deviation detection, and correction flow. Snapshot test passes.

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Final validation, build verification, end-to-end flow check

- [x] T040 [P] Run full test suite and verify all passing: `npm test` — unit, integration, and contract tests green
- [x] T041 [P] Validate npm package build: `npm run build` succeeds, `npm pack` includes `dist/` and `templates/`, bin entry resolves correctly
- [x] T042 Run quickstart.md validation: execute full flow in clean temp directory — `lifekit init` (mocked prompts) → verify `~/.lifekit/` directory structure → verify `.claude/commands/lifekit.*.md` files (6) → verify `config.yml` valid → verify `lifekit-push.sh` generated (if webhook enabled)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: Depends on Setup — BLOCKS all user stories
- **US1 (Phase 3)**: Depends on Foundational — BLOCKS US2-US5 (init must exist to copy templates)
- **US2-US5 (Phases 4-7)**: All depend on US1 completion
  - Can proceed in parallel (each story edits different template files)
  - Or sequentially in priority order (P2 → P3 → P4 → P5)
- **Polish (Phase 8)**: Depends on all user stories being complete

### Within Each User Story

- Tests MUST be written and FAIL before implementation (TDD, Constitution III)
- Models before services (Phase 2 before Phase 3)
- Services before command handlers
- Template files can be created in parallel with services
- Story complete before moving to next priority

### Parallel Opportunities

- Setup: T003, T004 can run in parallel
- Foundational: T005, T006, T007, T008 can all run in parallel
- US1 tests: T010-T018 can all run in parallel
- US1 templates: T020-T023, T029 can all run in parallel
- US2: T030, T031 can run in parallel (different files)
- US4: T035, T036 can run in parallel (different files)
- Once US1 is complete, US2-US5 can all start in parallel
- Polish: T040, T041 can run in parallel

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL — blocks all stories)
3. Complete Phase 3: User Story 1 (init CLI + skeleton templates)
4. **STOP and VALIDATE**: Run `lifekit init`, verify all files created
5. Users get working init with basic Agent command files

### Incremental Delivery

1. Setup + Foundational → Foundation ready
2. US1 (init) → **MVP!** Working `lifekit init`
3. US2 (daily + capture templates) → `/lifekit.daily` and `/lifekit.capture` fully functional
4. US3 (review template) → `/lifekit.review` fully functional
5. US4 (remind + config templates) → `/lifekit.remind` and `/lifekit.config` fully functional
6. US5 (summary template) → `/lifekit.summary` fully functional
7. Polish → Package ready for `npm publish`

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- US1 is the only story with TypeScript code; US2-US5 author Agent instruction Markdown
- Agent command templates follow speckit pattern: YAML frontmatter (description + handoffs) + Markdown body
- Template variables use `{{variableName}}` format, replaced by template service during init
- All data files use Markdown with YAML frontmatter (human-readable, Git-trackable)
- Production dependencies: 5 (commander, @inquirer/prompts, zod, yaml, fs-extra)
- Commit after each task or logical group
