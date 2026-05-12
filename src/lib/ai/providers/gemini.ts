import {
  BID_DRAFT_SYSTEM_PROMPT,
  buildBidDraftUserPrompt,
} from "../prompts";
import type { AiDraftInput, AiDraftProvider, AiDraftResult } from "../types";

type GeminiPart = {
  text?: string;
};

type GeminiResponse = {
  responseId?: string;
  candidates?: Array<{
    content?: {
      parts?: GeminiPart[];
    };
  }>;
  error?: {
    message?: string;
  };
};

export class GeminiDraftProvider implements AiDraftProvider {
  readonly name = "gemini" as const;

  async generateBidDraft(input: AiDraftInput): Promise<AiDraftResult> {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not configured");
    }

    const model = process.env.GEMINI_MODEL ?? "gemini-2.5-flash";
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        model,
      )}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: BID_DRAFT_SYSTEM_PROMPT }],
          },
          contents: [
            {
              role: "user",
              parts: [{ text: buildBidDraftUserPrompt(input) }],
            },
          ],
          generationConfig: {
            maxOutputTokens: 4096,
          },
        }),
      },
    );

    const data = (await response.json().catch(() => ({}))) as GeminiResponse;

    if (!response.ok) {
      throw new Error(data.error?.message ?? "Gemini generation failed");
    }

    const text =
      data.candidates?.[0]?.content?.parts
        ?.map((part) => part.text ?? "")
        .join("")
        .trim() ?? "";

    if (!text) {
      throw new Error("Model returned empty content");
    }

    return {
      text,
      model,
      provider: this.name,
      requestId: data.responseId,
    };
  }
}
