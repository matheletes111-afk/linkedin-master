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
  imageUrl?: string // Hum isko abhi use nahi karenge due to Free Tier restriction
): Promise<string> {
  const twitterClient = getClient();

  // Twitter API v2 Free Tier sirf text allow karta hai. 
  // Media upload (v1) pe 402 Payment Required error aata hai.
  // Isliye hum yahan directly sirf text post kar rahe hain.
  const tweet = await twitterClient.v2.tweet(text);

  return `https://x.com/i/status/${tweet.data.id}`;
}