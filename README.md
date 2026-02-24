<p align="center">
  <h1 align="center">LifeKit</h1>
  <p align="center">
    A CLI that scaffolds a local, Markdown-based life operating system<br/>
    powered by AI Agent commands.
  </p>
  <p align="center">
    <a href="https://www.npmjs.com/package/@wxttt/life-kit"><img src="https://img.shields.io/npm/v/@wxttt/life-kit.svg" alt="npm version"></a>
    <a href="https://github.com/wxttt/life-kit/blob/main/LICENSE"><img src="https://img.shields.io/npm/l/@wxttt/life-kit.svg" alt="license"></a>
    <img src="https://img.shields.io/node/v/@wxttt/life-kit.svg" alt="node version">
  </p>
  <p align="center">
    English | <a href="./README.zh-CN.md">中文</a>
  </p>
</p>

---

## What is LifeKit?

LifeKit does **one thing**: run `life init` to generate config, data directories, and 9 Agent slash commands. Everything else happens inside your AI Agent.

Inspired by [Dan Koe](https://www.dankoe.com/)'s sovereignty framework, the system is built around three psychological anchors:

- **Anti-Vision** -- the life you refuse to live
- **Constraints** -- the lines you will not cross
- **Vision** -- the direction you're building toward

> Most goal-tracking tools optimize for input (more fields, more dashboards).
> LifeKit optimizes for **confrontation** -- forcing you to face what you're avoiding,
> define what you refuse to become, and act on what actually matters.

All data stays local as plain Markdown files. No cloud, no lock-in, version-controllable with Git.

## Requirements

- Node.js >= 20
- [Claude Code](https://docs.anthropic.com/en/docs/claude-code) (currently the only supported AI Agent platform)

## Install

```bash
npm install -g @wxttt/life-kit
```

Or build from source:

```bash
git clone https://github.com/wxttt/life-kit.git && cd life-kit
npm install && npm run build && npm link
```

## Quick Start

```bash
# 1. Create your project directory and initialize
mkdir ~/my-life && cd ~/my-life
life init

# 2. Launch Claude Code in the same directory
claude

# 3. Start the 3-phase psychological excavation (Day 1, ~30 min)
/life.init

# 4. Evening reflection -- distill your compression sentences
/life.insight

# 5. Forge your main quest -- 1-year lens + monthly project
/life.plan

# 6. From Day 2 onward -- daily loop
/life.daily
```

## CLI Reference

```bash
life init [options]
```

| Option              | Description                    | Default     |
|---------------------|--------------------------------|-------------|
| `--data-dir <path>` | Target directory for all files | `.` (cwd)   |
| `--language <code>` | Language (`zh-CN`, `en`, `ja`) | auto-detect |
| `--json`            | Output result as JSON          | `false`     |

**Examples:**

```bash
life init                          # Initialize in current directory
life init --data-dir ~/my-life     # Initialize in ~/my-life
life init --language en            # Force English
life init --json                   # Machine-readable output
```

## Agent Commands

After `life init`, 9 slash commands are available in Claude Code:

### Day 1 (sequential)

| Command         | Purpose                                                          |
|-----------------|------------------------------------------------------------------|
| `/life.init`    | 3-phase psychological excavation (Anti-Vision, Constraints, Vision) |
| `/life.insight` | Evening reflection -- distill compression sentences              |
| `/life.plan`    | Forge main quest: 1-year lens + monthly Boss Fight               |

### Daily Loop

| Command          | Purpose                                              |
|------------------|------------------------------------------------------|
| `/life.daily`    | Set 1-3 leverage tasks, log passion time blocks      |
| `/life.capture`  | Zero-friction idea capture (commute, walk, queue)    |
| `/life.insight`  | Evening reflection (reused daily)                    |
| `/life.remind`   | View pending reminders and resilience messages       |

### Periodic

| Command          | Purpose                                              |
|------------------|------------------------------------------------------|
| `/life.review`   | Weekly / monthly / yearly review & calibration       |
| `/life.summary`  | AI-driven progress summary & drift detection (28d+)  |
| `/life.config`   | View and modify system configuration                 |

### Lifecycle

```
                    life init (CLI, one-time)
                           │
              ┌────────────┼────────────┐
              ▼            ▼            ▼
         /life.init   /life.insight  /life.plan
         (excavation)  (reflection)  (main quest)
              │            │            │
              └────────────┼────────────┘
                           ▼
                  ┌── Daily Loop ──┐
                  │                │
           /life.daily        /life.insight
           /life.capture      /life.remind
                  │                │
                  └───────┬────────┘
                          ▼
                 ┌── Periodic ──┐
                 │              │
           /life.review   /life.summary
           (week/month)    (28d+ data)
```

## Directory Structure

After running `life init --data-dir ./my-life`:

```
my-life/
├── config.yml                  # System configuration
├── .claude/commands/           # 9 Agent command files (life.*.md)
└── data/
    ├── foundation/             # Psychological excavation output
    │   ├── anti-vision.md      #   The life you refuse to live
    │   ├── constraints.md      #   Hard rules you will not break
    │   ├── vision.md           #   Direction you're building toward
    │   ├── goals.md            #   Goal hierarchy
    │   └── insight.md          #   Compression sentences (evolving)
    ├── daily/                  # Daily logs (YYYY-MM-DD.md)
    ├── projects/               # Monthly Boss Fight projects
    ├── reviews/
    │   ├── weekly/
    │   ├── monthly/
    │   └── yearly/
    ├── reminders/
    │   ├── pending.md
    │   └── push-log.md
    └── life-push.sh            # Cron-driven pulse reminder script
```

All files are standard Markdown with YAML frontmatter.
Open them in any editor, diff them with Git, grep them with ripgrep.

## Pulse Reminders (Optional)

LifeKit includes a push script for automated reminders via **Feishu** or **Telegram** webhooks.

```bash
# 1. Configure webhook URL in Claude Code
/life.config

# 2. Set up cron
crontab -e
```

```cron
# Morning -- start your day
0  9 * * * ~/my-life/data/life-push.sh

# Midday -- random reflection prompts
0 11 * * * ~/my-life/data/life-push.sh
0 14 * * * ~/my-life/data/life-push.sh --random

# Evening -- close the loop
0 22 * * * ~/my-life/data/life-push.sh
```

## Limitations

| Limitation | Detail |
|------------|--------|
| **Claude Code only** | Agent commands use `.claude/commands/`. Cursor, Windsurf, Copilot not yet supported. |
| **Local only** | No cloud sync. Use Git for backup. |
| **Terminal only** | No mobile app or web UI. |
| **Single user** | No multi-user or team features. |
| **28-day minimum** | `/life.summary` drift detection requires sufficient history. |

## Development

```bash
git clone https://github.com/wxttt/life-kit.git
cd life-kit
npm install        # Install dependencies
npm run build      # Compile TypeScript
npm test           # Run tests (Vitest, 74 cases)
npm run dev        # Watch mode (tsx)
```

### Tech Stack

| Layer      | Technology                    |
|------------|-------------------------------|
| Runtime    | Node.js 20+, TypeScript 5.x  |
| CLI        | commander                     |
| Validation | zod                           |
| Config     | yaml                          |
| Filesystem | fs-extra                      |
| Test       | vitest                        |

4 production dependencies. No database. No backend.

## Contributing

1. Fork the repo
2. Create your feature branch (`git checkout -b feat/my-feature`)
3. Commit your changes (`git commit -m 'feat: add my feature'`)
4. Push to the branch (`git push origin feat/my-feature`)
5. Open a Pull Request

## License

[MIT](LICENSE)
