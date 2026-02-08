# CLI 契约：lifekit init

**命令**: `lifekit init`
**类型**: CLI 命令（唯一的用户面 CLI 命令）
**关联 FR**: FR-001, FR-002, FR-011, FR-017, FR-018, FR-019

## 签名

```
lifekit init [--resume] [--module <name>] [--json] [--data-dir <path>]
```

## 选项

| 选项 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `--resume` | boolean | false | 从上次中断处继续（FR-001 验收 2） |
| `--module <name>` | string | — | 指定更新单个模块（FR-017） |
| `--json` | boolean | false | JSON 格式输出 |
| `--data-dir <path>` | string | `~/.lifekit` | 数据目录路径 |

## 行为

### 首次运行

1. 询问用户语言偏好（FR-019）
2. 创建数据目录结构和 `config.yml`
3. 依次引导用户定义：
   - 负面愿景（Anti-Vision）
   - 正面愿景（Vision）
   - 硬性约束（Constraints）
   - 目标层级（Goal Hierarchy）
   - 导师栈（Mentor Stack）
4. 为每个模块创建对应 Markdown 文件到 `foundation/` 目录
5. 询问 Webhook 配置（可选，FR-011）
6. 在 `.claude/commands/` 目录生成 LifeKit Agent 指令文件（FR-002）
7. 如 Webhook 启用，生成推送脚本 `lifekit-push.sh`（FR-011）
8. 创建空目录结构：`daily/`、`reviews/`、`projects/`、`reminders/`

### 恢复运行（--resume）

- 检测已存在的 `foundation/` 文件
- 从第一个缺失的模块继续
- 不覆盖已有数据

### 重复运行

- 告知初始化已完成
- 提供选择更新任意模块的交互菜单
- 更新时保留历史版本（FR-017）

## 退出码

| 码 | 含义 |
|----|------|
| 0 | 初始化成功完成 |
| 1 | 通用错误 |

## stdout 输出

### 人类可读模式
```
✓ 语言偏好已设置：zh-CN
✓ 负面愿景已保存 → ~/.lifekit/foundation/anti-vision.md
✓ 正面愿景已保存 → ~/.lifekit/foundation/vision.md
✓ 硬性约束已保存 → ~/.lifekit/foundation/constraints.md
✓ 目标层级已保存 → ~/.lifekit/foundation/goal-hierarchy.md
✓ 导师栈已保存 → ~/.lifekit/foundation/mentors.md
✓ Agent 指令已生成 → .claude/commands/
✓ 推送脚本已生成 → ~/.lifekit/lifekit-push.sh
初始化完成。在此目录启动 AI Agent，使用 /lifekit.daily 开始你的第一天。
```

### JSON 模式
```json
{
  "status": "completed",
  "modules": {
    "anti-vision": { "path": "~/.lifekit/foundation/anti-vision.md", "created": true },
    "vision": { "path": "~/.lifekit/foundation/vision.md", "created": true },
    "constraints": { "path": "~/.lifekit/foundation/constraints.md", "created": true },
    "goal-hierarchy": { "path": "~/.lifekit/foundation/goal-hierarchy.md", "created": true },
    "mentors": { "path": "~/.lifekit/foundation/mentors.md", "created": true }
  },
  "agent_commands_generated": true,
  "webhook_script_generated": true,
  "language": "zh-CN"
}
```

## 前置条件

无（init 是系统入口命令）。

## 副作用

- 创建 `~/.lifekit/` 目录结构（含子目录）
- 创建 `config.yml`
- 创建 `foundation/` 下 5 个 Markdown 文件
- 创建 `.claude/commands/lifekit.*.md` 指令文件（6 个）
- 创建 `lifekit-push.sh` 推送脚本（如 Webhook 启用）
- 创建 `reminders/pending.md` 初始文件
