# 快速启动指南：LifeKit

**功能分支**: `001-lifekit-cli`
**日期**: 2026-02-07

## 前提条件

- Node.js 20+ LTS
- npm（或 pnpm/yarn）
- Claude Code（或其他支持 `.claude/commands/` 的 AI Agent）

## 安装

```bash
npm install -g lifekit
```

## 快速开始

### 1. 初始化（唯一的 CLI 命令）

```bash
lifekit init
```

系统将引导你完成：

1. **语言偏好** — 选择系统输出语言（zh-CN, en 等）
2. **负面愿景** — 定义你绝对无法忍受的生活状态
3. **正面愿景** — 描绘你跨维度的理想未来
4. **硬性约束** — 设定转型过程中不可牺牲的底线
5. **目标层级** — 从 10 年方向到月度项目
6. **导师栈** — 选择 3-5 位值得研究的榜样
7. **Webhook 配置**（可选）— 飞书或 Telegram 提醒推送

完成后：
- 数据保存在 `~/.lifekit/` 目录（所有文件均为 Markdown）
- Agent 指令文件生成在 `.claude/commands/lifekit.*.md`
- Webhook 推送脚本生成在 `~/.lifekit/lifekit-push.sh`（如启用）

### 2. 启动 AI Agent

```bash
# 在 lifekit init 的同一目录下启动 Claude
claude
```

### 3. 通过 Slash Command 使用 LifeKit

在 Agent 环境中，所有日常操作通过 slash command 完成：

```
# 每日杠杆任务管理
/lifekit.daily

# 快速灵感记录（通勤间隙等碎片时间）
/lifekit.capture 在公交车上想到了一个新的产品方向

# 周/月/年回顾
/lifekit.review weekly
/lifekit.review monthly

# 查看提醒和被动接受信息
/lifekit.remind

# AI 驱动的进度总结与偏差检测（需 4 周以上数据）
/lifekit.summary

# 查看或修改配置
/lifekit.config
```

### 4. Webhook 提醒推送（可选）

如果初始化时配置了 Webhook，可用 cron 定时推送提醒：

```bash
# 编辑 crontab
crontab -e

# 每天早 8 点推送提醒到飞书/Telegram
0 8 * * * ~/.lifekit/lifekit-push.sh
```

## 架构概览

```
┌─────────────────┐     ┌──────────────────────────────┐
│  lifekit init   │     │      AI Agent (Claude)        │
│  (CLI, 一次性)  │────▶│                               │
│                 │     │  /lifekit.daily   每日任务    │
│  - 创建数据目录  │     │  /lifekit.review  回顾校准    │
│  - 引导初始化    │     │  /lifekit.capture 灵感记录    │
│  - 生成指令文件  │     │  /lifekit.summary AI总结     │
│  - 生成推送脚本  │     │  /lifekit.remind  提醒查看    │
└─────────────────┘     │  /lifekit.config  配置管理    │
                        └──────────────────────────────┘
                                      │
                         读写 Markdown 文件
                                      ▼
                        ┌──────────────────────────────┐
                        │  ~/.lifekit/                  │
                        │  ├── foundation/ (愿景/目标)  │
                        │  ├── daily/     (每日数据)    │
                        │  ├── reviews/   (回顾记录)    │
                        │  ├── projects/  (月度项目)    │
                        │  └── reminders/ (提醒状态)    │
                        └──────────────────────────────┘
                                      │
                              cron 调度推送
                                      ▼
                        ┌──────────────────────────────┐
                        │  lifekit-push.sh             │
                        │  → 飞书 / Telegram Webhook   │
                        └──────────────────────────────┘
```

## 数据目录结构

```
~/.lifekit/
├── config.yml              # 配置文件
├── foundation/             # 初始化数据（愿景、约束、目标、导师）
├── daily/                  # 每日文件（任务、热情块、日志）
├── projects/               # 月度项目
├── reviews/                # 回顾记录
│   ├── weekly/
│   ├── monthly/
│   └── yearly/
├── reminders/              # 提醒状态
│   ├── pending.md
│   └── push-log.md
└── lifekit-push.sh         # Webhook 推送脚本（如启用）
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
