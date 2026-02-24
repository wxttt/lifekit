# 数据模型：LifeKit CLI (v4)

**功能分支**: `001-lifekit-cli`
**日期**: 2026-02-09 (v4 更新)
**关联计划**: [plan.md](./plan.md)

## 概述

LifeKit 所有数据以 Markdown 文件持久化。每个实体对应一个或多个
Markdown 文件，使用 YAML frontmatter 存储结构化元数据，Markdown
body 存储人类可读内容。

**数据操作分工（v4）**：
- **CLI 层**（`life init`）：在项目根目录创建 config.yml、
  创建数据目录结构（默认项目根目录）、9 个 Agent 指令文件。
  CLI 不创建 foundation 内容文件。
- **Agent `/life.init`**：通过三阶段心理挖掘对话创建
  foundation 文件（anti-vision.md, constraints.md, vision.md, goals.md）。
  v4 新增：三阶段后强制收集 webhook 配置并引导 cron 设置。
- **Agent `/life.insight`**（新增）：晚间洞察对话，创建/更新
  foundation/insight.md。
- **Agent `/life.plan`**（新增）：主线锻造对话，更新 goals.md，
  创建月度项目文件。
- **Agent 指令层**（其他 slash commands）：通过 Agent 的文件工具
  读写所有 Markdown 文件。
- **推送脚本**（`life-push.sh`）：基于时间点发送脉动提醒问题。

## 目录布局

```text
~/projects/my-life/                  # 项目根目录（运行 life init 的目录）
├── config.yml                       # 用户配置（语言、webhook、data_dir 绝对路径）
├── .claude/commands/                # Agent 指令文件（9 个 life.*.md）
├── foundation/                      # 心理挖掘和计划数据
│   ├── anti-vision.md               # 负面愿景（/life.init 第一阶段）
│   ├── constraints.md               # 硬性约束（/life.init 第二阶段）
│   ├── vision.md                    # 正面愿景（/life.init 第三阶段）
│   ├── goals.md                     # 目标层级（/life.init + /life.plan）
│   ├── insight.md                   # 晚间洞察（/life.insight）
│   └── mentors.md                   # 导师栈（可选）
├── daily/                           # 每日数据（按日期组织）
│   ├── 2026-02-07.md
│   └── ...
├── projects/                        # 月度项目
│   ├── 2026-02-write-article.md
│   └── ...
├── reviews/                         # 回顾记录
│   ├── weekly/
│   ├── monthly/
│   └── yearly/
├── reminders/                       # 提醒状态
│   ├── pending.md                   # 排队的未递送提醒
│   └── push-log.md                  # Webhook 推送日志
└── life-push.sh                     # 脉动提醒推送脚本（v4: 含 Day 1/Day 2+ 逻辑）
```

**v4 变更**: 默认 `data_dir` 为项目根目录（`.`），不再使用 `~/.lifekit`。
`config.yml` 中 `data_dir` 存储为解析后的绝对路径。
支持 `--data-dir` 参数指定其他位置（数据目录与项目根分离时，
config.yml 仍在项目根，data_dir 指向外部路径）。

## 实体定义

### 1. 负面愿景 (Anti-Vision)

**文件**: `foundation/anti-vision.md`
**创建者**: Agent（`/life.init` 第一阶段"黑暗之井"）
**读写者**: Agent（`/life.daily` 引用、`/life.summary` 偏差检测）

```markdown
---
created: 2026-02-07
updated: 2026-02-07
module: anti-vision
---

# 负面愿景

## 容忍度检查 (Q1)
那种隐隐约约的平庸感...

## 重复抱怨 (Q2)
过去一年抱怨最多的三件事...

## 行为真相 (Q3)
观察者会得出的结论...

## 不可承受之真 (Q4)
无法向所尊敬的人承认的事实...

## 五年轨迹模拟 (Q5)
5年后的一个普通周二...

## 十年轨迹模拟 (Q6)
10年后错过了什么...

## 终局成本 (Q7)
安全地活到死的代价...

## 轨迹镜像 (Q8)
谁已经在过那样的未来...

## 关键词
- {AI 提取的关键词列表}
```

**Zod Schema**:
```typescript
const AntiVisionSchema = z.object({
  created: z.string().date(),
  updated: z.string().date(),
  module: z.literal('anti-vision'),
});
```

---

### 2. 硬性约束 (Constraints)

**文件**: `foundation/constraints.md`
**创建者**: Agent（`/life.init` 第二阶段"身份蜕皮"）
**读写者**: Agent（`/life.daily` 引用、`/life.plan` 合规审查）

```markdown
---
created: 2026-02-07
updated: 2026-02-07
module: constraints
---

# 硬性约束

## 必须放弃的旧身份 (Q9)
{用户原文}
社交代价：{用户原文}

## 最尴尬的原因 (Q10)
{用户原文}

## 保护机制觉察 (Q11)
在保护什么：{用户原文}
保护的代价：{用户原文}

## 不可牺牲的底线
- [x] {用户列出的硬性约束 1}
- [x] {用户列出的硬性约束 2}
```

**Zod Schema**:
```typescript
const ConstraintSchema = z.object({
  created: z.string().date(),
  updated: z.string().date(),
  module: z.literal('constraints'),
});
```

---

### 3. 正面愿景 (Vision)

**文件**: `foundation/vision.md`
**创建者**: Agent（`/life.init` 第三阶段"黎明曙光"）
**读写者**: Agent（偏差检测基线，FR-014）

```markdown
---
created: 2026-02-07
updated: 2026-02-07
module: vision
---

# 正面愿景

## 理想周二 (Q12)
{用户原文 — 打个响指后 3 年的普通周二}

## 身份宣言 (Q13)
我是那种 {用户原文} 的人。
```

**Zod Schema**:
```typescript
const VisionSchema = z.object({
  created: z.string().date(),
  updated: z.string().date(),
  module: z.literal('vision'),
});
```

---

### 4. 目标层级 (Goal Hierarchy)

**文件**: `foundation/goals.md`
**创建者**: Agent（`/life.init` 第三阶段 + `/life.plan` 更新）
**读写者**: Agent（`/life.review` 年度评估、`/life.plan` 月度更新）

```markdown
---
created: 2026-02-07
updated: 2026-02-07
module: goal-hierarchy
---

# 目标层级

## 第一步杠杆 (Q14)
{用户原文 — 本周作为未来自己会做的一件事}

## 1 年透镜 (1-Year Lens)
{由 /life.plan 写入 — 证据导向目标}

## 当前月度副本 (Monthly Boss Fight)
{由 /life.plan 写入 — 30 天交付物}

### 需习得技能 (Loot / Skills)
- {技能 1}
- {技能 2}

## 10 年方向
（后续通过 /life.review 年度回顾时填写）

## 当前季度聚焦
→ 参见 /life.daily 当前活跃任务

## 当前月度项目
→ 参见 projects/ 目录
```

**解锁判断**: `## 1 年透镜` 段落存在且非空 → `/life.plan` 已完成 → `/life.daily` 解锁。

---

### 5. 晚间洞察 (Insight) — v3 新增

**文件**: `foundation/insight.md`
**创建者**: Agent（`/life.insight`）
**读写者**: Agent（`/life.plan` 读取压缩句、`/life.daily` 引用压缩句）

```markdown
---
created: 2026-02-07
updated: 2026-02-07
module: insight
---

# 晚间洞察

## 被困住的核心真相
After today, what feels most true about why I've been stuck...

## 内在敌人
The internal pattern that has been running the show...

## Anti-Vision 压缩句
I refuse to let my life become... (一句话)

## Vision MVP 压缩句
I am building toward... (一句话)
```

**Zod Schema**:
```typescript
const InsightSchema = z.object({
  created: z.string().date(),
  updated: z.string().date(),
  module: z.literal('insight'),
});
```

**持续更新**: 每次 `/life.insight` 运行，旧内容移至 `## 历史版本 - YYYY-MM-DD`
段落，新内容覆盖当前段落。压缩句是整个系统的"锚点"——
`/life.daily` 每天展示这两句话作为 Win Condition 和 Stakes。

**解锁作用**: `insight.md` 存在 → `/life.plan` 解锁。

---

### 6. 导师栈 (Mentors) — 可选

**文件**: `foundation/mentors.md`
**v3 说明**: 不变。导师栈不在引导流程中，作为可选后续步骤。

---

### 7. 杠杆任务 (Lever Task)

嵌入在 `daily/YYYY-MM-DD.md` 中。格式不变。
v3 变更：daily 文件开头增加上下文引用段落。

```markdown
---
date: 2026-02-07
lever_count: 3
completed: 1
enthusiasm_minutes: 90
---

# 2026-02-07

## 今日锚点
- **Win Condition**: {从 insight.md Vision MVP 压缩句读取}
- **The Stakes**: {从 insight.md Anti-Vision 压缩句读取}
- **The Rules**: {从 constraints.md 不可牺牲底线读取}

## 杠杆任务

- [x] 1. 完成 LifeKit CLI 数据模型设计
- [ ] 2. 撰写技术博客草稿
- [ ] 3. 阅读《深度工作》第三章

## 热情时间块

- **主题**: Rust 所有权系统研究
- **时长**: 90 分钟

## 日志

### 自省：我今天什么时候感觉最充满活力？
...
```

---

### 8-12: 热情时间块、日志条目、月度项目、回顾、提醒

格式不变。所有命令引用从 `lifekit.*` 更名为 `life.*`。

---

### 13. 用户配置

**文件**: `config.yml`
**创建者**: `life init`（原 `lifekit init`）
**读写者**: Agent（`/life.config`）、推送脚本

格式不变，v4 变更：`webhook.enabled` 默认 `true`（v3 为 `false`）。
`data_dir` 存储为绝对路径（v3 存储用户输入的原始路径）。

---

## 实体关系

```text
                     /life.init (14 questions, 3 stages)
                           │
                     ┌─────┼──────┐
                     ↓     ↓      ↓
              Anti-Vision  Constraints  Vision + Goals
                     │     │      │
                     └──┬──┘      │
                        │         │
                        ↓         ↓
              /life.insight (4 evening questions)
                        │
                        ↓
                   Insight.md ──────────┐
                        │               │
                        ↓               │
              /life.plan (3-step alignment)
                        │               │
                   Goals.md (1-Year Lens + Boss Fight)
                        │               │
                        ↓               ↓
              /life.daily ←── 读取压缩句作为锚点
                   │
              Daily File
              ├─ Lever Tasks
              ├─ Enthusiasm
              └─ Journal
                   │
                   ↓
              /life.review（周/月/年聚合）
                   │
                   ↓
              Reminder（基于回顾结果和截止日期生成）
                   │
                   ↓
              life-push.sh（cron 调度脉动提醒推送）
```

**关键关系（v3 新增/变更）**:

1. **Insight → Daily**: 压缩句作为每日锚点（Win Condition + Stakes）
2. **Insight → Plan**: insight.md 存在才能运行 /life.plan
3. **Plan → Goals**: /life.plan 写入 1 年透镜和月度副本
4. **Plan → Daily**: goals.md 含 1 年透镜段落才能运行 /life.daily
5. **Constraints → Plan**: /life.plan 读取约束进行合规性审查

## 数据操作模式

### CLI init 写入流程 (v4)

```
life init [--data-dir .] [--language zh-CN]
  → createDataDirectories(dataDir) → 创建目录结构（默认项目根目录）
  → copyConfigTemplate(src, dest, { language, data_dir: 绝对路径 }) → config.yml（项目根目录）
  → copyAgentCommands(src, dest) → 9 个 Agent 指令文件 (life.*.md)
  → copyRemindersTemplate(src, dest, vars) → reminders/pending.md
  → copyWebhookScript(src, dest, vars) → life-push.sh（数据目录）
  → 完成（不创建 foundation 文件）
```

### Agent /life.init 写入流程 (v4 更新)

```
/life.init → Agent 读取 config.yml
  → 检测 foundation 文件存在性（阶段恢复）
  → 第一阶段：Q1-Q8 (8 题) → Agent Write → foundation/anti-vision.md
  → 第二阶段：Q9-Q11 (3 题) → Agent Write → foundation/constraints.md
  → 第三阶段：Q12-Q14 (3 题) → Agent Write → foundation/vision.md + goals.md
  → v4 新增：Webhook 设置 → 收集 type + URL → Agent Edit → config.yml
  → v4 新增：生成 cron 条目 → 安全性检查 → 引导用户执行 crontab
  → 提示：晚间运行 /life.insight
```

### Agent /life.insight 写入流程 (v3 新增)

```
/life.insight → Agent 读取 config.yml
  → 检查前置：foundation/anti-vision.md 存在
  → 4 个问题（对话式）
  → Agent Write → foundation/insight.md（覆盖，旧内容进历史版本）
  → 第一天：提示运行 /life.plan
  → 第二天起：记录完成
```

### Agent /life.plan 写入流程 (v3 新增)

```
/life.plan → Agent 读取 config.yml
  → 检查前置：foundation/insight.md 存在
  → 第一步：读取 vision.md + insight.md → 引导设定 1 年透镜
  → 第二步：引导定义 30 天交付物
  → 第三步：读取 constraints.md → 合规性审查
  → Agent Write → foundation/goals.md（更新 1 年透镜 + 月度副本）
  → Agent Write → projects/YYYY-MM-{slug}.md（新建月度项目）
  → 提示运行 /life.daily
```

### 推送脚本流程 (v4 重写)

```
life-push.sh (cron 调度，每个时间点独立)
  → 读取 config.yml 的 webhook.url、webhook.type、data_dir
  → 检查 {data_dir}/foundation/insight.md 是否存在
  → Day 1（不存在）：所有时间点均有效
  → Day 2+（存在）：仅 09:00、22:00 和 --random 有效，其余静默退出
  → curl POST 到 webhook URL
  → 记录到 push-log.md
```

### 历史版本追加（FR-017）

不变。由 Agent 在更新 foundation/ 文件时执行。
