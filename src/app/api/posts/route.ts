import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const bodySchema = z.object({
  draftId: z.string().min(1),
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

    const { draftId } = parsed.data;

    const draft = await prisma.draftPost.findUnique({ where: { id: draftId } });

    if (!draft) {
      return NextResponse.json({ error: "Draft not found" }, { status: 404 });
    }

    if (draft.status !== "Approved") {
      return NextResponse.json(
        { error: "Only approved drafts can be published" },
        { status: 400 }
      );
    }

    // ------------------------------------------------------------------
    // PLACEHOLDER: Real API integration for each platform goes here.
    //
    // X API  (v2)  — POST https://api.twitter.com/2/tweets
    //   Requires OAuth 1.0a or OAuth 2.0 Bearer Token
    //
    // Meta Graph API — POST /{ig-user-id}/media?caption=...
    //   Requires Facebook Page + Instagram Business Account + long-lived token
    //
    // LinkedIn API — POST https://api.linkedin.com/rest/posts
    //   Requires 2-legged OAuth with org URN
    //
    // Example:
    //   if (draft.platform === "X") {
    //     const res = await fetch("https://api.twitter.com/2/tweets", {
    //       method: "POST",
    //       headers: {
    //         Authorization: `Bearer ${process.env.X_API_BEARER_TOKEN}`,
    //         "Content-Type": "application/json",
    //       },
    //       body: JSON.stringify({ text: draft.content }),
    //     });
    //     if (!res.ok) throw new Error(`X API: ${res.status}`);
    //   }
    // ------------------------------------------------------------------

    const published = await prisma.draftPost.update({
      where: { id: draftId },
      data: {
        status: "Posted",
        scheduledTime: new Date(),
      },
    });

    return NextResponse.json({ draft: published });
  } catch (error) {
    console.error("Publish error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
