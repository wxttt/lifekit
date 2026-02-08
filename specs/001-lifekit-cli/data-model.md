# 数据模型：LifeKit CLI

**功能分支**: `001-lifekit-cli`
**日期**: 2026-02-07
**关联计划**: [plan.md](./plan.md)

## 概述

LifeKit 所有数据以 Markdown 文件持久化。每个实体对应一个或多个
Markdown 文件，使用 YAML frontmatter 存储结构化元数据，Markdown
body 存储人类可读内容。

**数据操作分工**：
- **CLI 层**（`lifekit init`）：创建数据目录和初始模板文件，通过
  zod 验证 config.yml。CLI 层仅写入，不解析已有 Markdown。
- **Agent 指令层**（slash commands）：通过 Agent 的文件工具（Read/
  Write/Edit）读写所有 Markdown 文件。Agent 直接理解 Markdown
  结构，无需 AST 解析库。
- **推送脚本**（`lifekit-push.sh`）：用 grep/sed 从 config.yml
  和 pending.md 读取简单数据。

## 目录布局

```text
~/.lifekit/                          # 默认数据目录（可配置）
├── config.yml                       # 用户配置（语言、webhook、路径）
├── foundation/                      # 一次性初始化数据
│   ├── anti-vision.md               # 负面愿景
│   ├── vision.md                    # 正面愿景
│   ├── constraints.md               # 硬性约束
│   ├── goal-hierarchy.md            # 目标层级
│   └── mentors.md                   # 导师栈
├── daily/                           # 每日数据（按日期组织）
│   ├── 2026-02-07.md                # 当日杠杆任务 + 热情块 + 日志
│   ├── 2026-02-08.md
│   └── ...
├── projects/                        # 月度项目
│   ├── 2026-02-write-article.md
│   └── ...
├── reviews/                         # 回顾记录
│   ├── weekly/
│   │   ├── 2026-W06.md
│   │   └── ...
│   ├── monthly/
│   │   ├── 2026-02.md
│   │   └── ...
│   └── yearly/
│       └── 2026.md
└── reminders/                       # 提醒状态
    ├── pending.md                   # 排队的未递送提醒
    └── push-log.md                  # Webhook 推送日志
```

## 实体定义

### 1. 负面愿景 (Anti-Vision)

**文件**: `foundation/anti-vision.md`
**创建者**: `lifekit init`（引导流程）
**读写者**: Agent（`/lifekit.daily` 引用、`/lifekit.summary` 偏差检测）

```markdown
---
created: 2026-02-07
updated: 2026-02-07
module: anti-vision
---

# 负面愿景

我绝对无法忍受的生活状态：

- 在毫无意义的工作中耗尽生命
- 失去对自身健康的掌控
- 被消费主义支配而无法创造

## 历史版本 - 2026-03-15

[被替换的旧内容保留在此...]
```

**Zod Schema**（init 时验证 frontmatter）:
```typescript
const AntiVisionSchema = z.object({
  created: z.string().date(),
  updated: z.string().date(),
  module: z.literal('anti-vision'),
});
```

**状态**: 无状态机。内容为声明列表，仅支持追加/替换（带历史保留）。

---

### 2. 正面愿景 (Vision)

**文件**: `foundation/vision.md`
**创建者**: `lifekit init`
**读写者**: Agent（偏差检测基线，FR-014）

```markdown
---
created: 2026-02-07
updated: 2026-02-07
module: vision
---

# 正面愿景

## 身份
成为一名独立创造者...

## 工作
通过数字产品为他人创造价值...

## 健康
保持每日运动、充足睡眠...

## 关系
深度连接，而非广泛社交...
```

**Zod Schema**:
```typescript
const VisionSchema = z.object({
  created: z.string().date(),
  updated: z.string().date(),
  module: z.literal('vision'),
});
```

**偏差检测基线**: Agent 从 Vision 中提取关键词和维度，与每日任务
模式进行对比（FR-014）。

---

### 3. 硬性约束 (Constraints)

**文件**: `foundation/constraints.md`
**创建者**: `lifekit init`
**读写者**: Agent（`/lifekit.daily` 引用、`/lifekit.summary` 偏差检测）

```markdown
---
created: 2026-02-07
updated: 2026-02-07
module: constraints
---

# 硬性约束

- [x] 每日至少 7 小时睡眠
- [x] 每周至少 2 天家庭时间
- [ ] 每日 30 分钟运动（暂停）
```

**Zod Schema**:
```typescript
const ConstraintSchema = z.object({
  created: z.string().date(),
  updated: z.string().date(),
  module: z.literal('constraints'),
});
```

**状态**: 通过 GFM 复选框表达活跃（`[x]`）/ 暂停（`[ ]`）。

---

### 4. 目标层级 (Goal Hierarchy)

**文件**: `foundation/goal-hierarchy.md`
**创建者**: `lifekit init`
**读写者**: Agent（`/lifekit.review` 年度评估）

```markdown
---
created: 2026-02-07
updated: 2026-02-07
module: goal-hierarchy
---

# 目标层级

## 10 年方向
成为独立数字创造者，实现时间和地点自由

## 1 年转型目标
- 建立个人品牌
- 发布第一个数字产品
- 达到月收入 $5000

## 当前季度聚焦
Q1 2026: 建立写作习惯，每周发布一篇文章

## 当前月度项目
→ 参见 projects/ 目录
```

---

### 5. 导师栈 (Mentors)

**文件**: `foundation/mentors.md`
**创建者**: `lifekit init`
**读写者**: Agent（引用导师思维模型）

```markdown
---
created: 2026-02-07
updated: 2026-02-07
module: mentors
---

# 导师栈

## Dan Koe
- **影响领域**: 个人品牌、注意力管理
- **关键思维模型**: 注意力即货币、负面愿景驱动
- **来源**: YouTube, The Art of Focus

## Naval Ravikant
- **影响领域**: 财务自由、杠杆
- **关键思维模型**: 特定知识、判断力杠杆
- **来源**: Almanack of Naval Ravikant
```

---

### 6. 杠杆任务 (Lever Task)

**文件**: `daily/YYYY-MM-DD.md`（嵌入在每日文件中）
**创建者**: Agent（`/lifekit.daily`）
**读写者**: Agent（`/lifekit.daily`、`/lifekit.review`）

```markdown
---
date: 2026-02-07
lever_count: 3
completed: 1
enthusiasm_minutes: 90
---

# 2026-02-07

## 杠杆任务

- [x] 1. 完成 LifeKit CLI 数据模型设计
- [ ] 2. 撰写技术博客草稿
- [ ] 3. 阅读《深度工作》第三章

## 热情时间块

- **主题**: Rust 所有权系统研究
- **时长**: 90 分钟
- **关联项目**: 无

## 日志

### 自省：我今天什么时候感觉最充满活力？
上午写代码的时候，完全进入心流状态...

### 灵感捕获 14:32
公交车上突然想到可以用 Markdown 的 frontmatter 做状态机...
```

**Zod Schema**（Agent 指令文件中引用的验证规则）:
```typescript
const DailyFrontmatterSchema = z.object({
  date: z.string().date(),
  lever_count: z.number().int().min(1).max(3),
  completed: z.number().int().min(0),
  enthusiasm_minutes: z.number().int().min(0).default(0),
});
```

**状态转换**:
```
todo → active → done → archived
          ↑
第一任务优先规则：只有排名更高的任务完成后，
下一个才能从 todo 转为 active
```

**核心规则（FR-004）**: 任务通过 Markdown 有序列表 + GFM 复选框
表达。列表顺序即优先级。`- [x]` 表示完成，`- [ ]` 表示待办。
Agent 在执行 `/lifekit.daily` 时强制此规则。

---

### 7. 热情时间块 (Enthusiasm Block)

嵌入在 `daily/YYYY-MM-DD.md` 的 `## 热情时间块` 段落中。
无独立文件。

**属性**: 主题（字符串）、时长（分钟）、日期（从文件名推导）、
关联项目（可选字符串）。

---

### 8. 日志条目 (Journal Entry)

嵌入在 `daily/YYYY-MM-DD.md` 的 `## 日志` 段落中。
两种来源：
- **自省回答**: `### 自省：{提示文本}` + 回答内容
- **灵感捕获**: `### 灵感捕获 {HH:mm}` + 捕获内容（由
  `/lifekit.capture` 追加，FR-006）

---

### 9. 月度项目 (Monthly Project)

**文件**: `projects/YYYY-MM-{slug}.md`
**创建者**: Agent（`/lifekit.review` 月度回顾时）
**读写者**: Agent

```markdown
---
title: 撰写技术博客系列
start_date: 2026-02-01
end_date: 2026-02-28
status: active
---

# 撰写技术博客系列

通过4篇系列文章分享 LifeKit 的设计思路

## 里程碑

- [x] 确定文章主题和大纲 (截止: 2026-02-07)
- [ ] 完成第一篇草稿 (截止: 2026-02-14)
- [ ] 完成第二篇草稿 (截止: 2026-02-21)
- [ ] 全部发布 (截止: 2026-02-28)

## 成果

（项目完成后填写）
```

**Zod Schema**:
```typescript
const ProjectFrontmatterSchema = z.object({
  title: z.string().min(1),
  start_date: z.string().date(),
  end_date: z.string().date(),
  status: z.enum(['planning', 'active', 'completed', 'abandoned']),
});
```

**状态转换**:
```
planning → active → completed
                  → abandoned
```

**里程碑进度**: Agent 遍历 `## 里程碑` 下的 GFM 复选框计算
完成百分比。截止日期从列表项文本中提取。

---

### 10. 回顾 (Review)

**文件**: `reviews/{type}/YYYY-{period}.md`
**创建者**: Agent（`/lifekit.review`）
**读写者**: Agent

周回顾示例：
```markdown
---
type: weekly
period: 2026-W06
start_date: 2026-02-03
end_date: 2026-02-09
generated: 2026-02-09T18:00:00Z
---

# 周回顾 2026-W06

## 指标快照

| 指标 | 本周 | 上周 | 趋势 |
|------|------|------|------|
| 杠杆任务完成率 | 85% | 70% | ↑ |
| 热情时间（分钟） | 450 | 300 | ↑ |
| 日志条目数 | 12 | 8 | ↑ |

## 两周规则标记

- ⚠️ "阅读习惯" 类别：连续 2 周零进展

## 用户备注

（用户手动添加的回顾感想）
```

**Zod Schema**:
```typescript
const ReviewFrontmatterSchema = z.object({
  type: z.enum(['weekly', 'monthly', 'yearly']),
  period: z.string(),
  start_date: z.string().date(),
  end_date: z.string().date(),
  generated: z.string().datetime(),
});
```

---

### 11. 提醒 (Reminder)

**文件**: `reminders/pending.md`
**创建者**: Agent（`/lifekit.remind`）
**读写者**: Agent + 推送脚本（`lifekit-push.sh`）

```markdown
---
last_checked: 2026-02-07T08:00:00Z
---

# 待递送提醒

## 行动提醒

- [ ] 杠杆任务逾期：完成 LifeKit 数据模型设计 (2026-02-06)
- [ ] 月度项目里程碑临近：完成第一篇草稿 (截止: 2026-02-14, 剩余 7 天)

## 被动接受

- [ ] 每日：新习惯带来的不适是系统重组的信号，而非失败的证明。
- [ ] 每周：本周没有可见进展是指数级增长的正常阶段。
```

**Webhook 推送**: `lifekit-push.sh` 脚本读取 `pending.md` 中
未勾选的提醒条目，通过 curl POST 到配置的 Webhook URL。推送
成功后将对应条目标记为 `[x]`，失败则记录到 `push-log.md`。

---

### 12. 用户配置

**文件**: `config.yml`（不使用 Markdown，纯 YAML）
**创建者**: `lifekit init`
**读写者**: Agent（`/lifekit.config`）、推送脚本

```yaml
language: zh-CN
data_dir: ~/.lifekit
webhook:
  enabled: false
  url: ""
  type: feishu  # feishu | telegram
reminder:
  quiet_hours:
    start: "22:00"
    end: "08:00"
  frequency:
    daily: true
    weekly: true
    monthly: true
agent:
  platform: claude
  commands_dir: .claude/commands
```

**Zod Schema**:
```typescript
const ConfigSchema = z.object({
  language: z.string().default('en'),
  data_dir: z.string().default('~/.lifekit'),
  webhook: z.object({
    enabled: z.boolean().default(false),
    url: z.string().url().optional().or(z.literal('')),
    type: z.enum(['feishu', 'telegram']).default('feishu'),
  }),
  reminder: z.object({
    quiet_hours: z.object({
      start: z.string(),
      end: z.string(),
    }),
    frequency: z.object({
      daily: z.boolean().default(true),
      weekly: z.boolean().default(true),
      monthly: z.boolean().default(true),
    }),
  }),
  agent: z.object({
    platform: z.enum(['claude']),
    commands_dir: z.string().default('.claude/commands'),
  }),
});
```

---

## 实体关系

```text
Vision ──────────┐
                 │
Anti-Vision ─────┤
                 ├──→ Agent 偏差检测 (/lifekit.summary, FR-014)
Constraints ─────┤         ↑
                 │         │
Goal Hierarchy ──┘    比较实际模式
                           ↑
                    ┌──────┘
                    │
Daily File ─────────┤
  ├─ Lever Tasks    │
  ├─ Enthusiasm     ├──→ Review（周/月/年聚合，/lifekit.review）
  └─ Journal        │
                    │
Monthly Project ────┘
                    │
                    ↓
              Reminder（基于回顾结果和截止日期生成）
                    │
                    ↓
              lifekit-push.sh（cron 调度 Webhook 推送）
```

**关键关系**:

1. **Daily → Review**: Agent 聚合 7 天 daily 文件数据（FR-007）
2. **Daily + Vision → 偏差检测**: Agent 比较任务模式与愿景关键词（FR-014）
3. **Review → Reminder**: 两周规则标记触发行动提醒（FR-008, FR-011）
4. **Project → Reminder**: 里程碑截止日期触发项目提醒（FR-009）
5. **Foundation → Daily**: 初始化数据为 Agent 提供上下文

## 数据操作模式

### CLI init 写入流程

```
用户引导输入
  → zod.safeParse(input) → 验证输入
  → 生成 YAML frontmatter + Markdown body
  → fs-extra.writeFile() → 创建 foundation/*.md
  → yaml.stringify(config) → 创建 config.yml
  → fs-extra.copy(templates) → 复制 Agent 指令文件
```

### Agent 读写流程

```
/lifekit.daily → Agent Read tool → 读取 daily/YYYY-MM-DD.md
  → Agent 理解 Markdown 结构（frontmatter, 列表, 复选框）
  → Agent 与用户交互（创建任务、标记完成等）
  → Agent Edit/Write tool → 更新文件
```

### 推送脚本读取流程

```
lifekit-push.sh (cron 调度)
  → grep 从 config.yml 读取 webhook.url 和 webhook.type
  → grep 从 pending.md 读取未勾选的提醒条目
  → curl POST 到 webhook URL
  → sed 更新 pending.md 标记已推送
```

### 历史版本追加（FR-017）

由 Agent 在更新 foundation/ 文件时执行：
1. 读取文件当前内容
2. 将旧内容移至新的 `## 历史版本 - {timestamp}` 段落下
3. 在文件顶部（frontmatter 之后）写入新内容
4. 更新 frontmatter 的 `updated` 字段
