---
description: "快速灵感记录"
handoffs:
  - label: "每日管理"
    agent: "lifekit"
    prompt: "/lifekit.daily"
---

# /lifekit.capture

快速灵感记录。在碎片时间（通勤、散步、排队）追加日志，
无需进入完整的 daily 交互流程。这是 LifeKit 中最简路径操作。

**核心原则：零摩擦。不问问题，不要确认，直接写入并报告成功。**

---

## 输入

`$ARGUMENTS` — 用户要记录的灵感文本。

调用示例：
```
/lifekit.capture 突然想到可以用 webhook 做晨间问候
/lifekit.capture 下次要研究 Rust 的异步模型
```

---

## 执行流程

严格按以下步骤顺序执行，全程禁止向用户提问或请求确认。

### 第一步：读取配置

使用 Read 工具读取项目根目录下的 `config.yml` 文件。
从中提取 `data_dir` 字段，确定数据目录路径（如 `~/.lifekit`）。

如果 `config.yml` 不存在或无法读取：
- 输出错误提示：`未找到 config.yml，请先运行 lifekit init 初始化系统。`
- 终止执行。

### 第二步：检查基础数据

检查 `{data_dir}/foundation/` 目录下是否存在以下文件（至少一个）：
- `anti-vision.md`
- `vision.md`
- `constraints.md`
- `goal-hierarchy.md`
- `mentors.md`

如果 `foundation/` 目录不存在或为空：
- 输出提示：`基础数据未初始化，请先运行 lifekit init 完成引导流程。`
- 终止执行。

### 第三步：获取当前时间

使用 Bash 工具执行 `date` 命令获取：
- 当前日期：`YYYY-MM-DD` 格式（用于文件名）
- 当前时间：`HH:mm` 格式（用于条目标题）

### 第四步：确保当日文件存在

检查 `{data_dir}/daily/YYYY-MM-DD.md` 是否存在。

**如果文件已存在**：直接进入第五步。

**如果文件不存在**：使用 Write 工具创建文件，写入以下基础结构：

```markdown
---
date: YYYY-MM-DD
lever_count: 0
completed: 0
enthusiasm_minutes: 0
---

# YYYY-MM-DD

## 杠杆任务

（尚未通过 /lifekit.daily 设定）

## 热情时间块

（尚未记录）

## 日志

```

其中 `YYYY-MM-DD` 替换为实际日期。
注意：此基础结构仅为占位，用户后续可通过 `/lifekit.daily` 填充完整内容。

### 第五步：追加灵感捕获条目

使用 Edit 工具，在当日文件的 `## 日志` 段落末尾追加以下内容：

```markdown
### 灵感捕获 HH:mm

$ARGUMENTS
```

其中：
- `HH:mm` 替换为第三步获取的当前时间
- `$ARGUMENTS` 替换为用户提供的灵感文本

**追加规则**：
- 在 `## 日志` 段落已有内容的末尾追加，保留已有的日志条目
- 如果 `## 日志` 段落之后紧跟着其他内容，在其之前插入
- 每个灵感捕获条目之间保留一个空行分隔
- 不要修改文件中的任何其他段落（杠杆任务、热情时间块等）

### 第六步：确认成功

输出简洁的成功消息，格式如下：

```
已记录到 {data_dir}/daily/YYYY-MM-DD.md
```

仅此一行。不追加额外建议、不提示下一步操作。

---

## 数据文件

| 操作     | 文件路径                      | 读/写 |
|----------|-------------------------------|-------|
| 读取配置 | `config.yml`                  | 读    |
| 检查基础 | `{data_dir}/foundation/*.md`  | 读    |
| 日志追加 | `{data_dir}/daily/YYYY-MM-DD.md` | 读写  |

---

## 错误处理

| 场景                          | 处理方式                                      |
|-------------------------------|-----------------------------------------------|
| `config.yml` 不存在           | 提示运行 `lifekit init`，终止                 |
| `foundation/` 为空或不存在    | 提示运行 `lifekit init`，终止                 |
| `$ARGUMENTS` 为空             | 提示用户提供要记录的内容，终止                |
| `daily/` 目录不存在           | 自动创建目录后继续                            |
| 文件写入失败                  | 报告错误信息，终止                            |

---

## 禁止行为

- 禁止询问用户"是否确认记录"
- 禁止询问用户要记录到哪个分类
- 禁止修改杠杆任务或热情时间块段落
- 禁止更新 frontmatter 中的统计字段（lever_count、completed 等）
- 禁止触发回顾或总结流程
- 禁止输出长篇反馈或建议

---

## 设计说明

capture 是 LifeKit 的最短路径操作。用户场景是在碎片时间
（公交车上、散步中、会议间隙）快速记录一个想法。整个过程
应在数秒内完成，用户只需输入命令和文本，Agent 完成剩余
所有工作。零摩擦是这条指令的第一优先级。
