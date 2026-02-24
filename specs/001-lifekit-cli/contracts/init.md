# CLI 契约：life init (v4)

**命令**: `life init`
**类型**: CLI 命令（唯一的用户面 CLI 命令）
**关联 FR**: FR-001, FR-002, FR-018, FR-019
**版本**: v4 — data_dir 默认项目根目录，webhook 默认启用

## 签名

```
life init [--data-dir <path>] [--language <code>] [--json]
```

## 选项

| 选项 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `--data-dir <path>` | string | `.`（项目根目录） | 数据目录路径 |
| `--language <code>` | string | 自动检测 | 语言偏好（zh-CN, en, ja） |
| `--json` | boolean | false | JSON 格式输出 |

## 行为

### 首次运行

1. 确定语言：`--language` flag > `$LANG` 环境变量 > 默认 `en`
2. 确定 data_dir：`--data-dir` flag > 默认 `.`（解析为绝对路径）
3. 创建数据目录结构（`foundation/`, `daily/`, `reviews/`, `projects/`, `reminders/`）
4. 在项目根目录生成 `config.yml`（语言、data_dir 绝对路径、webhook 启用）
5. 复制 9 个 Agent 指令文件到 `.claude/commands/`
6. 创建 `reminders/pending.md` 初始文件
7. 复制 `life-push.sh` 推送脚本到数据目录
8. 输出完成信息，提示用户运行 `/life.init`

CLI **不**创建 foundation 文件（由 Agent `/life.init` 创建）。
CLI **不**配置 Webhook URL（由 Agent `/life.init` 末尾收集）。
CLI **不**包含任何交互式提示。

### 重复运行

- 检测 `config.yml` 已存在
- 告知环境已初始化，不覆盖已有数据
- 提示运行 `/life.init` 完成心理挖掘（如 foundation 文件不存在）

## 退出码

| 码 | 含义 |
|----|------|
| 0 | 初始化成功完成 |
| 1 | 通用错误 |

## stdout 输出

### 人类可读模式
```
✓ 数据目录已创建 → /Users/danny/projects/my-life
✓ 配置已保存 → /Users/danny/projects/my-life/config.yml
✓ Agent 指令已生成 → .claude/commands/ (9 个)
✓ 初始化完成

启动 AI Agent，运行 /life.init 开始你的心理挖掘之旅。
```

### JSON 模式
```json
{
  "status": "completed",
  "data_dir": "/Users/danny/projects/my-life",
  "config_path": "/Users/danny/projects/my-life/config.yml",
  "agent_commands": 9,
  "language": "zh-CN",
  "next_step": "/life.init"
}
```

## 前置条件

无（init 是系统入口命令）。

## 副作用

- 创建数据目录结构（含子目录）
- 在项目根目录创建 `config.yml`（`data_dir` 为绝对路径，`webhook.enabled: true`）
- 创建 `.claude/commands/life.*.md` 指令文件（9 个）
- 创建 `reminders/pending.md` 初始文件
- 复制 `life-push.sh` 到数据目录
- **不**创建 `foundation/` 下的内容文件（由 Agent 创建）
- **不**配置 Webhook URL（由 Agent `/life.init` 收集）
