import Groq from "groq-sdk";
import { logger } from "../lib/logger";

let groqClient: Groq | null = null;

function getGroqClient(): Groq {
  if (!groqClient) {
    const apiKey = process.env["GROQ_API_KEY"];
    if (!apiKey) throw new Error("GROQ_API_KEY environment variable is required");
    groqClient = new Groq({ apiKey });
  }
  return groqClient;
}

export interface VideoScript {
  videoNumber: number;
  title: string;
  tiktokScript: string;
  youtubeScript: string;
  visualPrompts: string[];
  thumbnailConcept: string;
  seoMetadata: {
    title: string;
    description: string;
    tags: string[];
    hashtags: string[];
  };
  productionNotes: string;
}

interface GenerateOptions {
  topic: string;
  targetAudience: string;
  contentType: "tiktok" | "youtube" | "both";
  referenceVideo?: string;
}

export async function generateVideoScripts(
  options: GenerateOptions,
): Promise<VideoScript[]> {
  const client = getGroqClient();

  const contentTypeDesc =
    options.contentType === "both"
      ? "both TikTok (short-form, 60-90s) and YouTube (long-form, 8-15 min)"
      : options.contentType === "tiktok"
        ? "TikTok (short-form, 60-90s)"
        : "YouTube (long-form, 8-15 min)";

  const refVideoNote = options.referenceVideo
    ? `\nReference video style/link to draw inspiration from: ${options.referenceVideo}`
    : "";

  const prompt = `You are an expert video content strategist and scriptwriter. Generate a complete production package for exactly 3 videos on the following brief:

Topic: ${options.topic}
Target Audience: ${options.targetAudience}
Content Type: ${contentTypeDesc}${refVideoNote}

Return ONLY a valid JSON array with exactly 3 video objects. Each object must have ALL of these fields:

{
  "videoNumber": <1, 2, or 3>,
  "title": "<compelling video title>",
  "tiktokScript": "<full TikTok script with hook, content, CTA — format as: [HOOK]\\n...\\n[MAIN CONTENT]\\n...\\n[CTA]\\n...>",
  "youtubeScript": "<full YouTube script with intro, chapters, outro — format as: [INTRO]\\n...\\n[CHAPTER 1: Title]\\n...\\n[OUTRO]\\n...>",
  "visualPrompts": ["<detailed visual/B-roll prompt 1>", "<prompt 2>", "<prompt 3>", "<prompt 4>", "<prompt 5>"],
  "thumbnailConcept": "<detailed thumbnail design description with text, colors, composition>",
  "seoMetadata": {
    "title": "<SEO-optimized video title>",
    "description": "<150-200 word YouTube description with keywords>",
    "tags": ["tag1", "tag2", "tag3", "tag4", "tag5", "tag6", "tag7", "tag8"],
    "hashtags": ["#hashtag1", "#hashtag2", "#hashtag3", "#hashtag4", "#hashtag5"]
  },
  "productionNotes": "<specific filming tips, editing notes, music suggestions, pacing advice>"
}

Make all 3 videos complementary but distinct — different angles, hooks, and formats for the same topic. Be detailed and specific. Return only the JSON array, no markdown, no commentary.`;

  logger.info({ topic: options.topic }, "Generating video scripts with Groq");

  const completion = await client.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    messages: [{ role: "user", content: prompt }],
    temperature: 0.8,
    max_tokens: 8000,
  });

  const content = completion.choices[0]?.message?.content;
  if (!content) throw new Error("Empty response from Groq");

  const jsonMatch = content.match(/\[[\s\S]*\]/);
  if (!jsonMatch) throw new Error("Could not extract JSON from Groq response");

  const scripts: VideoScript[] = JSON.parse(jsonMatch[0]);

  if (!Array.isArray(scripts) || scripts.length !== 3) {
    throw new Error(`Expected 3 video scripts, got ${scripts.length}`);
  }

  return scripts;
}
