import { Telegraf, Markup } from "telegraf";

const botToken = process.env.TELEGRAM_BOT_TOKEN;
const chatId = process.env.TELEGRAM_CHAT_ID;

let bot: Telegraf | null = null;

if (botToken) {
  bot = new Telegraf(botToken);
}

export async function sendDraftForApproval(
  draftId: string,
  content: string,
  imageUrl?: string
): Promise<string | null> {
  if (!bot || !chatId) {
    console.warn(
      "[Telegram] TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID not set. Skipping notification."
    );
    return null;
  }

  const keyboard = Markup.inlineKeyboard([
    Markup.button.callback("✅ Approve & Post to X", `approve_${draftId}`),
    Markup.button.callback("❌ Reject", `reject_${draftId}`),
  ]);

  try {
    let msg;
    if (imageUrl) {
      msg = await bot.telegram.sendPhoto(chatId, imageUrl, {
        caption: content,
        parse_mode: "Markdown",
        ...keyboard,
      });
    } else {
      msg = await bot.telegram.sendMessage(chatId, content, {
        parse_mode: "Markdown",
        ...keyboard,
      });
    }
    return String(msg.message_id);
  } catch (error) {
    console.error("[Telegram] Failed to send draft for approval:", error);
    return null;
  }
}
