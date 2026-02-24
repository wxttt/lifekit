<p align="center">
  <h1 align="center">LifeKit</h1>
  <p align="center">
    一个 CLI 工具，一键搭建基于 Markdown 的本地生命操作系统，<br/>
    通过 AI Agent 指令驱动你的自我进化。
  </p>
  <p align="center">
    <a href="https://www.npmjs.com/package/@wxttt/life-kit"><img src="https://img.shields.io/npm/v/@wxttt/life-kit.svg" alt="npm version"></a>
    <a href="https://github.com/wxttt/life-kit/blob/main/LICENSE"><img src="https://img.shields.io/npm/l/@wxttt/life-kit.svg" alt="license"></a>
    <img src="https://img.shields.io/node/v/@wxttt/life-kit.svg" alt="node version">
  </p>
  <p align="center">
    <a href="./README.md">English</a> | 中文
  </p>
</p>

---

## LifeKit 是什么？

LifeKit 只做**一件事**：运行 `life init` 生成配置文件、数据目录和 9 个 Agent 斜杠命令。其余一切都在 AI Agent 中完成。

灵感来自 [Dan Koe](https://www.dankoe.com/) 的主权框架，系统围绕三个心理锚点构建：

- **Anti-Vision（负面愿景）** -- 你拒绝活成的样子
- **Constraints（硬性约束）** -- 你绝不跨越的底线
- **Vision（正面愿景）** -- 你正在构建的方向

> 大多数目标追踪工具在优化输入（更多字段、更多仪表盘）。
> LifeKit 优化的是**对抗** -- 迫使你面对正在逃避的东西，
> 定义你拒绝成为的人，然后在真正重要的事情上行动。

所有数据以纯 Markdown 文件的形式保存在本地。无云端、无锁定、可用 Git 版本控制。

## 环境要求

- Node.js >= 20
- [Claude Code](https://docs.anthropic.com/en/docs/claude-code)（目前唯一支持的 AI Agent 平台）

## 安装

```bash
npm install -g @wxttt/life-kit
```

或从源码构建：

```bash
git clone https://github.com/wxttt/life-kit.git && cd life-kit
npm install && npm run build && npm link
```

## 快速开始

```bash
# 1. 创建项目目录并初始化
mkdir ~/my-life && cd ~/my-life
life init

# 2. 在同一目录下启动 Claude Code
claude

# 3. 开始三阶段心理挖掘（第一天，约 30 分钟）
/life.init

# 4. 晚间洞察反思 -- 提炼压缩句
/life.insight

# 5. 主线锻造 -- 1 年透镜 + 月度项目
/life.plan

# 6. 从第二天开始 -- 每日循环
/life.daily
```

## CLI 参考

```bash
life init [options]
```

| 参数                | 说明                             | 默认值      |
|--------------------|----------------------------------|-------------|
| `--data-dir <path>` | 所有文件的目标目录               | `.`（当前目录）|
| `--language <code>` | 语言偏好（`zh-CN`、`en`、`ja`）  | 自动检测     |
| `--json`            | 以 JSON 格式输出结果             | `false`      |

**示例：**

```bash
life init                          # 在当前目录初始化
life init --data-dir ~/my-life     # 在 ~/my-life 下初始化
life init --language zh-CN         # 强制中文
life init --json                   # 机器可读输出
```

## Agent 指令

`life init` 完成后，9 个斜杠命令可在 Claude Code 中使用：

### 第一天（按顺序执行）

| 命令            | 用途                                                   |
|-----------------|-------------------------------------------------------|
| `/life.init`    | 三阶段心理挖掘（Anti-Vision → Constraints → Vision）    |
| `/life.insight` | 晚间洞察反思 -- 提炼 Anti-Vision 和 Vision 压缩句       |
| `/life.plan`    | 主线锻造：1 年透镜 + 月度 Boss Fight 项目               |

### 每日循环

| 命令             | 用途                                    |
|------------------|-----------------------------------------|
| `/life.daily`    | 设定 1-3 个杠杆任务，记录热情时间块       |
| `/life.capture`  | 零摩擦灵感记录（通勤、散步、排队时使用）   |
| `/life.insight`  | 晚间洞察（每日复用）                      |
| `/life.remind`   | 查看待递送提醒和心理韧性信息              |

### 周期性

| 命令             | 用途                                      |
|------------------|------------------------------------------|
| `/life.review`   | 周 / 月 / 年回顾与校准                    |
| `/life.summary`  | AI 驱动的进度总结与偏差检测（需 28 天数据） |
| `/life.config`   | 查看和修改系统配置                         |

### 生命周期

```
                    life init（CLI，一次性）
                           │
              ┌────────────┼────────────┐
              ▼            ▼            ▼
         /life.init   /life.insight  /life.plan
         （心理挖掘）  （晚间洞察）   （主线锻造）
              │            │            │
              └────────────┼────────────┘
                           ▼
                  ┌── 每日循环 ──┐
                  │              │
           /life.daily      /life.insight
           /life.capture    /life.remind
                  │              │
                  └──────┬───────┘
                         ▼
                 ┌── 周期回顾 ──┐
                 │              │
           /life.review   /life.summary
           （周/月/年）    （28 天后可用）
```

## 目录结构

运行 `life init --data-dir ./my-life` 后：

```
my-life/
├── config.yml                  # 系统配置
├── .claude/commands/           # 9 个 Agent 指令文件（life.*.md）
└── data/
    ├── foundation/             # 心理挖掘输出
    │   ├── anti-vision.md      #   你拒绝活成的样子
    │   ├── constraints.md      #   你绝不跨越的底线
    │   ├── vision.md           #   你正在构建的方向
    │   ├── goals.md            #   目标层级
    │   └── insight.md          #   压缩句（持续演化）
    ├── daily/                  # 每日日志（YYYY-MM-DD.md）
    ├── projects/               # 月度 Boss Fight 项目
    ├── reviews/
    │   ├── weekly/
    │   ├── monthly/
    │   └── yearly/
    ├── reminders/
    │   ├── pending.md
    │   └── push-log.md
    └── life-push.sh            # 脉动提醒推送脚本（cron 调度）
```

所有文件均为标准 Markdown + YAML frontmatter 格式。
可用任何编辑器查看、用 Git 追踪变更、用 ripgrep 搜索内容。

## 脉动提醒（可选）

LifeKit 内置推送脚本，支持通过**飞书**或 **Telegram** Webhook 自动发送脉动提醒。

```bash
# 1. 在 Claude Code 中配置 Webhook URL
/life.config

# 2. 设置 cron 定时任务
crontab -e
```

```cron
# 早晨 -- 开启新的一天
0  9 * * * ~/my-life/data/life-push.sh

# 日间 -- 随机反思提示
0 11 * * * ~/my-life/data/life-push.sh
0 14 * * * ~/my-life/data/life-push.sh --random

# 晚间 -- 完成闭环
0 22 * * * ~/my-life/data/life-push.sh
```

## 使用限制

| 限制项 | 说明 |
|--------|------|
| **仅支持 Claude Code** | Agent 指令使用 `.claude/commands/` 约定，暂不支持 Cursor、Windsurf、Copilot 等平台 |
| **纯本地存储** | 无云端同步，可用 Git 备份 |
| **仅限终端** | 无移动端 App 或 Web UI |
| **单用户** | 不支持多用户或团队协作 |
| **28 天最低数据量** | `/life.summary` 偏差检测需要足够的历史数据 |

## 开发

```bash
git clone https://github.com/wxttt/life-kit.git
cd life-kit
npm install        # 安装依赖
npm run build      # 编译 TypeScript
npm test           # 运行测试（Vitest，74 个用例）
npm run dev        # 监听模式（tsx）
```

### 技术栈

| 层       | 技术                          |
|----------|-------------------------------|
| 运行时   | Node.js 20+, TypeScript 5.x  |
| CLI      | commander                     |
| 校验     | zod                           |
| 配置     | yaml                          |
| 文件系统 | fs-extra                      |
| 测试     | vitest                        |

4 个生产依赖。无数据库。无后端。

## 参与贡献

1. Fork 本仓库
2. 创建特性分支（`git checkout -b feat/my-feature`）
3. 提交更改（`git commit -m 'feat: add my feature'`）
4. 推送到分支（`git push origin feat/my-feature`）
5. 发起 Pull Request

## 许可证

[MIT](LICENSE)
