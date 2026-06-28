import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generatePosts } from "@/lib/llm";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");

    const where = status ? { status } : {};

    const drafts = await prisma.draftPost.findMany({
      where,
      include: { log: { select: { rawNotes: true, category: true } } },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ drafts });
  } catch (error) {
    console.error("Drafts fetch error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, action, content } = body as {
      id: string;
      action: "approve" | "edit" | "regenerate";
      content?: string;
    };

    if (!id || !action) {
      return NextResponse.json(
        { error: "id and action are required" },
        { status: 400 }
      );
    }

    const draft = await prisma.draftPost.findUnique({ where: { id } });

    if (!draft) {
      return NextResponse.json({ error: "Draft not found" }, { status: 404 });
    }

    switch (action) {
      case "approve": {
        const updated = await prisma.draftPost.update({
          where: { id },
          data: { status: "Approved" },
        });
        return NextResponse.json({ draft: updated });
      }

      case "edit": {
        if (content === undefined) {
          return NextResponse.json(
            { error: "content is required for edit action" },
            { status: 400 }
          );
        }
        const updated = await prisma.draftPost.update({
          where: { id },
          data: { content },
        });
        return NextResponse.json({ draft: updated });
      }

      case "regenerate": {
        const log = await prisma.devLog.findUnique({
          where: { id: draft.logId },
        });
        if (!log) {
          return NextResponse.json(
            { error: "Parent dev log not found" },
            { status: 404 }
          );
        }

        const llmResult = await generatePosts(log.rawNotes, log.category);
        const newContent =
          draft.platform === "X"
            ? llmResult.twitter
            : draft.platform === "LinkedIn"
              ? llmResult.linkedin
              : llmResult.instagram;

        const updated = await prisma.draftPost.update({
          where: { id },
          data: { content: newContent },
        });
        return NextResponse.json({ draft: updated });
      }

      default:
        return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }
  } catch (error) {
    console.error("Draft update error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
