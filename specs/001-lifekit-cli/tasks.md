# Tasks: LifeKit CLI v2 — Init Redesign

**Input**: Design documents from `/specs/001-lifekit-cli/`
**Prerequisites**: plan.md (v2), spec.md, research.md (v2), data-model.md (v2), contracts/ (init.md v2, init-agent.md)

**Note**: v2 iteration on existing v1 codebase (66 passing tests, commit `b4e8b30`). All v1 tasks are complete. This file covers only the v2 changes: move interactive guidance from CLI to Agent command `/lifekit.init`.

**Tests**: Included — v1 has existing test coverage that must be updated for v2 behavior.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to

---

## Phase 1: Setup (Dependency & Configuration Changes)

**Purpose**: Remove deprecated dependency, update project configuration for v2

- [X] T001 [P] Remove `@inquirer/prompts` from `package.json` dependencies and run `npm install` to update lockfile
- [X] T002 [P] Remove `--resume` and `--module` options from Commander definition in `src/bin/lifekit.ts`; add `--language <code>` option; pass `language` to `initCommand`; update description to reference `/lifekit.init`

**Checkpoint**: Project compiles without `@inquirer/prompts`. CLI accepts new flag signature: `lifekit init [--data-dir <path>] [--language <code>] [--json]`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: No blocking foundational changes required for v2

The existing models (`src/models/`), services (`src/services/scaffold.ts`, `src/services/webhook.ts`), and lib modules (`src/lib/`) are unchanged. The `FOUNDATION_MODULES` array in `src/models/foundation.ts` retains `mentors` — mentors are optional, not removed from the data model.

**Checkpoint**: Foundation unchanged — user story implementation can begin.

---

## Phase 3: User Story 1 — 生命系统初始化 v2 (Priority: P1)

**Goal**: CLI becomes zero-interaction scaffolding tool; new Agent command `/lifekit.init` implements three-stage psychological excavation per `contracts/init-agent.md`.

**Independent Test**: Run `lifekit init --data-dir /tmp/test`, verify: (1) directory structure created, (2) 7 Agent commands in `.claude/commands/`, (3) valid `config.yml`, (4) `foundation/` dir exists but empty, (5) no interactive prompts. Verify `lifekit.init.md` content matches contract.

### Tests for User Story 1

> **NOTE: Update existing tests to match v2 behavior. Tests should FAIL before implementation changes.**

- [X] T003 [P] [US1] Update `tests/integration/init.test.ts`: rewrite "full init flow" test — remove `copyFoundationTemplates` step and all foundation content assertions (`anti_vision_content`, `vision_*`, `constraints_content`, `goals_*`, `mentors_content` variables), remove foundation file existence checks (5 files), verify 7 Agent commands (was 6, add `lifekit.init.md`), add assertion that `foundation/` dir exists but contains no files, keep config.yml/reminders/directory structure assertions unchanged
- [X] T004 [P] [US1] Update `tests/contract/commands.test.ts`: add `'lifekit.init.md'` to `expectedFiles` array, change existence assertion description from "all 6" to "all 7", add snapshot test block for `lifekit.init.md`
- [X] T005 [P] [US1] Update `tests/unit/services/template.test.ts`: remove `copyFoundationTemplates` describe block (function will be removed from template service); keep `replaceVariables` and `copyAgentCommands` tests unchanged

### Implementation for User Story 1

- [X] T006 [US1] Rewrite `src/commands/init.ts` as zero-interaction command per `contracts/init.md`: remove all `@inquirer/prompts` imports and all interactive functions (`guideAntiVision`, `guideVision`, `guideConstraints`, `guideGoals`, `guideMentors`, `guideModule`, `isModuleComplete`, `addHistoryVersion`); remove `MODULE_LABELS` constant; update `InitOptions` interface (remove `resume`/`module`, add `language`); update `InitResult` type (remove `modules`/`webhook_script_generated`); implement new flow: (1) detect language from `--language` flag or `$LANG`/`$LC_ALL` env or default `en`, (2) check if config.yml exists for re-run detection, (3) create data directories via `createDataDirectories`, (4) generate config.yml via `copyConfigTemplate`, (5) copy reminders template, (6) copy 7 Agent commands, (7) output success message with `/lifekit.init` prompt; support `--json` flag with JSON output per contract
- [X] T007 [US1] Update `src/services/template.ts`: remove `copyFoundationTemplates` function export; remove unused `readdirSync` import if no longer needed; keep `replaceVariables`, `getTemplatesDir`, `copyAgentCommands`, `copyConfigTemplate`, `copyRemindersTemplate` unchanged
- [X] T008 [US1] Create `templates/commands/lifekit.init.md` — three-stage psychological excavation Agent command per `contracts/init-agent.md`: YAML frontmatter (`description: "三阶段心理挖掘引导 — 建立主权系统基础"`), opening section (30-min commitment warning verbatim, language detection from config.yml), Stage 1 "黑暗之井" (Anti-Vision): intro text verbatim + 4 backbone questions (容忍度检查, 行为真相, 轨迹模拟, 终局成本) + follow-up rules (0-1 per question) + write `foundation/anti-vision.md` format, Stage 2 "身份蜕皮" (Constraints): intro text verbatim + 3 backbone questions (身份剥离, 保护机制, 硬性边界) + write `foundation/constraints.md` format, Stage 3 "黎明曙光" (Vision + Goals): intro text verbatim + 3 backbone questions (三秒钟魔法, 新身份宣言, 第一步杠杆) + write `foundation/vision.md` and `foundation/goals.md` format, stage resume logic (check foundation file existence), skip protection warning verbatim, style guide (Socratic, concise, no over-praise), handoff message to `/lifekit.daily`
- [X] T009 [US1] Delete 5 foundation template files and directory: remove `templates/data/foundation/anti-vision.md`, `templates/data/foundation/vision.md`, `templates/data/foundation/constraints.md`, `templates/data/foundation/goals.md`, `templates/data/foundation/mentors.md`, and the `templates/data/foundation/` directory
- [X] T010 [US1] Add repeated-run detection in `src/commands/init.ts`: if `config.yml` already exists at `dataDir`, output message that environment is already initialized, check if any foundation files are missing and suggest running `/lifekit.init` to complete psychological excavation, do not overwrite existing data; in `--json` mode output `{"status": "already_initialized", ...}`

**Checkpoint**: `lifekit init` runs zero-interaction, creates dirs + config + 7 Agent commands. `lifekit.init.md` contains full three-stage excavation script. All v2 tests pass.

---

## Phase 4: Agent Command Template Updates (Priority: P2-P5)

**Goal**: Update existing 6 Agent command templates to reference `/lifekit.init` for initialization check instead of CLI `lifekit init`.

**Independent Test**: Read each template file, verify init check message references `/lifekit.init` (Agent command) for foundation completion, not CLI `lifekit init`.

- [X] T011 [P] [US2] Update `templates/commands/lifekit.daily.md`: change initialization check message to reference `/lifekit.init` for foundation file completion
- [X] T012 [P] [US3] Update `templates/commands/lifekit.review.md`: same init check update — reference `/lifekit.init`
- [X] T013 [P] [US2] Update `templates/commands/lifekit.capture.md`: same init check update — reference `/lifekit.init`
- [X] T014 [P] [US5] Update `templates/commands/lifekit.summary.md`: same init check update — reference `/lifekit.init`
- [X] T015 [P] [US4] Update `templates/commands/lifekit.remind.md`: same init check update — reference `/lifekit.init`
- [X] T016 [P] [US2] Update `templates/commands/lifekit.config.md`: same init check update — reference `/lifekit.init`

**Checkpoint**: All 7 Agent command templates consistent. Init check messages reference `/lifekit.init`.

---

## Phase 5: Polish & Cross-Cutting Concerns

**Purpose**: Snapshot regeneration, full validation, build verification

- [X] T017 Delete stale snapshot file `tests/contract/__snapshots__/commands.test.ts.snap` (contains v1 snapshots for 6 commands); snapshots will be regenerated on next test run with 7 commands including `lifekit.init.md`
- [X] T018 Run full test suite `npm test` — verify all unit, integration, and contract tests pass with v2 changes
- [X] T019 Build project `npm run build` — verify TypeScript compilation succeeds without any `@inquirer/prompts` type references
- [X] T020 Manual validation: run `node dist/bin/lifekit.js init --data-dir /tmp/lifekit-v2-test --language zh-CN` — verify zero-interaction execution, check `.claude/commands/` contains 7 `.md` files including `lifekit.init.md`, verify `foundation/` dir is empty, verify `config.yml` has `language: zh-CN`
- [X] T021 Run quickstart.md validation: verify documented v2 commands (`lifekit init`, `lifekit init --language zh-CN`, `lifekit init --data-dir ~/my-lifekit`, `lifekit init --json`) match actual CLI behavior

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: No work needed
- **US1 (Phase 3)**: Depends on Phase 1 completion (need @inquirer/prompts removed first)
- **Agent Updates (Phase 4)**: Can run in parallel with Phase 3 (different template files)
- **Polish (Phase 5)**: Depends on Phase 3 and Phase 4 completion

### Within Phase 3 (US1)

```
T003, T004, T005 (parallel — update test files)
    ↓
T006 (core: rewrite src/commands/init.ts — zero-interaction)
    ↓
T007 (depends on T006: remove copyFoundationTemplates from src/services/template.ts)
    ↓
T008 (independent: create templates/commands/lifekit.init.md — can start after Phase 1)
    ↓
T009 (after T006+T007: delete templates/data/foundation/ — safe once code no longer references them)
    ↓
T010 (after T006: add repeated-run detection logic)
```

Note: T008 (create `lifekit.init.md`) is independent of T006/T007 and can be done in parallel.

### Parallel Opportunities

- **Phase 1**: T001, T002 (different files: package.json vs src/bin/lifekit.ts)
- **Phase 3 Tests**: T003, T004, T005 (different test files)
- **Phase 3 + Phase 4**: T008 can parallelize with T006/T007; T011-T016 can parallelize with all of Phase 3
- **Phase 4**: T011, T012, T013, T014, T015, T016 (all different template files)

---

## Implementation Strategy

### Recommended Order (Single Developer)

1. **Phase 1**: T001 + T002 (parallel) — remove dep, update CLI flags
2. **Phase 3 Tests**: T003 + T004 + T005 (parallel) — update tests to expect v2 behavior (tests fail)
3. **Phase 3 Core**: T006 → T007 — rewrite init.ts, clean template.ts
4. **Phase 3 New**: T008 — create `lifekit.init.md` (~400 lines, largest single task)
5. **Phase 3 Cleanup**: T009 → T010 — delete old templates, add re-run guard
6. **Phase 4**: T011-T016 (parallel) — update 6 Agent command templates
7. **Phase 5**: T017 → T018 → T019 → T020 → T021 — validate everything

### Total: 21 tasks across 5 phases (Phase 2 has no tasks)

---

## Notes

- v1 commit `b4e8b30` is the baseline; all changes are incremental on existing codebase
- `lifekit.init.md` is the largest new artifact (~400 lines) — three-stage excavation per `contracts/init-agent.md`
- Foundation files are now Agent-created during `/lifekit.init` dialogue, not CLI template-copied
- `src/models/foundation.ts` is intentionally NOT modified — mentors remain in data model as optional
- Production dependencies: 5 → 4 (remove `@inquirer/prompts`)
- Agent commands: 6 → 7 (add `lifekit.init.md`)
- Existing tests for `src/models/`, `src/lib/`, `src/services/scaffold.ts`, `src/services/webhook.ts` remain unchanged
- Commit after each task or logical group
