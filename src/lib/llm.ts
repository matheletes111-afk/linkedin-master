export interface LLMResponse {
  twitter: string;
  linkedin: string;
  instagram: string;
}

const SYSTEM_PROMPT = `You are a social media content strategist specializing in software development content.
Given raw developer notes, generate three distinct social media posts tailored to each platform's culture.

Platform requirements:
- X (Twitter): Short, punchy, under 280 characters. Include a hook, a lesson, and 1-2 relevant hashtags.
- LinkedIn: Professional yet narrative, 3-5 paragraphs with bullet points for readability. Focus on career growth, technical problem-solving, and lessons learned. End with a question to boost engagement.
- Instagram: Engaging caption with an opening hook, 2-3 short paragraphs with line breaks for clean presentation, and a block of 5-10 technical hashtags. Keep it conversational and developer-focused.

Return JSON only with keys: twitter, linkedin, instagram.`;

function buildPrompt(rawNotes: string, category: string): string {
  return `Category: ${category}\nRaw notes: ${rawNotes}\n\nGenerate platform-optimized posts.`;
}

export async function generatePosts(
  rawNotes: string,
  category: string
): Promise<LLMResponse> {
  const apiKey = process.env.LLM_API_KEY;
  const baseUrl = process.env.LLM_BASE_URL ?? "https://api.openai.com/v1";
  const model = process.env.LLM_MODEL ?? "gpt-4o-mini";

  if (!apiKey) {
    return getFallbackPosts(rawNotes, category);
  }

  const res = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: buildPrompt(rawNotes, category) },
      ],
      temperature: 0.8,
      response_format: { type: "json_object" },
    }),
  });

  if (!res.ok) {
    throw new Error(`LLM request failed: ${res.status} ${await res.text()}`);
  }

  const data = await res.json();
  const parsed: LLMResponse = JSON.parse(data.choices[0].message.content);
  return parsed;
}

function getFallbackPosts(rawNotes: string, category: string): LLMResponse {
  const snippet = rawNotes.slice(0, 80).trim();
  return {
    twitter: `💻 Just solved a ${category} challenge: "${snippet}"\n\nKey takeaway: Always question your assumptions. #dev #build`,
    linkedin: `Today I tackled an interesting ${category} problem.\n\n**What I worked on:**\n${rawNotes.slice(0, 200)}\n\n**The challenge:**\nDebugging unexpected behavior in a system I thought I understood.\n\n**Key takeaway:**\nSometimes the smallest assumptions lead to the biggest bugs.\n\nWhat's the last bug that humbled you? 👇`,
    instagram: `The ${category} struggle is real... 😅\n\nToday's mission:\n${rawNotes.slice(0, 150)}\n\nWhat I learned: slow down, question everything, and trust the process.\n\n#dev #coding #${category.replace(/\s+/g, "")} #programming #softwareengineering #webdev #tech #buildinpublic #100DaysOfCode #devjourney`,
  };
}
