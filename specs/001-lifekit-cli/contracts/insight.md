# Agent 命令契约：/life.insight

**命令**: `/life.insight`
**类型**: Agent slash command（晚间洞察反思）
**关联 FR**: FR-020, FR-017, FR-019

## 概述

`/life.insight` 是每日晚间反思仪式。通过 4 个深度问题，帮助用户
提炼当天的核心洞察，生成 anti-vision 和 vision 的压缩句。

**设计哲学**: 压缩与提炼。将一整天的体验蒸馏成最本质的认知。

## 前置条件

- `config.yml` 存在（即 `life init` 已运行）
- `foundation/anti-vision.md` 存在（即 `/life.init` 至少完成第一阶段）

如果前置条件不满足，终止执行并提示：
- 缺 config.yml → "请先运行 `life init` 初始化环境"
- 缺 anti-vision.md → "请先运行 `/life.init` 完成心理挖掘"

## 问题列表

AI 逐一提问，苏格拉底式引导，可追加 0-1 个追问深化回答：

1. **被困住的核心真相**: "After today, what feels most true about
   why you've been stuck?"
2. **内在敌人命名**: "What is the actual enemy? Name it clearly.
   Not circumstances. Not other people. The internal pattern or
   belief that has been running the show."
3. **Anti-Vision 压缩句**: "Write a single sentence that captures
   what you refuse to let your life become. This is your anti-vision
   compressed. It should make you feel something when you read it."
4. **Vision MVP 压缩句**: "Write a single sentence that captures
   what you're building toward, knowing it will evolve. This is
   your vision MVP."

## 输出文件

写入 `{data_dir}/foundation/insight.md`。

如果文件已存在（非第一次运行），将当前内容移至
`## 历史版本 - {today}` 段落（FR-017），然后写入新内容。

```markdown
---
created: YYYY-MM-DD
updated: YYYY-MM-DD
module: insight
---

# 晚间洞察

## 被困住的核心真相
{用户原文}

## 内在敌人
{用户原文}

## Anti-Vision 压缩句
{用户原文，一句话}

## Vision MVP 压缩句
{用户原文，一句话}
```

## 完成后 handoff

**第一天**（`foundation/goals.md` 不含 `## 1 年透镜` 段落）：
> 洞察已记录。接下来，运行 `/life.plan` 将你的愿景锻造成可执行的计划。

**第二天及以后**（`goals.md` 已含 `## 1 年透镜`）：
> 今日洞察已记录。明天早上运行 `/life.daily` 继续你的征程。

## 数据文件路径表

| 操作 | 文件路径 | 读/写 |
|------|---------|-------|
| 读取配置 | `config.yml` | 读 |
| 前置检查 | `{data_dir}/foundation/anti-vision.md` | 读 |
| 解锁判断 | `{data_dir}/foundation/goals.md` | 读 |
| 洞察输出 | `{data_dir}/foundation/insight.md` | 读写 |

## 风格指引

- **反馈风格**: 简洁有力，不过度赞美
- **追问规则**: 每个问题后最多追加 1 个追问
- **压缩句质量**: 如果用户的压缩句过于模糊或过长，引导其精炼
- **禁止**: AI 不得代写压缩句，不得给出具体人生建议
- **语言**: 遵循 config.yml 的 language 字段
