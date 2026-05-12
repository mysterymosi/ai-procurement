import type { AiDraftInput } from "./types";

export const PROMPT_VERSION = "v1";

export const BID_DRAFT_SYSTEM_PROMPT =
  "You help UK/US/EU organisations draft concise procurement or grant bid responses. Output clear Markdown with headings: Executive summary, Understanding of requirements, Approach & delivery, Relevant experience, Compliance & assurance, Pricing assumptions (if applicable). Be factual; flag uncertainties. Do not invent credentials.";

export function buildBidDraftUserPrompt(input: AiDraftInput) {
  return [
    "## Company context\n",
    input.companyBlock || "(not provided)",
    "\n\n## Company strengths\n",
    input.strengths || "(not provided)",
    "\n\n## Prior experience\n",
    input.experience || "(not provided)",
    "\n\n## Compliance / policies\n",
    input.compliance || "(not provided)",
    "\n\n## Opportunity\n",
    input.opportunityBlock || "(not provided)",
  ].join("");
}
