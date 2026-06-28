import { TwitterApi } from "twitter-api-v2";

let client: TwitterApi | null = null;

function getClient(): TwitterApi {
  if (client) return client;

  const appKey = process.env.TWITTER_API_KEY;
  const appSecret = process.env.TWITTER_API_SECRET;
  const accessToken = process.env.TWITTER_ACCESS_TOKEN;
  const accessSecret = process.env.TWITTER_ACCESS_SECRET;

  if (!appKey || !appSecret || !accessToken || !accessSecret) {
    throw new Error(
      "Twitter API credentials not configured in .env"
    );
  }

  client = new TwitterApi({ appKey, appSecret, accessToken, accessSecret });
  return client;
}

export async function postToTwitter(
  text: string,
  imageUrl?: string
): Promise<string> {
  const twitterClient = getClient();

  let mediaIds: string[] = [];

  if (imageUrl) {
    const response = await fetch(imageUrl);
    const buffer = Buffer.from(await response.arrayBuffer());
    const mediaId = await twitterClient.v1.uploadMedia(buffer, {
      mimeType: response.headers.get("content-type") || "image/jpeg",
    });
    mediaIds = [mediaId];
  }

  const tweet = await twitterClient.v2.tweet({
    text,
    media: mediaIds.length > 0 ? { media_ids: mediaIds as [string] } : undefined,
  });

  return `https://x.com/i/status/${tweet.data.id}`;
}
