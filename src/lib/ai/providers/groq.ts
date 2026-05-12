import OpenAI from "openai";
import {
  BID_DRAFT_SYSTEM_PROMPT,
  buildBidDraftUserPrompt,
} from "../prompts";
import type { AiDraftInput, AiDraftProvider, AiDraftResult } from "../types";

export class GroqDraftProvider implements AiDraftProvider {
  readonly name = "groq" as const;

  async generateBidDraft(input: AiDraftInput): Promise<AiDraftResult> {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      throw new Error("GROQ_API_KEY is not configured");
    }

    const model = process.env.GROQ_MODEL ?? "openai/gpt-oss-20b";
    const client = new OpenAI({
      apiKey,
      baseURL: "https://api.groq.com/openai/v1",
    });

    const completion = await client.chat.completions.create({
      model,
      max_completion_tokens: 4096,
      messages: [
        {
          role: "system",
          content: BID_DRAFT_SYSTEM_PROMPT,
        },
        {
          role: "user",
          content: buildBidDraftUserPrompt(input),
        },
      ],
    });

    const text = completion.choices[0]?.message?.content?.trim() ?? "";
    if (!text) {
      throw new Error("Model returned empty content");
    }

    return {
      text,
      model,
      provider: this.name,
      requestId: completion.id,
    };
  }
}
