#!/usr/bin/env bash
set -euo pipefail

# ==============================================================================
# life-push.sh — 脉动提醒推送脚本 (Pulse Reminders) v4
# ==============================================================================
#
# 根据当前时间发送对应的脉动提醒问题到 Webhook（飞书 / Telegram）。
# 设计为由 cron 调度，每个时间点发送不同内容。
#
# v4 变更:
# - Webhook URL/Type 从 config.yml 运行时读取（不再 bake-in）
# - Day 1/Day 2+ 逻辑：检查 foundation/insight.md 是否存在
#   Day 1（不存在）: 所有时间点均有效
#   Day 2+（存在）: 仅 09:00、22:00 和 --random 有效
#
# 用法:
#   life-push.sh           # 按当前时间发送固定提醒
#   life-push.sh --random  # 从随机问题池中选取 1 个发送
#
# 推荐 cron 配置（使用 data_dir 绝对路径）:
#   # 固定时间脉动提醒
#   0  9 * * * {data_dir}/life-push.sh
#   0 11 * * * {data_dir}/life-push.sh
#  30 13 * * * {data_dir}/life-push.sh
#  15 15 * * * {data_dir}/life-push.sh
#   0 17 * * * {data_dir}/life-push.sh
#  30 19 * * * {data_dir}/life-push.sh
#   0 21 * * * {data_dir}/life-push.sh
#   0 22 * * * {data_dir}/life-push.sh
#   # 随机脉动提醒
#   0 11 * * * {data_dir}/life-push.sh --random
#   0 14 * * * {data_dir}/life-push.sh --random
#   0 16 * * * {data_dir}/life-push.sh --random
#
# ==============================================================================

# ---- 配置变量 ----------------------------------------------------------------
# DATA_DIR 在 init 时写入（绝对路径）
DATA_DIR="{{data_dir}}"
# CONFIG_DIR 指向 config.yml 所在的项目根目录（绝对路径）
CONFIG_DIR="{{config_dir}}"

CONFIG_FILE="$CONFIG_DIR/config.yml"
PUSH_LOG="$DATA_DIR/reminders/push-log.md"
INSIGHT_FILE="$DATA_DIR/foundation/insight.md"

# ---- 配置读取 ----------------------------------------------------------------

read_webhook_config() {
  if [[ ! -f "$CONFIG_FILE" ]]; then
    echo "ERROR: config.yml not found at $CONFIG_FILE" >&2
    log "ERROR" "config.yml not found at $CONFIG_FILE"
    exit 1
  fi

  # 从 config.yml 读取 webhook 配置
  # 使用 grep + awk 解析（兼容 macOS BSD 工具）
  WEBHOOK_URL=$(grep -A 5 '^webhook:' "$CONFIG_FILE" | grep 'url:' | head -1 | awk -F': ' '{print $2}' | tr -d '"' | tr -d "'" | tr -d ' ')
  WEBHOOK_TYPE=$(grep -A 5 '^webhook:' "$CONFIG_FILE" | grep 'type:' | head -1 | awk -F': ' '{print $2}' | tr -d ' ')

  # 默认值
  if [[ -z "$WEBHOOK_TYPE" ]]; then
    WEBHOOK_TYPE="feishu"
  fi
}

# ---- Day 1/Day 2+ 检测 ------------------------------------------------------

detect_day_mode() {
  IS_DAY1=true
  if [[ -f "$INSIGHT_FILE" ]]; then
    IS_DAY1=false
  fi
}

# ---- 日志函数 ----------------------------------------------------------------
log() {
  local status="$1"
  local message="$2"
  local timestamp
  timestamp="$(date '+%Y-%m-%d %H:%M:%S')"
  mkdir -p "$(dirname "$PUSH_LOG")"
  echo "[$timestamp] [$status] $message" >> "$PUSH_LOG"
}

# ---- 发送函数 ----------------------------------------------------------------

send_message() {
  local text="$1"
  local attempt=0
  local max_retries=3
  local wait_seconds=1

  while (( attempt < max_retries )); do
    local http_code=""

    # 根据 webhook 类型分别调用 curl
    case "$WEBHOOK_TYPE" in
      feishu)
        http_code=$(curl -fsSL --max-time 10 -o /dev/null -w "%{http_code}" \
          -X POST \
          -H "Content-Type: application/json" \
          -d "{\"msg_type\":\"text\",\"content\":{\"text\":\"$text\"}}" \
          "$WEBHOOK_URL" 2>/dev/null || echo "000")
        ;;
      telegram)
        http_code=$(curl -fsSL --max-time 10 -o /dev/null -w "%{http_code}" \
          -X POST \
          -H "Content-Type: application/json" \
          -d "{\"chat_id\":\"${TELEGRAM_CHAT_ID:-}\",\"text\":\"$text\",\"parse_mode\":\"Markdown\"}" \
          "$WEBHOOK_URL/sendMessage" 2>/dev/null || echo "000")
        ;;
      *)
        echo "unsupported webhook type: $WEBHOOK_TYPE" >&2
        return 1
        ;;
    esac

    if [[ "$http_code" =~ ^2 ]]; then
      return 0
    fi

    if [[ "$http_code" == "429" ]]; then
      echo "Rate limited (429). Waiting ${wait_seconds}s before retry..." >&2
    else
      echo "Request failed with HTTP $http_code. Retrying in ${wait_seconds}s..." >&2
    fi

    sleep "$wait_seconds"
    wait_seconds=$(( wait_seconds * 2 ))
    attempt=$(( attempt + 1 ))
  done

  return 1
}

# ---- 脉动提醒内容 ------------------------------------------------------------

get_fixed_message() {
  local time="$1"
  local is_day1="$2"

  case "$time" in
    "09:00")
      # 每天发送
      echo "[脉动提醒 09:00] 是时候设定今天的杠杆任务了。运行 /life.daily"
      ;;
    "11:00")
      if [[ "$is_day1" == "true" ]]; then
        echo "[脉动提醒 11:00 — 容忍度觉察] What am I avoiding right now by doing what I'm doing? / 我此刻正在做的事情，是在逃避什么？"
      else
        echo ""
      fi
      ;;
    "13:30")
      if [[ "$is_day1" == "true" ]]; then
        echo "[脉动提醒 13:30 — 行为审计] If someone filmed the last two hours, what would they conclude I want from my life? / 如果有人拍下了过去两小时，他们会认为我想要什么样的人生？"
      else
        echo ""
      fi
      ;;
    "15:15")
      if [[ "$is_day1" == "true" ]]; then
        echo "[脉动提醒 15:15 — 方向检查] Am I moving toward the life I hate or the life I want? / 我正在走向我讨厌的人生，还是我想要的人生？"
      else
        echo ""
      fi
      ;;
    "17:00")
      if [[ "$is_day1" == "true" ]]; then
        echo "[脉动提醒 17:00 — 优先级面对] What's the most important thing I'm pretending isn't important? / 我正在假装什么不重要，而它其实最重要？"
      else
        echo ""
      fi
      ;;
    "19:30")
      if [[ "$is_day1" == "true" ]]; then
        echo "[脉动提醒 19:30 — 身份保护识别] What did I do today out of identity protection rather than genuine desire? / 今天我做了什么是出于身份保护，而非真正的渴望？"
      else
        echo ""
      fi
      ;;
    "21:00")
      if [[ "$is_day1" == "true" ]]; then
        echo "[脉动提醒 21:00 — 活力检测] When did I feel most alive today? When did I feel most dead? / 今天什么时候我最有活力？什么时候最死气沉沉？"
      else
        echo ""
      fi
      ;;
    "22:00")
      # 每天发送
      echo "[脉动提醒 22:00] 别忘了运行 /life.insight 完成今天的闭环。"
      ;;
    *)
      # 非预定时间点，无消息
      echo ""
      ;;
  esac
}

get_random_message() {
  # 随机问题池（3 个问题，随机选取 1 个）
  local questions=(
    "[脉动提醒 — 身份释放] What identity am I clinging to right now that's limiting my next move? / 此刻我正在执着于哪个身份，它限制了我的下一步？"
    "[脉动提醒 — 安全交换] What comfort am I trading my future for right now? / 此刻我正在用未来换取什么舒适？"
    "[脉动提醒 — 最小版本] What's the smallest version of my goal I can ship today? / 我的目标最小可交付版本是什么？今天能完成吗？"
  )

  local index=$(( RANDOM % ${#questions[@]} ))
  echo "${questions[$index]}"
}

# ---- 主逻辑 ------------------------------------------------------------------

main() {
  local mode="fixed"

  # 解析参数
  if [[ "${1:-}" == "--random" ]]; then
    mode="random"
  fi

  # 读取 config.yml 获取 webhook 配置
  read_webhook_config

  # 检查 Webhook URL 是否配置
  if [[ -z "$WEBHOOK_URL" ]]; then
    echo "ERROR: Webhook URL is not configured in config.yml." >&2
    log "ERROR" "Webhook URL is not configured"
    exit 1
  fi

  # 检测 Day 1 / Day 2+ 模式
  detect_day_mode

  # 确保日志目录存在
  mkdir -p "$(dirname "$PUSH_LOG")"
  touch "$PUSH_LOG"

  local message=""

  if [[ "$mode" == "random" ]]; then
    message=$(get_random_message)
  else
    local current_time
    current_time="$(date '+%H:%M')"
    message=$(get_fixed_message "$current_time" "$IS_DAY1")
  fi

  # 如果没有匹配的消息，退出（Day 2+ 固定时间静默退出）
  if [[ -z "$message" ]]; then
    echo "No pulse reminder for current time."
    log "INFO" "No pulse reminder for current time $(date '+%H:%M') (IS_DAY1=$IS_DAY1)"
    exit 0
  fi

  echo "Sending: $message"

  if send_message "$message"; then
    log "OK" "$message"
    echo "Done. Pulse reminder sent successfully."
  else
    log "FAIL" "$message"
    echo "Failed to send pulse reminder." >&2
    exit 1
  fi
}

main "$@"
