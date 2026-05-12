import { PROMPT_VERSION } from "./prompts";
import { GeminiDraftProvider } from "./providers/gemini";
import { GroqDraftProvider } from "./providers/groq";
import { OpenAiDraftProvider } from "./providers/openai";
import type { AiDraftInput, AiDraftProvider, AiDraftResult } from "./types";

function getDraftProvider(): AiDraftProvider {
  const provider = (process.env.AI_PROVIDER ?? "openai").toLowerCase();

  if (provider === "gemini") return new GeminiDraftProvider();
  if (provider === "groq") return new GroqDraftProvider();
  if (provider === "openai") return new OpenAiDraftProvider();

  throw new Error(
    `Unsupported AI_PROVIDER "${provider}". Use "openai", "gemini", or "groq".`,
  );
}

export async function generateBidDraftContent(
  input: AiDraftInput,
): Promise<AiDraftResult> {
  return getDraftProvider().generateBidDraft(input);
}

export function getPromptVersion() {
  return PROMPT_VERSION;
}
