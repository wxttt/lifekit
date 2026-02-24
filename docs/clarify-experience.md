# 体验优化文档

## 1. 命名改动

**变更内容**：将 AI Agent 内部的命令命名方式从 `lifekit.xxx` 改为 `life.xxx`，使命令更简洁。

**影响范围**：所有内部命令调用。

---

## 2. 第一天体验流程

### 2.1 初始化阶段 (`/life.init`)

**触发条件**：用户输入 `/life.init` 命令。

**时间检查**：
- 检查用户是否在早上 9:00 前调用该命令
- 如果不是，提醒用户最好从一天的早上开始

**执行流程**：第一天分为三个阶段

#### 阶段一：早晨问答（Morning Questions）

**执行时机**：用户执行 `/life.init` 时

**内容**：AI 依次抛出 14 个问题（详见第 4 节）

**说明**：当前 `/life.init` 过程中有 10 个问题，需要替换成新的 14 个问题，分类分阶段的原则保持不变。

**完成后操作**：
- 提醒用户会通过 Webhook 脉动提醒
- 解锁 `life.insight` 指令
- 告知用户需要在晚上执行 `/life.insight`

#### 阶段二：全天脉动提醒（All-Day Pulse Reminders）

**执行时机**：用户完成 `/life.init` 后自动开启

**提醒机制**：
- 通过 Webhook 发送问题，打断用户自动驾驶模式
- 使用 CRON 调度（Linux 方案，Windows 下方案待确定）

**问题组成**：
- 6 个固定时间问题（详见第 5.1 节）
- 3 个随机问题（详见第 5.2 节）
- 1 个晚间提醒（10:00pm）

**固定时间点**：
- 11:00am
- 1:30pm
- 3:15pm
- 5:00pm
- 7:30pm
- 9:00pm
- 10:00pm（提醒执行 `/life.insight`）

**随机提醒时间点**：在 11:00、14:00、16:00 这三个注意力容易涣散的时间点随机发送

#### 阶段三：晚间洞察（Evening Insight）

**触发条件**：用户主动执行 `/life.insight` 指令

**内容**：用户需要回答 4 个问题，需要记录用户的回答

**问题列表**：
1. After today, what feels most true about why you've been stuck?
2. What is the actual enemy? Name it clearly. Not circumstances. Not other people. The internal pattern or belief that has been running the show.
3. Write a single sentence that captures what you refuse to let your life become. This is your anti-vision compressed. It should make you feel something when you read it.
4. Write a single sentence that captures what you're building toward, knowing it will evolve. This is your vision MVP.

**完成后操作**：
- 记录用户回答
- 引导用户进行"主线锻造"
- 解锁 `/life.plan` 命令
- 引导用户执行 `/life.plan`

### 2.2 主线锻造阶段 (`/life.plan`)

**触发条件**：用户完成 `/life.insight` 后

**核心准则**：寻找"不可逆转的证据"

**1 年目标定义标准**："12个月后，哪一个具体的事实（One Fact）能证明我已经打破了循环？"

**示例对比**：

**错误的目标（结果导向）**：
- 我想赚 100 万
- 我想变瘦

**正确的透镜（证据导向）**：
- 我的副业收入连续三个月超过了我的工资，证明我不再依赖"金手铐"生存
- 我跑完了人生第一个半程马拉松且没有在中途停下，证明我不再是那个"交易生命力换取安全感"的懒惰版本

**要求**：确保 1 年主线（Mission）、1 月副本（Boss Fight）和每日动作（Quests）逻辑闭环，并且不违反用户的游戏规则（Constraints）。

#### 交互流程：三步对齐法

**第一步：主线唤醒（Mission Recall）**

- AI 读取用户前序内容
- 首先展示用户的主线任务
- 进行"意义确认"

**AI 提示语**："主权者，你昨晚定义了你的愿景【具体内容】，现在，为了让这个愿景落地，请设定你的 1 年透镜（1-Year Lens）。问自己：12个月后，哪一个具体的事实能向我证明我已经彻底打破了旧的循环？"

**目的**：防止用户在"执行阶段"开始产生"闪亮物体综合症（Shiny Object Syndrome）"，强迫其维持专注。

**第二步：月度副本锻造（Boss Fight Forging）**

- 引导用户定义接下来 30 天的具体交付物

**AI 提问**："为了让这个 1 年主线在 12 个月后成为现实，这接下来的 30 天，你必须拿下的'Boss'是谁？请定义一个具体的项目交付物（例如：完成 4 篇深度长文、上线一个 Landing Page）。"

**AI 追问**："这个副本能产生什么'掉落物'（即你本月需要习得的 Deep Generalist 技能）？比如写作技巧、AI 工具使用、或是某种销售模型？"

**第三步：规则压力测试（The Constitution Audit）**

- AI 读取用户的 constraints
- 对刚才定义的月度项目进行合规性审查

**AI 模拟逻辑示例**："检测到你的游戏规则中包含：'绝不牺牲 7 小时睡眠'。而你刚才定义的月度项目需要每天投入 4 小时深度工作。考虑到你目前的 9-5 工作，这是否会挤压你的规则边界？"

**用户动作**：如果检测到冲突，用户必须修改项目规模（减小 Boss 难度）或修改执行策略。

**完成后操作**：
- 记录用户书写的内容
- 第一天的任务完成
- 解锁 `/life.daily` 命令

---

## 3. 第二天及以后的体验流程

### 3.1 Webhook 提醒机制（从第二天开始）

**早上 9:00**：提醒用户使用 `/life.daily` 来设定当日任务

**随机提醒时间点**：在 11:00、14:00、16:00 这三个注意力容易涣散的时间点随机发送问题，避免用户进入自动驾驶模式。风格参考第 5.2 节的随机问题。

**晚上 10:00**：提醒用户使用 `/life.insight` 来进行一天的总结

**注意事项**：
- 在用户已经完成 plan 步骤的情况下，insight 步骤完成时只记录内容，不再提醒用户 plan

### 3.2 每日任务设定 (`/life.daily`)

**执行时机**：每天早上（从第二天开始）

**核心要素**（注意 Constraints 的检查）：

- **Win Condition (Vision)**：获胜条件（用户合成出的那一句话）
- **The Stakes (Anti-Vision)**：失败代价（用户绝对拒绝的那种生活）
- **Daily Quests (Levers)**：用户确立的 2-3 个杠杆任务
- **The Rules (Constraints)**：用户设定的硬性约束（底线）

---

## 4. 问题列表

### 4.1 早晨 14 个问题（用于 `/life.init`）

1. What is the dull and persistent dissatisfaction you've learned to live with? Not the deep suffering but what you've learned to tolerate. (If you don't hate it, you will tolerate it)

2. What do you complain about repeatedly but never actually change? Write down the three complaints you've voiced most often in the past year.

3. For each complaint: What would someone who watched your behavior (not your words) conclude that you actually want?

4. What truth about your current life would be unbearable to admit to someone you deeply respect?

5. If absolutely nothing changes for the next five years, describe an average Tuesday. Where do you wake up? What does your body feel like? What's the first thing you think about? Who's around you? What do you do between 9am and 6pm? How do you feel at 10pm?

6. Now do it but for ten years. What have you missed? What opportunities closed? Who gave up on you? What do people say about you when you're not in the room?

7. You're at the end of your life. You lived the safe version. You never broke the pattern. What was the cost? What did you never let yourself feel, try, or become?

8. Who in your life is already living the future you just described? Someone five, ten, twenty years ahead on the same trajectory? What do you feel when you think about becoming them?

9. What identity would you have to give up to actually change? ("I am the type of person who...") What would it cost you socially to no longer be that person?

10. What is the most embarrassing reason you haven't changed? The one that makes you sound weak, scared, or lazy rather than reasonable?

11. If your current behavior is a form of self-protection, what exactly are you protecting? And what is that protection costing you?

12. Forget practicality for a minute. If you could snap your fingers and be living a different life in three years, not what's realistic, what you actually want? What does an average Tuesday look like? Same level of detail as question 5.

13. What would you have to believe about yourself for that life to feel natural rather than forced? Write the identity statement: "I am the type of person who..."

14. What is one thing you would do this week if you were already that person?

### 4.2 晚间洞察 4 个问题（用于 `/life.insight`）

1. After today, what feels most true about why you've been stuck?

2. What is the actual enemy? Name it clearly. Not circumstances. Not other people. The internal pattern or belief that has been running the show.

3. Write a single sentence that captures what you refuse to let your life become. This is your anti-vision compressed. It should make you feel something when you read it.

4. Write a single sentence that captures what you're building toward, knowing it will evolve. This is your vision MVP.

---

## 5. Webhook 脉动提醒问题

### 5.1 固定时间问题（6 个 + 1 个提醒）

**发送时间**：按以下固定时间点发送

- **11:00am**: What am I avoiding right now by doing what I'm doing?
- **1:30pm**: If someone filmed the last two hours, what would they conclude I want from my life?
- **3:15pm**: Am I moving toward the life I hate or the life I want?
- **5:00pm**: What's the most important thing I'm pretending isn't important?
- **7:30pm**: What did I do today out of identity protection rather than genuine desire? (Hint: it's most things you do)
- **9:00pm**: When did I feel most alive today? When did I feel most dead?
- **10:00pm**: Don't forget to run `/life.insight` in your AI Agent, to Entering A Season Of Progress

### 5.2 随机问题（3 个）

**发送时间**：在 11:00、14:00、16:00 这三个时间点随机发送

**问题列表**：

1. What would change if I stopped needing people to see me as [the identity you wrote in question 10]?
2. Where in my life am I trading aliveness for safety?
3. What's the smallest version of the person I want to become that I could be tomorrow?
