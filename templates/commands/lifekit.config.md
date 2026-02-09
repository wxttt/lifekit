---
description: "查看和修改 LifeKit 配置"
---

# /lifekit.config

查看和修改 LifeKit 配置。管理语言偏好、数据目录路径、Webhook 设置、
提醒频率和免打扰时段等。

**契约参考**: contracts/config.md
**关联 FR**: FR-019, FR-011

---

## 前置条件

- `lifekit init` 已完成（`config.yml` 必须存在）

如果 `config.yml` 不存在，终止执行并提示用户运行 `lifekit init`，然后运行 `/lifekit.init` 完成基础数据建立。

---

## 用户调用方式

```
/lifekit.config                     → 查看所有配置
/lifekit.config 查看                → 查看所有配置
/lifekit.config 修改语言为 en       → 修改指定配置项
/lifekit.config 启用 Webhook        → 修改指定配置项
```

根据用户输入判断意图：
- 无参数或包含"查看"关键词 → 执行**查看配置**流程
- 包含"修改""设置""启用""禁用""改"等关键词 → 执行**修改配置**流程
- 意图不明确时，先展示当前配置，再询问用户是否需要修改

---

## 查看配置流程

### 步骤 1：读取配置文件

使用 Read 工具读取 `config.yml`。配置文件位于项目根目录或用户指定的
位置。解析 YAML 内容为结构化数据。

### 步骤 2：格式化展示

以对齐的键值对格式展示所有配置项：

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

**格式规则**：
- 顶层键左对齐，值通过 `=` 号对齐
- 嵌套键缩进 4 个空格
- `quiet_hours` 合并 start 和 end 为一行展示（`{start} - {end}`）
- `frequency` 列出所有启用的频率项，逗号分隔
- 布尔值展示为 `true` / `false`
- 空字符串展示为 `(未设置)`

---

## 修改配置流程

### 步骤 1：解析用户意图

从用户输入中识别：
- **目标配置项**：要修改的键（如 `language`、`webhook.enabled`）
- **目标值**：要设置的新值

常见自然语言映射：

| 用户表达 | 目标键 | 目标值 |
|---------|--------|--------|
| "修改语言为 en" | `language` | `"en"` |
| "启用 Webhook" | `webhook.enabled` | `true` |
| "禁用 Webhook" | `webhook.enabled` | `false` |
| "设置 Webhook URL 为 ..." | `webhook.url` | 用户提供的 URL |
| "Webhook 类型改为 telegram" | `webhook.type` | `"telegram"` |
| "免打扰时间改为 23:00-07:00" | `reminder.quiet_hours` | start/end 拆分 |
| "关闭每月提醒" | `reminder.frequency.monthly` | `false` |

如果无法确定用户意图，列出可配置项并请用户明确指定。

### 步骤 2：验证值类型和范围

在写入前验证新值是否合法。

**可配置项验证规则**：

| 键 | 类型 | 有效值/格式 | 说明 |
|----|------|-----------|------|
| `language` | string | 非空字符串（如 `zh-CN`, `en`） | 系统语言 |
| `data_dir` | string | 有效目录路径 | 数据目录路径 |
| `webhook.enabled` | boolean | `true` / `false` | 启用 Webhook 推送 |
| `webhook.url` | string | 有效 URL 或空字符串 | Webhook 端点 URL |
| `webhook.type` | string | `feishu` 或 `telegram` | Webhook 平台类型 |
| `reminder.quiet_hours.start` | string | HH:mm 格式（如 `22:00`） | 免打扰开始时间 |
| `reminder.quiet_hours.end` | string | HH:mm 格式（如 `08:00`） | 免打扰结束时间 |
| `reminder.frequency.daily` | boolean | `true` / `false` | 启用每日提醒 |
| `reminder.frequency.weekly` | boolean | `true` / `false` | 启用每周提醒 |
| `reminder.frequency.monthly` | boolean | `true` / `false` | 启用每月提醒 |

**验证失败处理**：
- 类型不匹配 → 提示正确的类型和格式
- 值超出范围 → 列出允许的值
- 路径不存在 → 提示确认是否创建目录

**注意**：`agent.platform` 和 `agent.commands_dir` 为系统内部配置，
不允许用户通过此命令修改。如用户尝试修改，告知这些是系统管理的字段。

### 步骤 3：执行修改

使用 Edit 工具更新 `config.yml` 中对应的值。

**操作规范**：
- 仅修改目标键的值，不改变文件的其他内容和格式
- 保持 YAML 缩进和结构一致
- 字符串值使用双引号包裹
- 布尔值不使用引号

### 步骤 4：确认修改结果

修改完成后，重新读取 `config.yml` 并向用户确认：

```
配置已更新:

  {键} : {旧值} → {新值}

当前完整配置:
  (展示完整配置，同查看配置格式)
```

如果一次修改多个配置项，逐项列出变更。

---

## 数据文件访问

| 操作 | 文件路径 | 读/写 |
|------|---------|-------|
| 配置管理 | `config.yml` | 读写 |

---

## 错误处理

| 错误场景 | 处理方式 |
|---------|---------|
| `config.yml` 不存在 | 提示运行 `lifekit init`，然后运行 `/lifekit.init` |
| `config.yml` 格式损坏 | 展示原始内容，建议用户手动修复或重新初始化 |
| 用户输入的值无效 | 说明验证规则，请求用户重新输入 |
| 目标键不存在 | 列出所有可配置项供用户选择 |

---

## 注意事项

- 修改 `data_dir` 不会自动迁移数据。如果用户修改了数据目录路径，
  提醒用户需要手动将旧目录的文件移动到新目录。
- 修改 `webhook.enabled` 为 `true` 时，检查 `webhook.url` 是否已设置。
  如果为空，提示用户同时设置 URL。
- 所有配置变更立即生效，无需重启。后续的 Agent 命令调用将使用新配置。
