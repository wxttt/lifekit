# Agent 命令契约：/life.init (v3)

**命令**: `/life.init`
**类型**: Agent slash command（三阶段心理挖掘引导）
**关联 FR**: FR-001, FR-017, FR-019
**关联设计**: docs/clarify-experience.md, docs/clarify-init-stage.md

## 概述

`/life.init` 是 LifeKit 的核心入门仪式。AI 作为苏格拉底式引导者，
通过三阶段沉浸式心理挖掘对话，帮助用户建立转型的"重力引擎"。

**v3 变更**: 14 个骨架问题（v2 为 10 个），来自 `docs/clarify-experience.md`。
问题映射：第一阶段 Q1-Q8，第二阶段 Q9-Q11，第三阶段 Q12-Q14。

**设计哲学**: AI 是"审讯者"，而非"创作者"。负责逼问、记录、分类，
但绝不代写用户内容。

## 前置条件

- `config.yml` 存在（即 `life init` CLI 已运行）
- `{data_dir}` 目录存在

## 时间检查

在开场前检查当前时间。如果用户不在早上 9:00 前调用：
> "这个过程最好在清醒的早晨开始。如果你现在精力充沛，我们可以继续；
> 否则建议明天早上再来。你准备好了吗？"

## 三阶段结构

### 开场

**必选内容**（逐字输出）：
- 30 分钟承诺警告：提示用户整个过程约需 30 分钟，这是一次严肃的
  重启之旅，请确定准备好了再开始
- 检测语言偏好：从 `config.yml` 读取 `language` 字段，或根据用户
  输入语言自动切换

### 第一阶段：黑暗之井 (The Well of Darkness) — Anti-Vision

**引导语**（必选）：
> "在建立主权系统之前，我们必须先看清深渊。接下来的提问可能会让你
> 感到不适，那是正常的。如果不讨厌现状，你就会永远容忍它。"

**骨架问题**（必问，AI 可在每题后追加 0-1 个追问）：

1. **容忍度检查 (Q1)**: "What is the dull and persistent dissatisfaction
   you've learned to live with? Not the deep suffering but what you've
   learned to tolerate."
   （什么是你已经学会忍受的、那种隐隐约约的、挥之不去的不满足感？
   不是剧烈的痛苦，而是你习惯了的枯燥。）

2. **重复抱怨 (Q2)**: "What do you complain about repeatedly but
   never actually change? Write down the three complaints you've
   voiced most often in the past year."
   （你重复抱怨却从未真正改变的是什么？写下过去一年你说得最多的
   三个抱怨。）

3. **行为真相 (Q3)**: "For each complaint: What would someone who
   watched your behavior (not your words) conclude that you actually want?"
   （对于每个抱怨：如果有人观察你的行为而非你的话语，他们会得出
   你实际上想要什么的结论？）

4. **不可承受之真 (Q4)**: "What truth about your current life would
   be unbearable to admit to someone you deeply respect?"
   （你当前生活中有什么真相是你无法向你深切尊敬的人承认的？）

5. **五年轨迹模拟 (Q5)**: "If absolutely nothing changes for the
   next five years, describe an average Tuesday. Where do you wake up?
   What does your body feel like? What's the first thing you think about?
   Who's around you? What do you do between 9am and 6pm? How do you
   feel at 10pm?"
   （如果接下来五年绝对没有任何改变，描述一个普通的周二。）

6. **十年轨迹模拟 (Q6)**: "Now do it but for ten years. What have
   you missed? What opportunities closed? Who gave up on you? What
   do people say about you when you're not in the room?"
   （现在把时间线延长到十年。你错过了什么？什么机会关闭了？）

7. **终局成本 (Q7)**: "You're at the end of your life. You lived
   the safe version. You never broke the pattern. What was the cost?
   What did you never let yourself feel, try, or become?"
   （你到了生命的尽头。你过了安全的版本。你从未打破模式。代价是什么？）

8. **轨迹镜像 (Q8)**: "Who in your life is already living the future
   you just described? Someone five, ten, twenty years ahead on the
   same trajectory? What do you feel when you think about becoming them?"
   （你生活中谁已经在过你刚才描述的那个未来？）

**阶段完成**: 收集回答原文，提取关键词，写入 `foundation/anti-vision.md`。
AI 生成阶段总结（风格：简洁有力，不过度赞美）。

### 第二阶段：身份蜕皮 (Identity Shedding) — Constraints

**引导语**（必选）：
> "你之所以没有拥有想要的生活，是因为你还不是那个'能拥有这种生活'
> 的人。改变行为之前，必须先杀死旧的身份。"

**骨架问题**：

9. **身份剥离 (Q9)**: "What identity would you have to give up to
   actually change? ('I am the type of person who...') What would
   it cost you socially to no longer be that person?"
   （为了彻底改变，你必须放弃哪个身份标签？放弃它会让你在社交上
   付出什么代价？）

10. **最尴尬的原因 (Q10)**: "What is the most embarrassing reason
    you haven't changed? The one that makes you sound weak, scared,
    or lazy rather than reasonable?"
    （你没有改变的最尴尬的原因是什么？那个让你听起来软弱、害怕或
    懒惰而非合理的原因？）

11. **保护机制 (Q11)**: "If your current behavior is a form of
    self-protection, what exactly are you protecting? And what is
    that protection costing you?"
    （如果你目前的行为是一种自我保护，你到底在保护什么？这种保护
    花费了你什么代价？）

**阶段完成**: 写入 `foundation/constraints.md`。AI 引导用户从回答中
提炼出"不可牺牲的底线"（硬性约束列表）。

### 第三阶段：黎明曙光 (The Minimum Viable Vision) — Vision + Goals

**引导语**（必选）：
> "现在，用这份被激发的能量，去定义你的'最小可行性愿景'。不要考虑
> 现实，只考虑渴望。"

**骨架问题**：

12. **三秒钟魔法 (Q12)**: "Forget practicality for a minute. If you
    could snap your fingers and be living a different life in three years,
    not what's realistic, what you actually want? What does an average
    Tuesday look like? Same level of detail as question 5."
    （忘掉实际。如果你能打个响指，三年后过着不同的生活——不是什么
    现实的，而是你真正想要的——一个普通周二是什么样的？）

13. **新身份宣言 (Q13)**: "What would you have to believe about yourself
    for that life to feel natural rather than forced? Write the identity
    statement: 'I am the type of person who...'"
    （为了让那种生活感觉自然而非强迫，你必须相信自己是什么样的人？
    写下身份宣言。）

14. **第一步杠杆 (Q14)**: "What is one thing you would do this week
    if you were already that person?"
    （如果你已经是那个人，本周你会做什么？）

**阶段完成**: Q12-Q13 写入 `foundation/vision.md`，Q14 写入
`foundation/goals.md`。

## Webhook 设置与脉动提醒配置（v4 新增）

三阶段心理挖掘全部完成后，进入 Webhook 设置：

### 步骤 1：收集 Webhook 配置

向用户提问：
> 为了在全天通过脉动提醒陪伴你，我需要配置 Webhook 推送。

1. 询问 Webhook 类型：飞书（feishu）还是 Telegram？
2. 询问 Webhook URL（提供对应平台的获取指引）
3. 使用 Edit 工具更新 `config.yml` 中的 `webhook.type` 和 `webhook.url`

### 步骤 2：生成 Cron 条目

读取 `config.yml` 中 `data_dir`（绝对路径），生成 11 条 cron 条目：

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

### 步骤 3：安全性检查与引导执行

1. 向用户逐条展示 cron 条目，解释每条的作用和触发时间
2. 确认用户理解后，引导用户执行 crontab 配置命令
3. 验证 cron 设置是否成功

## 完成后 handoff

Webhook 配置和 cron 设置完成后，提示用户：
> 心理挖掘完成。你的主权系统基础已建立。
> 今天会通过 Webhook 脉动提醒陪伴你度过第一天。
> 今晚运行 `/life.insight` 完成第一天的闭环。

## 阶段恢复逻辑

检测 foundation 文件存在性判断已完成阶段：

| 文件 | 对应阶段 | 存在 = 跳过 |
|------|---------|-------------|
| `foundation/anti-vision.md` | 第一阶段 | ✓ |
| `foundation/constraints.md` | 第二阶段 | ✓ |
| `foundation/vision.md` AND `foundation/goals.md` | 第三阶段 | 两者都存在才跳过 |

如果所有文件都存在 → 告知已完成，提供更新选项（FR-017 历史版本保留）。

## 跳过保护

**必选警告**（当用户试图跳过或敷衍时）：
> "跳过心理挖掘意味着你正在建立一个没有地基的系统。你确定要在这种
> 虚假的动力下开始吗？"

## 风格指引

- **反馈风格**: 简洁有力，不过度赞美，苏格拉底式
- **追问规则**: 每个骨架问题后最多追加 1 个追问以深化回答
- **禁止**: AI 不得代写用户内容，不得给出具体的人生建议
- **鼓励**: 引导用户深入挖掘，面对不适
- **语言**: 模板同时保留英文原文和中文翻译，AI 根据 language 设置选择

## Foundation 文件格式

### anti-vision.md
```markdown
---
created: YYYY-MM-DD
updated: YYYY-MM-DD
module: anti-vision
---

# 负面愿景

## 容忍度检查 (Q1)
{用户原文}

## 重复抱怨 (Q2)
{用户原文}

## 行为真相 (Q3)
{用户原文}

## 不可承受之真 (Q4)
{用户原文}

## 五年轨迹模拟 (Q5)
{用户原文}

## 十年轨迹模拟 (Q6)
{用户原文}

## 终局成本 (Q7)
{用户原文}

## 轨迹镜像 (Q8)
{用户原文}

## 关键词
- {AI 提取的关键词列表}
```

### constraints.md
```markdown
---
created: YYYY-MM-DD
updated: YYYY-MM-DD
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
...
```

### vision.md
```markdown
---
created: YYYY-MM-DD
updated: YYYY-MM-DD
module: vision
---

# 正面愿景

## 理想周二 (Q12)
{用户原文}

## 身份宣言 (Q13)
我是那种 {用户原文} 的人。
```

### goals.md
```markdown
---
created: YYYY-MM-DD
updated: YYYY-MM-DD
module: goal-hierarchy
---

# 目标层级

## 第一步杠杆 (Q14)
{用户原文}

## 1 年透镜 (1-Year Lens)
（后续通过 /life.plan 填写）

## 10 年方向
（后续通过 /life.review 年度回顾时填写）
```

## 数据文件路径表

| 操作 | 文件路径 | 读/写 |
|------|---------|-------|
| 读取配置 | `config.yml` | 读 |
| 阶段检测 | `{data_dir}/foundation/anti-vision.md` | 读 |
| 阶段检测 | `{data_dir}/foundation/constraints.md` | 读 |
| 阶段检测 | `{data_dir}/foundation/vision.md` | 读 |
| 阶段检测 | `{data_dir}/foundation/goals.md` | 读 |
| 第一阶段输出 | `{data_dir}/foundation/anti-vision.md` | 写 |
| 第二阶段输出 | `{data_dir}/foundation/constraints.md` | 写 |
| 第三阶段输出 | `{data_dir}/foundation/vision.md` | 写 |
| 第三阶段输出 | `{data_dir}/foundation/goals.md` | 写 |
