# Agent 指令契约：/lifekit.capture

**指令文件**: `.claude/commands/lifekit.capture.md`
**类型**: Agent slash command
**关联 FR**: FR-006, FR-018

## 用途

快速灵感记录。用户在碎片时间（通勤、散步等）快速追加日志，
无需进入完整的 daily 交互流程。这是 LifeKit 中最简路径操作。

## 用户调用

```
/lifekit.capture 突然想到可以用 webhook 做晨间问候
/lifekit.capture 下次要研究 Rust 的异步模型
```

## Agent 行为

1. 读取 `config.yml` 获取 `data_dir`
2. 检查 `foundation/` 文件是否存在（否则引导 init）
3. 如当日文件 `daily/YYYY-MM-DD.md` 不存在 → 创建仅含基础结构的文件
4. 将用户文本追加到当日文件的 `## 日志` 段落
5. 格式：`### 灵感捕获 HH:mm`，后跟用户文本
6. 无交互提示、无确认步骤（零摩擦设计）
7. 确认记录成功

## 数据文件

| 操作 | 文件 | 读/写 |
|------|------|-------|
| 配置 | `config.yml` | 读 |
| 日志追加 | `daily/YYYY-MM-DD.md` | 读写 |

## handoffs

- → `/lifekit.daily`（进入完整每日管理）

## 前置条件

- `lifekit init` 已完成
