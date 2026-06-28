import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { generatePosts } from "@/lib/llm";
import { sendDraftForApproval } from "@/lib/telegram";

const bodySchema = z.object({
  rawNotes: z.string().min(1, "Raw notes are required"),
  category: z.string().min(1, "Category is required"),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = bodySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { rawNotes, category } = parsed.data;

    const devLog = await prisma.devLog.create({
      data: { rawNotes, category },
    });

    const platforms = ["X", "LinkedIn", "Instagram"] as const;

    let posts: { platform: string; content: string }[];

    try {
      const llmResult = await generatePosts(rawNotes, category);
      posts = [
        { platform: "X", content: llmResult.twitter },
        { platform: "LinkedIn", content: llmResult.linkedin },
        { platform: "Instagram", content: llmResult.instagram },
      ];
    } catch {
      posts = platforms.map((platform) => ({
        platform,
        content: `*Draft post for ${platform}*\n\n${rawNotes}\n\n*Generated with fallback content.*`,
      }));
    }

    const drafts = await Promise.all(
      posts.map((post) =>
        prisma.draftPost.create({
          data: {
            logId: devLog.id,
            platform: post.platform,
            content: post.content,
          },
        })
      )
    );

    const xDraft = drafts.find((d) => d.platform === "X");
    if (xDraft) {
      sendDraftForApproval(xDraft.id, xDraft.content).then((msgId) => {
        if (msgId) {
          prisma.draftPost
            .update({
              where: { id: xDraft.id },
              data: { telegramMessageId: msgId },
            })
            .catch(console.error);
        }
      });
    }

    return NextResponse.json({ logId: devLog.id, drafts }, { status: 201 });
  } catch (error) {
    console.error("Generate error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
