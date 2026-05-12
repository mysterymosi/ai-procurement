import OpenAI from "openai";
import {
  BID_DRAFT_SYSTEM_PROMPT,
  buildBidDraftUserPrompt,
} from "../prompts";
import type { AiDraftInput, AiDraftProvider, AiDraftResult } from "../types";

export class OpenAiDraftProvider implements AiDraftProvider {
  readonly name = "openai" as const;

  async generateBidDraft(input: AiDraftInput): Promise<AiDraftResult> {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error("OPENAI_API_KEY is not configured");
    }

    const model = process.env.OPENAI_MODEL ?? "gpt-4o-mini";
    const client = new OpenAI({ apiKey });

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
