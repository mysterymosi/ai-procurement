export type AiProviderName = "openai" | "gemini" | "groq";

export type AiDraftInput = {
  companyBlock: string;
  strengths: string;
  experience: string;
  compliance: string;
  opportunityBlock: string;
};

export type AiDraftResult = {
  text: string;
  model: string;
  provider: AiProviderName;
  requestId?: string;
};

export interface AiDraftProvider {
  readonly name: AiProviderName;
  generateBidDraft(input: AiDraftInput): Promise<AiDraftResult>;
}
