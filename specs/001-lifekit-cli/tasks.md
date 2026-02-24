# Tasks: LifeKit CLI v4

**Input**: Design documents from `/specs/001-lifekit-cli/`
**Prerequisites**: plan.md (v4), spec.md, research.md (v4), data-model.md (v4), contracts/ (init.md v4, init-agent.md v4)

**Note**: v4 iteration on existing v3 codebase (all v3 23 tasks complete, 71 passing tests). This file covers 5 incremental changes from `docs/clarify-experience-2.md` v4 clarifications: data_dir default change, webhook default enabled, `/life.init` webhook setup flow, push script Day 1/Day 2+ logic, and 22:00 daily reminder.

**Tests**: Included — v3 has existing test coverage that must be updated for v4 behavior.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to

---

## Phase 1: Config Defaults & Init Path Changes (US1 — 初始化)

**Purpose**: Change `data_dir` default from `~/.lifekit` to `.`, move config.yml to project root, store absolute path, enable webhook by default, add push script copy step.

- [X] T001 [P] [US1] Update config schema defaults in `src/models/config.ts`: change `data_dir` default from `'~/.lifekit'` to `'.'` (line 36: `z.string().default('~/.lifekit')` → `.default('.')`), change `WebhookConfigSchema.enabled` default from `false` to `true` (line 4: `z.boolean().default(false)` → `.default(true)`)
- [X] T002 [US1] Update init command in `src/commands/init.ts`: (1) change data_dir default from `'~/.lifekit'` to `'.'` in 4 locations (lines 41, 76, 101, 134), (2) move config.yml path from `join(dataDir, 'config.yml')` to `join(process.cwd(), 'config.yml')` (line 48 and re-run detection), (3) in `templateVars` line 101 and JSON output lines 76/134, use resolved absolute path `dataDir` instead of raw input `options.dataDir ?? '...'`, (4) add step 5: copy `life-push.sh` from `templates/scripts/` to `dataDir` using `copyPushScript()` from `webhook.ts` (or inline copy with variable replacement for `{{data_dir}}` and `{{config_dir}}`)
- [X] T003 [P] [US1] Update config template `templates/config.yml`: change `enabled: false` to `enabled: true` (line 4)
- [X] T004 [P] [US1] Update `src/lib/paths.ts` function `getConfigPath()` (line 36): change from `join(resolveDataDir(dataDir), 'config.yml')` to `join(process.cwd(), 'config.yml')` — config.yml is always at project root regardless of data_dir

**Checkpoint**: Config schema defaults updated. Init creates config.yml at project root with absolute data_dir path. Push script copied to data_dir. Webhook enabled by default.

---

## Phase 2: Push Script v4 Rewrite (US4 — 提醒)

**Purpose**: Add runtime config reading for webhook settings, Day 1/Day 2+ logic, ensure 22:00 reminder sends every day.

- [X] T005 [US4] Rewrite `templates/scripts/life-push.sh`: (1) replace baked-in `WEBHOOK_URL="{{webhook_url}}"` and `WEBHOOK_TYPE="{{webhook_type}}"` with runtime config.yml reading — add `{{config_dir}}` template variable for config.yml location, parse `webhook.url` and `webhook.type` from `$CONFIG_DIR/config.yml` at runtime using grep/awk (keep `DATA_DIR="{{data_dir}}"` baked in), (2) add Day 1/Day 2+ detection: check `$DATA_DIR/foundation/insight.md` existence (`IS_DAY1=true; if [[ -f "$INSIGHT_FILE" ]]; then IS_DAY1=false; fi`), (3) in `get_fixed_message()`: when `IS_DAY1=false` (Day 2+), return empty string for 11:00/13:30/15:15/17:00/19:30/21:00 (silent exit), keep 09:00 and 22:00 active every day regardless of mode, (4) update cron comment examples to use `{data_dir}/life-push.sh` placeholder instead of `~/.lifekit/life-push.sh`, (5) pass `IS_DAY1` to `get_fixed_message` as second parameter

**Checkpoint**: Push script reads webhook config from config.yml at runtime. Day 1 sends all 11 reminders. Day 2+ sends only 09:00 + 3 random + 22:00. Script works correctly even when webhook URL is empty at init time (exits with error, will work after Agent fills config).

---

## Phase 3: Agent Template Webhook Setup (US1 — 初始化)

**Purpose**: Add webhook configuration and cron guidance to `/life.init` template, update stale default references.

- [X] T006 [US1] Update `templates/commands/life.init.md`: (1) in 第一步 (line 17), change `data_dir` default comment from `~/.lifekit` to `.`（项目根目录）, (2) rename current "第八步：完成 Handoff" to "第九步：完成 Handoff", (3) insert new "第八步：Webhook 设置与脉动提醒配置" between 第七步 and 第九步 per `contracts/init-agent.md` v4, containing: step 8.1 — ask webhook type (feishu or telegram, provide platform-specific URL guide), step 8.2 — ask webhook URL, step 8.3 — use Edit tool to update `config.yml` webhook.type and webhook.url fields, step 8.4 — read `data_dir` from config.yml (absolute path), generate 11 cron entries per contract (8 fixed + 3 random, all using `{data_dir}/life-push.sh`), step 8.5 — display each cron entry with Chinese explanation of trigger time and content, step 8.6 — safety check: explain that these entries will call the push script at specified times, confirm user understands, step 8.7 — guide user to execute `crontab -e` or `(crontab -l 2>/dev/null; echo "...") | crontab -` in dialogue, step 8.8 — verify cron setup with `crontab -l | grep life-push`, (4) update 数据文件路径表 to add `config.yml | 写（webhook 配置）`

**Checkpoint**: `/life.init` template includes complete webhook setup flow after three-stage excavation. Cron entries match `contracts/init-agent.md` v4 specification.

---

## Phase 4: Bug Fix & Service Update

**Purpose**: Fix v3 rename oversight in webhook service.

- [X] T007 [P] Fix output filename in `src/services/webhook.ts` line 29: change `'lifekit-push.sh'` to `'life-push.sh'` (v3 rename T006 specified this change but current code still has old name). Also update function to support v4 template variables: replace `webhook_url` and `webhook_type` variable replacements with `config_dir` variable (pointing to project root where config.yml lives), since v4 push script reads webhook config from config.yml at runtime

**Checkpoint**: `generatePushScript` outputs `life-push.sh` with correct v4 template variables.

---

## Phase 5: Test Updates

**Purpose**: Update existing tests to match v4 defaults and behavior.

- [X] T008 [P] Update `tests/unit/models/config.test.ts`: (1) in "should apply correct default values" test (line 54), change `expect(result.data.data_dir).toBe('~/.lifekit')` → `expect(result.data.data_dir).toBe('.')` (line 73), (2) add new test: "should default webhook enabled to true" — parse minimal config without explicit `enabled` field, assert `result.data.webhook.enabled` is `true`, (3) update minimal config fixture (line 58): change `enabled: false` to remove explicit enabled (or set to `true`) so it tests the new default
- [X] T009 Update `tests/integration/init.test.ts`: (1) change config.yml creation path from `join(dataDir, 'config.yml')` to `join(tmpDir, 'config.yml')` (simulating project root), (2) update `copyConfigTemplate` call to write config to project root (tmpDir) instead of dataDir, (3) add assertion: parse config.yml and verify `data_dir` value is an absolute path (`expect(configData.data_dir).toMatch(/^\//)`), (4) add assertion: verify `configData.webhook.enabled` is `true`, (5) update test description from "v2 zero-interaction" to "v4 zero-interaction"
- [X] T010 [P] Update `tests/unit/services/webhook.test.ts`: (1) verify generated script filename is `life-push.sh` (add explicit filename assertion: `expect(files).toContain('life-push.sh')`), (2) update "should generate a script file" test to verify script contains `CONFIG_DIR` or config reading logic instead of baked-in webhook URL (since v4 reads config at runtime)

**Checkpoint**: All tests expect v4 defaults (data_dir=`.`, webhook.enabled=`true`, config at project root, push script named `life-push.sh` with runtime config reading).

---

## Phase 6: Validation

**Purpose**: Full validation, build, manual end-to-end check.

- [X] T011 Run full test suite `npm test` — verify all unit, integration, and contract tests pass with v4 changes
- [X] T012 Build project `npm run build` — verify TypeScript compilation succeeds
- [X] T013 Manual validation: run `node dist/bin/lifekit.js init --language zh-CN` from a temp directory, verify: (1) `config.yml` created in current directory (project root), not inside a `~/.lifekit` subdirectory, (2) `config.yml` contains `data_dir` with absolute path matching current directory, (3) `config.yml` contains `webhook.enabled: true`, (4) `life-push.sh` exists in data directory with executable permissions, (5) `.claude/commands/` contains 9 `life.*.md` files, (6) `foundation/` directory is empty, (7) `life.init.md` contains "Webhook 设置" section. Then test with `--data-dir /tmp/lifekit-v4-test`: verify config.yml stays in project root but data directories created in `/tmp/lifekit-v4-test`, data_dir in config points to `/tmp/lifekit-v4-test`
- [X] T014 Run `life init --json` validation: verify JSON output `data_dir` field contains absolute path, not `'.'`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Config & Init (Phase 1)**: No dependencies — start immediately
- **Push Script (Phase 2)**: Depends on Phase 1 T001 (webhook default), can start after T001-T003
- **Agent Template (Phase 3)**: No dependencies on code changes — can start in parallel with Phase 1
- **Bug Fix (Phase 4)**: No dependencies on other phases — can start in parallel
- **Test Updates (Phase 5)**: Depends on Phase 1 + Phase 4 completion (tests must match new code behavior)
- **Validation (Phase 6)**: Depends on all prior phases

### Within Phase 1 (Config & Init)

```
T001 (config.ts — independent)     ─┐
T003 (config.yml template — independent) ─┼── all parallel
T004 (paths.ts — independent)       ─┘
T002 (init.ts — depends on T001 for schema, T004 for paths) ── sequential after T001+T004
```

### Parallel Opportunities

- **Phase 1**: T001, T003, T004 (all different files) → then T002
- **Phase 2**: T005 after Phase 1
- **Phase 3**: T006 (template only, no code dependency — can parallel with Phase 1)
- **Phase 4**: T007 (can parallel with everything except Phase 5 tests)
- **Phase 5**: T008, T009, T010 (all different test files, can parallel)

### Cross-Phase Parallelism

```
Phase 1: T001 + T003 + T004 ──→ T002
                                      ↘
Phase 3: T006 (parallel) ─────────────→ Phase 5: T008 + T009 + T010 ──→ Phase 6
                                      ↗
Phase 4: T007 (parallel) ────────────→
                                      ↗
Phase 2: T005 (after T001) ──────────→
```

---

## Implementation Strategy

### Recommended Order (Single Developer)

1. **Phase 1**: T001 + T003 + T004 (parallel) → T002 (sequential) — config defaults + init changes
2. **Phase 2**: T005 — push script rewrite
3. **Phase 3**: T006 — agent template webhook section
4. **Phase 4**: T007 — webhook service bug fix
5. **Phase 5**: T008 + T009 + T010 (parallel) — test updates
6. **Phase 6**: T011 → T012 → T013 → T014 — full validation

### Total: 14 tasks across 6 phases

---

## Notes

- v3 codebase (all 23 v3 tasks complete, 71 passing tests) is the baseline
- The largest change is T006 (life.init.md webhook section, ~60 lines added)
- T005 (push script rewrite) changes runtime behavior: runtime config reading replaces baked-in variables for webhook settings
- T002 (init.ts) has the most touch points: 4 default value locations + config path change + push script copy + JSON output
- `src/services/webhook.ts` line 29 has a v3 bug (`lifekit-push.sh` instead of `life-push.sh`) — fixed in T007
- Production dependencies: 4 (unchanged)
- Agent commands: 9 (unchanged, content update only for life.init.md)
- Critical v4 architectural change: config.yml lives at project root (`process.cwd()`), NOT inside data_dir. When `--data-dir` differs from `.`, config and data are in different locations
- Push script must read webhook config from config.yml at runtime because webhook URL is only known after `/life.init` Agent collects it (which happens AFTER `life init` CLI copies the script)
