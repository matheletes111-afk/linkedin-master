interface LinkedInProfile {
  sub: string; // Naye API mein 'id' ki jagah 'sub' aata hai
}

interface LinkedInPostResult {
  id: string;
}

export async function postToLinkedIn(text: string): Promise<string> {
  const token = process.env.LINKEDIN_ACCESS_TOKEN;
  if (!token) {
    throw new Error("LINKEDIN_ACCESS_TOKEN not configured in .env");
  }

  // Step 1: Get Profile URN (Updated to /v2/userinfo)
  const profileRes = await fetch("https://api.linkedin.com/v2/userinfo", {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!profileRes.ok) {
    throw new Error(
      `LinkedIn profile fetch failed: ${profileRes.status} ${await profileRes.text()}`
    );
  }

  const profile: LinkedInProfile = await profileRes.json();
  const author = `urn:li:person:${profile.sub}`;

  // Step 2: Create UGC Post
  const body = {
    author,
    lifecycleState: "PUBLISHED",
    specificContent: {
      "com.linkedin.ugc.ShareContent": {
        shareCommentary: {
          text,
        },
        shareMediaCategory: "NONE",
      },
    },
    visibility: {
      "com.linkedin.ugc.MemberNetworkVisibility": "PUBLIC",
    },
  };

  const postRes = await fetch("https://api.linkedin.com/v2/ugcPosts", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      "X-Restli-Protocol-Version": "2.0.0",
    },
    body: JSON.stringify(body),
  });

  if (!postRes.ok) {
    throw new Error(
      `LinkedIn post failed: ${postRes.status} ${await postRes.text()}`
    );
  }

  const result: LinkedInPostResult = await postRes.json();
  return `https://www.linkedin.com/feed/update/${result.id}`;
}