# Agent 指令契约：/lifekit.remind

**指令文件**: `.claude/commands/lifekit.remind.md`
**类型**: Agent slash command
**关联 FR**: FR-011, FR-012, FR-018

## 用途

查看和管理提醒。检查待递送提醒（行动提醒 + 被动接受信息），
生成新提醒（逾期任务、即将到期里程碑），展示心理韧性信息。

## 用户调用

```
/lifekit.remind
```

## Agent 行为

1. 读取 `config.yml` 获取 `data_dir` 和 `reminder` 配置
2. 检查 `reminders/pending.md` 中的待递送提醒
3. 生成新提醒（如有触发条件）：
   - 逾期杠杆任务 → 行动提醒（读取最近的 daily 文件）
   - 3 天内到期的项目里程碑 → 项目提醒（读取 projects/ 文件）
   - 根据用户当前阶段（日/周/月/年）→ 被动接受信息（FR-012）
4. 在对话中展示所有待处理提醒
5. 将新生成的提醒追加到 `reminders/pending.md`
6. 已查看的提醒标记为已递送

### 被动接受信息类型（FR-012）

| 频率 | 信息主题 |
|------|---------|
| 每日 | 情感劳动：新习惯的不适是系统重组信号 |
| 每周 | 反馈延迟：无可见进展是指数级增长的正常阶段 |
| 每月 | 失败信号价值：错误是比成功更精准的进化罗盘 |
| 每年 | 愿景演化：目标随认知提升而发生非线性移动 |

## 数据文件

| 操作 | 文件 | 读/写 |
|------|------|-------|
| 配置 | `config.yml` | 读 |
| 提醒状态 | `reminders/pending.md` | 读写 |
| 逾期检查 | `daily/*.md` | 读 |
| 里程碑检查 | `projects/*.md` | 读 |
| 推送日志 | `reminders/push-log.md` | 读 |

## handoffs

- → `/lifekit.daily`（处理逾期任务）

## 前置条件

- `lifekit init` 已完成

## 注意

Webhook 推送不由此 Agent 命令执行。Webhook 推送通过独立的
`lifekit-push.sh` 脚本完成（cron 调度），该脚本仅读取数据
文件并发送 HTTP 请求，不依赖 Agent 环境。
