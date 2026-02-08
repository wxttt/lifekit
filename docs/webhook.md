飞书 (Feishu) Webhook
配置：群组设置 -> 机器人 -> 添加自定义机器人 -> 获取 Webhook URL。

Payload 示例：

Bash
curl -X POST -H "Content-Type: application/json" \
-d '{"msg_type":"text","content":{"text":"🚨 觉醒提示：现在的你在为了愿景行动，还是在被动接受平庸？"}}' \

2. Telegram Bot API
配置：向 @BotFather 申请 /newbot，获取 TOKEN；通过 @userinfobot 获取你的 CHAT_ID。

Payload 示例：

Bash
curl -s -X POST "https://api.telegram.org/bot/sendMessage" \
-d "chat_id=&text=今日杠杆任务进展如何？别让熵增吞噬你的注意力。"