# 技术研究报告：LifeKit CLI v4

**功能分支**: `001-lifekit-cli`
**研究日期**: 2026-02-09 (v4 更新)
**关联规格**: [spec.md](./spec.md)

## 研究概要

v4 研究报告。基于 Session 2026-02-09 (v4) 的澄清决策和 `docs/clarify-experience-2.md` 更新。

**v3 → v4 变更**：
- v3: data_dir 默认 `~/.lifekit` → v4: 默认 `.`（项目根目录）
- v3: webhook 默认禁用 → v4: 默认启用
- v3: webhook 由 `/life.config` 手动配置 → v4: `/life.init` 末尾强制设置 + cron 引导
- v3: 推送脚本无 Day 区分 → v4: Day 1 全套 / Day 2+ 精简（通过 insight.md 存在性判断）
- v3: 22:00 提醒仅 Day 1 → v4: 每天发送

---

## 领域 1：命名空间重命名 `lifekit` → `life`

**决策**: 全面重命名。

**影响范围分析**:

| 类别 | 文件 | 变更内容 |
|------|------|---------|
| npm 包名 | `package.json` | `"name": "lifekit"` → `"name": "life"` |
| CLI 二进制 | `package.json` | `"bin": { "lifekit": ... }` → `"bin": { "life": ... }` |
| CLI 入口 | `src/bin/lifekit.ts` | 内部引用更新（命令描述、帮助文本） |
| 模板文件名 | `templates/commands/lifekit.*.md` (7) | 重命名为 `life.*.md` (9，含新增) |
| 推送脚本 | `templates/scripts/lifekit-push.sh` | 重命名为 `life-push.sh`，内容更新 |
| 源码引用 | `src/commands/init.ts` | `/lifekit.init` → `/life.init`，计数 7→9 |
| 测试 | `tests/**/*.ts` (3 files) | 文件名断言、快照 |
| 设计文档 | `specs/001-lifekit-cli/*.md` | 引用更新（已在 clarify 中部分完成） |
| 契约文档 | `specs/001-lifekit-cli/contracts/*.md` | 引用更新 |

**风险**: 低。纯文本替换 + 文件重命名，无逻辑变更。需注意 `src/bin/lifekit.ts` 文件名本身保持不变（TypeScript 模块名不影响 CLI 二进制名，二进制名由 `package.json` `bin` 字段决定）。

---

## 领域 2：14 个新骨架问题

**决策**: 采用 `docs/clarify-experience.md` 第 4.1 节的 14 个问题，映射到 3 个阶段。

**阶段映射**:

| 阶段 | 名称 | 问题 | Foundation 输出 |
|------|------|------|----------------|
| 第一阶段 | 黑暗之井 (The Well of Darkness) | Q1-Q8 (8 题) | `foundation/anti-vision.md` |
| 第二阶段 | 身份蜕皮 (Identity Shedding) | Q9-Q11 (3 题) | `foundation/constraints.md` |
| 第三阶段 | 黎明曙光 (The Minimum Viable Vision) | Q12-Q14 (3 题) | `foundation/vision.md` + `foundation/goals.md` |

**与 v2 对比**:
- v2 第一阶段 4 题 → v3 8 题（增加行为观察、轨迹模拟 10 年版、角色模型、尴尬原因）
- v2 第二、三阶段不变（各 3 题，但问题内容替换为新版本）
- 阶段恢复逻辑不变（基于 foundation 文件存在性）

**问题语言**: 原文为英文。AI Agent 根据 `config.yml` 的 `language` 字段决定用中文还是英文提问。模板中同时保留英文原文和中文翻译。

---

## 领域 3：`/life.insight` 晚间洞察命令

**决策**: 新增 Agent 命令。

**数据流**:
```
/life.insight
  → 读取 config.yml（语言偏好）
  → 检查前置条件：foundation/anti-vision.md 存在
  → 4 个问题（对话式）
  → 写入 foundation/insight.md
  → 第一天：提示运行 /life.plan
  → 第二天起：仅记录，不提示 /life.plan
```

**输出文件**: `foundation/insight.md`（新增实体）

```markdown
---
created: YYYY-MM-DD
updated: YYYY-MM-DD
module: insight
---

# 晚间洞察

## 被困住的核心真相
{用户原文 - Q1 回答}

## 内在敌人
{用户原文 - Q2 回答}

## Anti-Vision 压缩句
{用户原文 - Q3 回答，一句话}

## Vision MVP 压缩句
{用户原文 - Q4 回答，一句话}

## 历史版本 - YYYY-MM-DD
[每日更新时，旧内容移至历史版本]
```

**持续使用**: 从第二天起，`/life.insight` 作为每日晚间反思工具。每次运行覆盖当前内容，旧内容进入历史版本段落（FR-017）。

---

## 领域 4：`/life.plan` 主线锻造命令

**决策**: 新增 Agent 命令。

**数据流**:
```
/life.plan
  → 读取 config.yml（语言偏好）
  → 检查前置条件：foundation/insight.md 存在
  → 第一步：主线唤醒 — 读取 vision.md + insight.md，引导设定 1 年透镜
  → 第二步：月度副本锻造 — 定义 30 天交付物和技能
  → 第三步：规则压力测试 — 读取 constraints.md，审查合规性
  → 写入 foundation/goals.md（更新 1 年目标和当前月度项目）
  → 创建 projects/YYYY-MM-{slug}.md（月度项目文件）
  → 提示运行 /life.daily
```

**输出文件**: 更新现有 `foundation/goals.md`，新建月度项目文件。

**goals.md v3 结构** (更新):
```markdown
---
created: YYYY-MM-DD
updated: YYYY-MM-DD
module: goal-hierarchy
---

# 目标层级

## 1 年透镜 (1-Year Lens)
{用户定义的证据导向目标}

## 当前月度副本 (Monthly Boss Fight)
{30 天交付物描述}

### 需习得技能 (Loot / Skills)
- {技能 1}
- {技能 2}

## 第一步杠杆
{从 /life.init 继承，或更新}

## 10 年方向
（后续通过 /life.review 年度回顾时填写）
```

---

## 领域 5：脉动提醒 (Pulse Reminders) 推送脚本

**决策**: 重写 `life-push.sh`，内嵌脉动提醒问题内容。

**v2 → v3 变更**:
- v2: 推送脚本读取 `pending.md` 中未勾选的通用提醒
- v3: 推送脚本根据当前时间点发送对应的脉动提醒问题

**脚本设计**:
```bash
#!/bin/bash
# life-push.sh — 脉动提醒推送脚本
# 由 cron 调度，根据时间点发送不同内容

HOUR=$(date +%H)
MINUTE=$(date +%M)
TIME="${HOUR}:${MINUTE}"

# 读取 webhook 配置
CONFIG="$HOME/.lifekit/config.yml"
# ... grep webhook url, type, enabled

case "$TIME" in
  "09:00") MSG="Time to set your daily quests. Run /life.daily" ;;
  "11:00") MSG="What am I avoiding right now by doing what I'm doing?" ;;
  "13:30") MSG="If someone filmed the last two hours, what would they conclude I want from my life?" ;;
  "15:15") MSG="Am I moving toward the life I hate or the life I want?" ;;
  "17:00") MSG="What's the most important thing I'm pretending isn't important?" ;;
  "19:30") MSG="What did I do today out of identity protection rather than genuine desire?" ;;
  "21:00") MSG="When did I feel most alive today? When did I feel most dead?" ;;
  "22:00") MSG="Don't forget to run /life.insight to close out your day." ;;
esac

# 随机提醒（11:00, 14:00, 16:00 各一次）
# 由独立 cron 条目调度
```

**cron 配置建议** (文档中提供):
```
0  9 * * * ~/.lifekit/life-push.sh
0 11 * * * ~/.lifekit/life-push.sh
30 13 * * * ~/.lifekit/life-push.sh
15 15 * * * ~/.lifekit/life-push.sh
0 17 * * * ~/.lifekit/life-push.sh
30 19 * * * ~/.lifekit/life-push.sh
0 21 * * * ~/.lifekit/life-push.sh
0 22 * * * ~/.lifekit/life-push.sh
0 11 * * * ~/.lifekit/life-push.sh --random
0 14 * * * ~/.lifekit/life-push.sh --random
0 16 * * * ~/.lifekit/life-push.sh --random
```

**随机问题选取**: `--random` 模式从 3 个问题池中随机选取 1 个发送。

---

## 领域 6：渐进式解锁机制

**决策**: 基于 foundation 文件存在性检查（复用现有模式）。

**解锁链路**:

| 命令 | 前置文件 | 含义 |
|------|---------|------|
| `/life.init` | 无（config.yml 存在即可） | 系统入口 |
| `/life.insight` | `foundation/anti-vision.md` | init 至少完成第一阶段 |
| `/life.plan` | `foundation/insight.md` | insight 已完成至少一次 |
| `/life.daily` | `foundation/goals.md` 且含 `## 1 年透镜` 段落 | plan 已完成 |
| `/life.review` | 至少 7 天 `daily/*.md` 数据 | 有足够数据回顾 |

**实现方式**: 每个 Agent 命令模板的 `## 前置条件` 段落中指定文件检查逻辑。Agent 在执行命令时先读取对应文件，不存在则提示用户运行前置命令。

**`/life.daily` 解锁判断**: 不能仅检查 `goals.md` 存在（init 第三阶段就会创建），需要检查 `goals.md` 中是否包含 `## 1 年透镜` 段落（由 `/life.plan` 写入）。

---

## 领域 7：`/life.daily` v3 更新

**v3 变更**: daily 命令的开头增加四个上下文展示：

1. **Win Condition (Vision)**: 从 `foundation/insight.md` 读取 Vision MVP 压缩句
2. **The Stakes (Anti-Vision)**: 从 `foundation/insight.md` 读取 Anti-Vision 压缩句
3. **Daily Quests (Levers)**: 用户设定 2-3 个杠杆任务
4. **The Rules (Constraints)**: 从 `foundation/constraints.md` 读取硬性约束

**数据来源变更**: v2 的 daily 引用 `foundation/vision.md` 和 `foundation/anti-vision.md` 的完整内容。v3 改为引用 `foundation/insight.md` 中的压缩句（更精练、更有冲击力）。

---

## 决策汇总

| 领域 | v2 决策 | v3 变更 | v4 变更 | 理由 |
|------|---------|---------|---------|------|
| 命名空间 | `lifekit.*` | `life.*` | 不变 | 简洁，减少输入摩擦 |
| Init 问题 | 10 个骨架问题 | **14 个**（新问题集） | 不变 | 更深度的心理挖掘 |
| Agent 命令 | 7 个 | **9 个** | 不变 | 新增 insight + plan |
| 被动接受 | 心理韧性信息 | **脉动提醒问题** | 不变 | 打断自动驾驶模式 |
| 命令解锁 | 仅 init 前置 | **渐进式解锁链** | 不变 | 第一天体验结构化 |
| Daily 上下文 | 读 foundation 全文 | **读 insight 压缩句** | 不变 | 更精练的每日提醒 |
| 推送脚本 | 读 pending.md | 按时间点发送问题 | **Day 1/Day 2+ 分流** | 第一天全套干预，后续精简 |
| data_dir | `~/.lifekit` | 不变 | **`.`（项目根目录）** | 多用户/多项目独立 |
| Webhook | 禁用/手动 | 不变 | **默认启用 + init 强制设置** | 闭合体验流 |
| 依赖 | 4 个 | 不变 | **不变** | Constitution V |

**生产依赖总数：4 个**（commander, zod, yaml, fs-extra），与 v2/v3 一致。

---

## 领域 8：data_dir 默认值变更（v4 新增）

**决策**: 默认 `data_dir` 从 `~/.lifekit` 改为 `.`（项目根目录）。

**v3 → v4 变更**:
- v3: `data_dir` 默认 `~/.lifekit`，所有用户共享同一目录
- v4: `data_dir` 默认 `.`，每个项目独立，config.yml 始终在项目根目录

**理由**:
- 同一台电脑多人使用时，`~/.lifekit` 会冲突
- 项目隔离：不同生命阶段可在不同目录独立运行
- config.yml 在项目根目录，Agent 模板"读取项目根目录下的 config.yml"逻辑自洽

**关键实现细节**:
- `config.yml` 中 `data_dir` 存储为**解析后的绝对路径**（`path.resolve('.')`），不存储相对路径 `.`
- 推送脚本由 cron 调度，工作目录不确定，必须使用绝对路径
- `--data-dir` 参数仍支持指定其他路径

**影响范围**: `init.ts`、`config.ts`、`config.yml` 模板、9 个 Agent 模板注释、测试

---

## 领域 9：Webhook 默认启用与强制设置（v4 新增）

**决策**: Webhook 默认启用，`/life.init` 末尾强制收集配置。

**v3 → v4 变更**:
- v3: `webhook.enabled: false`，用户通过 `/life.config` 手动配置
- v4: `webhook.enabled: true`，`/life.init` 三阶段完成后强制收集 type + URL

**流程设计**:
1. `/life.init` 三阶段心理挖掘完成
2. Agent 提示：配置 Webhook 以接收脉动提醒
3. 收集 webhook 类型（feishu / telegram）
4. 收集 webhook URL
5. Agent 使用 Edit 工具写入 config.yml
6. Agent 生成完整 cron 条目（11 条：8 固定 + 3 随机）
7. Agent 逐条解释安全性
8. Agent 引导用户执行 `crontab -e` 或等效命令

**cron 条目内容** (使用绝对路径):
```
0  9 * * * {data_dir}/life-push.sh
0 11 * * * {data_dir}/life-push.sh
30 13 * * * {data_dir}/life-push.sh
15 15 * * * {data_dir}/life-push.sh
0 17 * * * {data_dir}/life-push.sh
30 19 * * * {data_dir}/life-push.sh
0 21 * * * {data_dir}/life-push.sh
0 22 * * * {data_dir}/life-push.sh
0 11 * * * {data_dir}/life-push.sh --random
0 14 * * * {data_dir}/life-push.sh --random
0 16 * * * {data_dir}/life-push.sh --random
```

---

## 领域 10：推送脚本 Day 1/Day 2+ 分流（v4 新增）

**决策**: 推送脚本通过 `foundation/insight.md` 存在性判断 Day 模式。

**v3 → v4 变更**:
- v3: 所有时间点始终发送
- v4: Day 1（insight.md 不存在）全套，Day 2+（存在）精简

**Day 1 发送内容**（11 个 cron 触发点全部有效）:
- 09:00: `/life.daily` 提醒
- 11:00: 容忍度觉察
- 13:30: 行为审计
- 15:15: 方向检查
- 17:00: 优先级面对
- 19:30: 身份保护识别
- 21:00: 活力检测
- 22:00: `/life.insight` 提醒
- 11:00/14:00/16:00 --random: 3 随机问题

**Day 2+ 发送内容**（仅 5 个有效）:
- 09:00: `/life.daily` 提醒
- 22:00: `/life.insight` 提醒
- 11:00/14:00/16:00 --random: 3 随机问题

**实现方式**: 推送脚本读取 config.yml 的 `data_dir`，检查 `{data_dir}/foundation/insight.md`。Day 2+ 时固定时间问题（11:00-21:00）的 `get_fixed_message()` 返回空，脚本静默退出。09:00 和 22:00 始终有效。cron 条目不变（始终保留全部 11 条）。
