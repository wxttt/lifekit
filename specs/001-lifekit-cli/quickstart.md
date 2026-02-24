# 快速启动指南：LifeKit (v4)

**功能分支**: `001-lifekit-cli`
**日期**: 2026-02-09

## 前提条件

- Node.js 20+ LTS
- npm（或 pnpm/yarn）
- Claude Code（或其他支持 `.claude/commands/` 的 AI Agent）

## 安装

```bash
npm install -g life
```

## 快速开始

### 第一天：完整体验流程

#### 1. 环境初始化（CLI，零交互）

```bash
life init
```

几秒钟内完成：
- 在项目根目录创建 `config.yml`（webhook 默认启用）
- 创建数据子目录（`foundation/`、`daily/`、`projects/` 等）
- 复制 9 个 Agent 指令文件到 `.claude/commands/`
- 复制 `life-push.sh` 脉动提醒推送脚本

可选参数：
```bash
life init --language zh-CN              # 指定语言
life init --data-dir ~/other-project    # 自定义数据目录
life init --json                        # JSON 输出
```

#### 2. 早晨：心理挖掘仪式（约 30 分钟）

```bash
# 在 life init 的同一目录下启动 Claude
claude
```

在 Agent 环境中运行：

```
/life.init
```

Agent 进入三阶段沉浸式引导（14 个骨架问题，苏格拉底式对话）：

1. **第一阶段：黑暗之井** — 8 个问题构建负面愿景（Anti-Vision）
2. **第二阶段：身份蜕皮** — 3 个问题确立硬性约束（Constraints）
3. **第三阶段：黎明曙光** — 3 个问题建立正面愿景和目标（Vision + Goals）

支持按阶段恢复：已完成的阶段自动跳过。

完成三阶段后，Agent 会引导你：
- 配置 Webhook（飞书/Telegram）推送脉动提醒
- 设置 cron 定时任务（Agent 生成条目并引导执行）

#### 3. 全天：脉动提醒（自动）

第一天收到全套脉动提醒（6 固定 + 3 随机 + 早晚提醒），
打断"自动驾驶模式"，引发即时反思。

#### 4. 晚间：洞察反思

```
/life.insight
```

回答 4 个深度反思问题，提炼 Anti-Vision 和 Vision 压缩句。
这两个压缩句将成为你每天的"锚点"。

#### 5. 主线锻造

```
/life.plan
```

三步对齐法：
1. **主线唤醒** — 设定 1 年透镜（证据导向目标）
2. **月度副本锻造** — 定义 30 天交付物
3. **规则压力测试** — AI 审查计划是否违反你的硬性约束

完成后解锁 `/life.daily`。

---

### 第二天及以后

#### 早晨：每日任务设定

```
/life.daily
```

系统展示你的锚点（Win Condition + Stakes + Rules），
然后设定 2-3 个杠杆任务。

#### 全天：脉动提醒（自动）

Day 2+ 自动推送精简版脉动提醒：
早上 9:00 提醒运行 `/life.daily`，3 个随机反思问题，
晚上 10:00 提醒运行 `/life.insight`。

#### 碎片时间：快速记录

```
/life.capture 在公交车上想到了一个新的产品方向
```

#### 晚间：洞察反思

```
/life.insight
```

#### 周末：回顾校准

```
/life.review weekly
/life.review monthly
```

#### 随时：AI 总结

```
/life.summary
```

---

## 所有命令

```
# 第一天（按顺序）
/life.init          心理挖掘引导（14 个问题，3 阶段）
/life.insight       晚间洞察反思（4 个问题）
/life.plan          主线锻造（1 年透镜 + 月度 Boss Fight）

# 每日
/life.daily         每日杠杆任务管理
/life.capture       快速灵感记录
/life.insight       晚间洞察（每日复用）

# 定期
/life.review        周/月/年回顾
/life.summary       AI 进度总结与偏差检测
/life.remind        查看提醒
/life.config        配置管理
```

## 架构概览

```
┌─────────────────┐     ┌──────────────────────────────┐
│  life init       │     │      AI Agent (Claude)        │
│  (CLI, 零交互)   │────▶│                               │
│                  │     │  /life.init     心理挖掘引导   │
│  - 创建数据目录   │     │  /life.insight  晚间洞察       │
│  - 生成配置       │     │  /life.plan    主线锻造        │
│  - 复制指令文件   │     │  /life.daily   每日任务        │
│                  │     │  /life.review  回顾校准        │
└─────────────────┘     │  /life.capture 灵感记录        │
                        │  /life.summary AI总结          │
                        │  /life.remind  提醒查看        │
                        │  /life.config  配置管理        │
                        └──────────────────────────────┘
                                      │
                         读写 Markdown 文件
                                      ▼
                        ┌──────────────────────────────┐
                        │  ~/.lifekit/                  │
                        │  ├── foundation/ (愿景/约束)   │
                        │  ├── daily/     (每日数据)     │
                        │  ├── reviews/   (回顾记录)     │
                        │  ├── projects/  (月度项目)     │
                        │  └── reminders/ (提醒状态)     │
                        └──────────────────────────────┘
                                      │
                              cron 调度
                                      ▼
                        ┌──────────────────────────────┐
                        │  life-push.sh                 │
                        │  脉动提醒 → Webhook → 飞书/TG  │
                        └──────────────────────────────┘
```

## 数据目录结构

```
~/projects/my-life/            # 项目根目录（运行 life init 的目录）
├── config.yml                 # 配置文件（data_dir 为绝对路径，webhook 默认启用）
├── .claude/commands/          # Agent 指令文件（9 个 life.*.md）
├── foundation/                # 心理挖掘输出
│   ├── anti-vision.md         # 负面愿景（/life.init）
│   ├── constraints.md         # 硬性约束（/life.init）
│   ├── vision.md              # 正面愿景（/life.init）
│   ├── goals.md               # 目标层级（/life.init + /life.plan）
│   └── insight.md             # 晚间洞察（/life.insight）
├── daily/                     # 每日文件
├── projects/                  # 月度项目
├── reviews/                   # 回顾记录
│   ├── weekly/
│   ├── monthly/
│   └── yearly/
├── reminders/                 # 提醒状态
│   ├── pending.md
│   └── push-log.md
└── life-push.sh               # 脉动提醒推送脚本（cron 调度）
```

所有文件均为标准 Markdown，可用任何文本编辑器直接查看和编辑。

## 开发环境搭建

```bash
git clone <repo-url>
cd lifekit
npm install
npm run build
npm test          # Vitest
npm run dev       # watch 模式 (tsx)
```
