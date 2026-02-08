# Agent 指令契约：/lifekit.review

**指令文件**: `.claude/commands/lifekit.review.md`
**类型**: Agent slash command
**关联 FR**: FR-007, FR-008, FR-009, FR-010, FR-018

## 用途

周期性回顾与校准。聚合每日数据生成指标快照，执行两周规则，
管理月度项目和里程碑，引导年度目标重新评估。

## 用户调用

```
/lifekit.review weekly
/lifekit.review monthly
/lifekit.review yearly
```

## Agent 行为

### 周回顾 (weekly)

1. 读取本周 7 天的 `daily/YYYY-MM-DD.md` 文件
2. 聚合指标：杠杆任务完成率、热情时间总量、日志条目数
3. 与上周回顾对比生成趋势
4. **执行两周规则**（FR-008）：
   - 读取上一周回顾中的任务类别
   - 如某类别连续 2 周零进展 → 标记并建议用户调整
5. 创建 `reviews/weekly/YYYY-WNN.md` 文件
6. 附带阶段性被动接受信息（FR-012）

### 月回顾 (monthly)

1. 聚合本月所有周回顾数据
2. 读取 `projects/` 目录中活跃项目
3. 计算每个项目的里程碑完成百分比
4. 标记即将到期的里程碑
5. 引导用户定义下月项目（FR-009）
6. 创建 `reviews/monthly/YYYY-MM.md`

### 年度回顾 (yearly)

1. 聚合全年月回顾数据
2. 读取 `foundation/` 中的愿景和目标
3. 展示愿景演变总结和已完成项目
4. 引导用户进行目标层级重新评估（FR-010）
5. 创建 `reviews/yearly/YYYY.md`

## 数据文件

| 操作 | 文件 | 读/写 |
|------|------|-------|
| 配置 | `config.yml` | 读 |
| 每日数据 | `daily/*.md` | 读 |
| 历史回顾 | `reviews/**/*.md` | 读写 |
| 项目进度 | `projects/*.md` | 读写 |
| 愿景/目标 | `foundation/*.md` | 读 |

## handoffs

- → `/lifekit.summary`（基于回顾数据生成 AI 总结）
- → `/lifekit.daily`（回顾后开始新一周）

## 前置条件

- `lifekit init` 已完成
- 周回顾：至少 1 天 daily 数据
- 月回顾：至少 1 周数据
- 年度回顾：至少 1 月数据
