# Agent 指令契约：/lifekit.daily

**指令文件**: `.claude/commands/lifekit.daily.md`
**类型**: Agent slash command
**关联 FR**: FR-003, FR-004, FR-005, FR-006, FR-018

## 用途

每日杠杆任务管理、热情时间块记录、自我质询和日志。
这是 LifeKit 中最高频的命令，是框架核心习惯循环的入口。

## 用户调用

```
/lifekit.daily
/lifekit.daily 创建任务
/lifekit.daily 标记完成 1
```

## Agent 行为

### 无参数调用

1. 读取 `config.yml` 获取 `data_dir` 和 `language`
2. 检查 `foundation/` 文件是否存在（否则引导用户运行 `lifekit init`）
3. 检查当日文件 `daily/YYYY-MM-DD.md` 是否存在：
   - **不存在**: 引导用户创建 1-3 项杠杆任务，创建文件
   - **已存在**: 显示当日任务状态，提供操作选项

### 创建杠杆任务

1. 询问用户输入 1-3 项今日最重要的杠杆任务
2. 创建 `daily/YYYY-MM-DD.md` 文件，含 frontmatter 和任务列表
3. 第一项任务自动标记为活跃

### 标记任务完成

1. 执行**第一任务优先规则**（FR-004）：
   - 如果用户要标记任务 N，但任务 1~(N-1) 中有未完成的 → 拒绝并说明原因
   - 如果合法 → 将 `- [ ]` 改为 `- [x]`，更新 frontmatter `completed` 字段
2. 下一个未完成任务自动变为活跃

### 记录热情时间块

1. 询问主题和时长
2. 追加到当日文件的 `## 热情时间块` 段落
3. 更新 frontmatter `enthusiasm_minutes`

### 自我质询

1. 从精选问题库中选择一个与用户当前阶段相关的反思提示
2. 引用用户的愿景/约束作为质询上下文
3. 用户回答后追加到 `## 日志` 段落（格式：`### 自省：{提示}`）

## 数据文件

| 操作 | 文件 | 读/写 |
|------|------|-------|
| 配置 | `config.yml` | 读 |
| 初始化检查 | `foundation/*.md` | 读 |
| 任务管理 | `daily/YYYY-MM-DD.md` | 读写 |
| 质询上下文 | `foundation/vision.md`, `foundation/constraints.md` | 读 |

## handoffs

- → `/lifekit.capture`（快速记录模式）
- → `/lifekit.review`（任务全部完成后建议回顾）

## 前置条件

- `lifekit init` 已完成（`foundation/` 文件存在）
