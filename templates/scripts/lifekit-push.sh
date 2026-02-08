#!/usr/bin/env bash
set -euo pipefail

# ==============================================================================
# lifekit-push.sh — 将待递送提醒推送到 Webhook（飞书 / Telegram）
# ==============================================================================

# ---- 配置变量 ----------------------------------------------------------------
WEBHOOK_URL="{{webhook_url}}"
WEBHOOK_TYPE="{{webhook_type}}"
DATA_DIR="{{data_dir}}"

CONFIG_FILE="$DATA_DIR/config.yml"
PENDING_FILE="$DATA_DIR/reminders/pending.md"
PUSH_LOG="$DATA_DIR/reminders/push-log.md"

# ---- 日志函数 ----------------------------------------------------------------
log() {
  local status="$1"
  local message="$2"
  local timestamp
  timestamp="$(date '+%Y-%m-%d %H:%M:%S')"
  echo "[$timestamp] [$status] $message" >> "$PUSH_LOG"
}

# ---- 发送函数 ----------------------------------------------------------------

send_feishu() {
  local text="$1"
  curl -fsSL --max-time 10 \
    -X POST \
    -H "Content-Type: application/json" \
    -d "{\"msg_type\":\"text\",\"content\":{\"text\":\"$text\"}}" \
    "$WEBHOOK_URL"
}

send_telegram() {
  local text="$1"
  curl -fsSL --max-time 10 \
    -X POST \
    -H "Content-Type: application/json" \
    -d "{\"chat_id\":\"${TELEGRAM_CHAT_ID:-}\",\"text\":\"$text\",\"parse_mode\":\"Markdown\"}" \
    "$WEBHOOK_URL/sendMessage"
}

send_message() {
  local text="$1"
  local attempt=0
  local max_retries=3
  local wait_seconds=1

  while (( attempt < max_retries )); do
    local http_code
    http_code=$(
      case "$WEBHOOK_TYPE" in
        feishu)
          curl -fsSL --max-time 10 -o /dev/null -w "%{http_code}" \
            -X POST \
            -H "Content-Type: application/json" \
            -d "{\"msg_type\":\"text\",\"content\":{\"text\":\"$text\"}}" \
            "$WEBHOOK_URL" 2>/dev/null || echo "000"
          ;;
        telegram)
          curl -fsSL --max-time 10 -o /dev/null -w "%{http_code}" \
            -X POST \
            -H "Content-Type: application/json" \
            -d "{\"chat_id\":\"${TELEGRAM_CHAT_ID:-}\",\"text\":\"$text\",\"parse_mode\":\"Markdown\"}" \
            "$WEBHOOK_URL/sendMessage" 2>/dev/null || echo "000"
          ;;
        *)
          echo "unsupported webhook type: $WEBHOOK_TYPE" >&2
          return 1
          ;;
      esac
    )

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

# ---- 主逻辑 ------------------------------------------------------------------

main() {
  # 检查 Webhook URL 是否配置
  if [[ -z "$WEBHOOK_URL" || "$WEBHOOK_URL" == "{{webhook_url}}" ]]; then
    echo "ERROR: WEBHOOK_URL is not configured." >&2
    log "ERROR" "WEBHOOK_URL is not configured"
    exit 1
  fi

  # 检查 pending 文件是否存在
  if [[ ! -f "$PENDING_FILE" ]]; then
    echo "No pending file found at $PENDING_FILE" >&2
    log "INFO" "No pending file found"
    exit 0
  fi

  # 确保 push-log 文件存在
  touch "$PUSH_LOG"

  # 提取未勾选的行
  local lines
  lines=$(grep '^\- \[ \]' "$PENDING_FILE" || true)

  if [[ -z "$lines" ]]; then
    echo "No pending reminders to send."
    log "INFO" "No pending reminders to send"
    exit 0
  fi

  local success_count=0
  local fail_count=0

  while IFS= read -r line; do
    # 去掉 "- [ ] " 前缀，提取消息内容
    local message
    message="${line#- \[ \] }"

    echo "Sending: $message"

    if send_message "$message"; then
      log "OK" "$message"
      # 将 pending 文件中该行的 [ ] 标记为 [x]
      local escaped_line
      escaped_line=$(printf '%s\n' "$line" | sed 's/[&/\]/\\&/g')
      local replaced_line
      replaced_line=$(printf '%s\n' "$line" | sed 's/\- \[ \]/- [x]/')
      local escaped_replaced
      escaped_replaced=$(printf '%s\n' "$replaced_line" | sed 's/[&/\]/\\&/g')
      sed -i '' "s/$escaped_line/$escaped_replaced/" "$PENDING_FILE" 2>/dev/null \
        || sed -i "s/$escaped_line/$escaped_replaced/" "$PENDING_FILE"
      success_count=$(( success_count + 1 ))
    else
      log "FAIL" "$message"
      fail_count=$(( fail_count + 1 ))
    fi
  done <<< "$lines"

  echo "Done. Sent: $success_count, Failed: $fail_count"
  log "SUMMARY" "Sent: $success_count, Failed: $fail_count"
}

main "$@"
