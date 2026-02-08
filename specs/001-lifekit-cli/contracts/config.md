# Agent 指令契约：/lifekit.config

**指令文件**: `.claude/commands/lifekit.config.md`
**类型**: Agent slash command
**关联 FR**: FR-019, FR-011

## 用途

查看和修改 LifeKit 配置。管理语言偏好、数据目录路径、Webhook
设置、提醒频率和免打扰时段等。

## 用户调用

```
/lifekit.config
/lifekit.config 查看
/lifekit.config 修改语言为 en
/lifekit.config 启用 Webhook
```

## Agent 行为

### 查看配置

1. 读取 `config.yml`
2. 以结构化格式展示所有配置项及当前值

### 修改配置

1. 根据用户指示确定要修改的配置项
2. 验证值类型和范围（参考 data-model.md 中的 ConfigSchema）
3. 使用 Edit 工具更新 `config.yml`
4. 确认修改结果

## 可配置项

| 键 | 类型 | 说明 |
|----|------|------|
| `language` | string | 系统语言（如 zh-CN, en） |
| `data_dir` | string | 数据目录路径 |
| `webhook.enabled` | boolean | 启用 Webhook 推送 |
| `webhook.url` | string | Webhook URL |
| `webhook.type` | feishu/telegram | Webhook 类型 |
| `reminder.quiet_hours.start` | string | 免打扰开始时间 |
| `reminder.quiet_hours.end` | string | 免打扰结束时间 |
| `reminder.frequency.daily` | boolean | 启用每日提醒 |
| `reminder.frequency.weekly` | boolean | 启用每周提醒 |
| `reminder.frequency.monthly` | boolean | 启用每月提醒 |

## 输出格式

```
LifeKit 配置:

  language       = zh-CN
  data_dir       = ~/.lifekit
  webhook
    enabled      = true
    url          = https://open.feishu.cn/open-apis/bot/v2/hook/xxx
    type         = feishu
  reminder
    quiet_hours  = 22:00 - 08:00
    frequency    = daily, weekly, monthly
  agent
    platform     = claude
    commands_dir = .claude/commands
```

## 数据文件

| 操作 | 文件 | 读/写 |
|------|------|-------|
| 配置 | `config.yml` | 读写 |

## 前置条件

- `lifekit init` 已完成（`config.yml` 必须存在）
