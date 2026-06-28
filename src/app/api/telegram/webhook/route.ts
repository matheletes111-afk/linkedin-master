import { NextRequest, NextResponse } from "next/server";
import { Telegraf, Markup } from "telegraf";
import { prisma } from "@/lib/prisma";
import { postToLinkedIn } from "@/lib/linkedin";
import { generatePosts } from "@/lib/llm";

const token = process.env.TELEGRAM_BOT_TOKEN;

let bot: Telegraf | null = null;

if (token) {
  bot = new Telegraf(token);

  // --- Callback: Approve ---
  bot.action(/^approve_(.+)/, async (ctx) => {
    const draftId = ctx.match[1];

    try {
      const draft = await prisma.draftPost.findUnique({
        where: { id: draftId },
      });

      if (!draft) {
        await ctx.editMessageText("❌ Draft not found.");
        return;
      }

      if (draft.status !== "Pending") {
        await ctx.editMessageText(
          `⚠️ Draft already ${draft.status.toLowerCase()}.`
        );
        return;
      }

      const platform = draft.platform.toLowerCase();
      const platformLabel = platform === "x" ? "Twitter" : platform;
      await ctx.answerCbQuery(`Posting to ${platformLabel}...`);

      let url: string;
      if (platform === "x" || platform === "twitter") {
        await ctx.editMessageText(
          "⚠️ Twitter posting is temporarily disabled (API requires paid plan). Use LinkedIn instead."
        );
        return;
      } else if (platform === "linkedin") {
        url = await postToLinkedIn(draft.content);
      } else {
        await ctx.editMessageText(`❌ Unknown platform: ${draft.platform}`);
        return;
      }

      await prisma.draftPost.update({
        where: { id: draftId },
        data: { status: "Posted" },
      });

      await ctx.editMessageText(
        `🚀 Successfully Posted to ${platformLabel}!\n\n${url}`
      );
    } catch (error) {
      console.error("[Telegram] Approve handler error:", error);
      await ctx.editMessageText(
        "❌ Failed to post. Check server logs."
      );
    }
  });

  // --- Callback: Reject ---
  bot.action(/^reject_(.+)/, async (ctx) => {
    const draftId = ctx.match[1];
    await ctx.answerCbQuery("Rejecting draft...");

    try {
      await prisma.draftPost.update({
        where: { id: draftId },
        data: { status: "Rejected" },
      });

      await ctx.editMessageText("❌ Draft rejected.");
    } catch (error) {
      console.error("[Telegram] Reject handler error:", error);
      await ctx.editMessageText("❌ Failed to reject draft.");
    }
  });

  // --- Text message: generate draft via LLM (LinkedIn only) ---
  bot.on("text", async (ctx) => {
    const userMessage = ctx.message.text;

    const progressMsg = await ctx.reply(
      `⏳ *Generating LinkedIn draft for:* ${userMessage}...`,
      { parse_mode: "Markdown" }
    );

    try {
      const llmResult = await generatePosts(userMessage, "General");
      const content = llmResult.linkedin;

      const devLog = await prisma.devLog.create({
        data: { rawNotes: userMessage, category: "General" },
      });

      const draft = await prisma.draftPost.create({
        data: {
          logId: devLog.id,
          platform: "LinkedIn",
          content,
        },
      });

      const keyboard = Markup.inlineKeyboard([
        Markup.button.callback("✅ Approve & Post", `approve_${draft.id}`),
        Markup.button.callback("❌ Reject", `reject_${draft.id}`),
      ]);

      try {
        await ctx.telegram.editMessageText(
          ctx.chat!.id,
          progressMsg.message_id,
          undefined,
          content,
          { parse_mode: "Markdown", ...keyboard }
        );
      } catch {
        await ctx.telegram.editMessageText(
          ctx.chat!.id,
          progressMsg.message_id,
          undefined,
          content,
          { ...keyboard }
        );
      }
    } catch (error) {
      console.error("[Telegram] Text handler error:", error);
      await ctx.telegram.editMessageText(
        ctx.chat!.id,
        progressMsg.message_id,
        undefined,
        "❌ Failed to generate draft. Please try again."
      );
    }
  });
}

export async function POST(request: NextRequest) {
  if (!bot) {
    return NextResponse.json(
      { error: "Telegram bot not configured" },
      { status: 500 }
    );
  }

  try {
    const update = await request.json();
    await bot.handleUpdate(update);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[Telegram] Webhook error:", error);
    return NextResponse.json(
      { error: "Failed to process update" },
      { status: 500 }
    );
  }
}
