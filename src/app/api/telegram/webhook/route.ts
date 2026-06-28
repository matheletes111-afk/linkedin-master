import { NextRequest, NextResponse } from "next/server";
import { Telegraf } from "telegraf";
import { prisma } from "@/lib/prisma";
import { postToTwitter } from "@/lib/twitter";

const token = process.env.TELEGRAM_BOT_TOKEN;

let bot: Telegraf | null = null;

if (token) {
  bot = new Telegraf(token);

  bot.action(/^approve_(.+)/, async (ctx) => {
    const draftId = ctx.match[1];
    await ctx.answerCbQuery("Posting to Twitter...");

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

      const url = await postToTwitter(draft.content, draft.imageUrl ?? undefined);

      await prisma.draftPost.update({
        where: { id: draftId },
        data: { status: "Posted" },
      });

      await ctx.editMessageText(
        `🚀 Successfully Posted to Twitter!\n\n${url}`
      );
    } catch (error) {
      console.error("[Telegram] Approve handler error:", error);
      await ctx.editMessageText(
        "❌ Failed to post to Twitter. Check server logs."
      );
    }
  });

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
}

export async function POST(request: NextRequest) {
  console.log("🚨 WEBHOOK HIT HUA!");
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
