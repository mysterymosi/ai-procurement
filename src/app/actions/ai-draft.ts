"use server";

import { createClient } from "@/lib/supabase/server";
import { rateLimitAllow } from "@/lib/rate-limit";
import { generateBidDraftContent, getPromptVersion } from "@/lib/ai/provider";

function truncate(s: string, max: number) {
  if (s.length <= max) return s;
  return `${s.slice(0, max)}\n\n[truncated for token limits]`;
}

export type GenerateBidState =
  | { error: string }
  | {
      output_text: string;
      model: string;
      provider: string;
      prompt_version: string;
      request_id?: string;
    };

export async function generateBidDraftAction(
  _prev: GenerateBidState | undefined,
  formData: FormData,
): Promise<GenerateBidState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { error: "Sign in required." };
  }

  const rlKey = `ai-draft:${user.id}`;
  if (!rateLimitAllow(rlKey, 20, 60 * 60 * 1000)) {
    return {
      error: "Too many AI requests this hour. Try again later.",
    };
  }

  const strengths = String(formData.get("strengths") ?? "");
  const experience = String(formData.get("experience") ?? "");
  const compliance = String(formData.get("compliance") ?? "");
  let opportunityContext = String(formData.get("opportunity_context") ?? "");
  const opportunityId = String(formData.get("opportunity_id") ?? "").trim();

  if (opportunityId) {
    const { data: opp } = await supabase
      .from("opportunities")
      .select("title,description,deadline_at,country,type,source_url")
      .eq("id", opportunityId)
      .maybeSingle();

    if (opp) {
      const block = [
        `Title: ${opp.title}`,
        opp.deadline_at ? `Deadline: ${opp.deadline_at}` : "",
        opp.country ? `Country/region: ${opp.country}` : "",
        `Type: ${opp.type}`,
        opp.source_url ? `Link: ${opp.source_url}` : "",
        "",
        opp.description,
      ]
        .filter(Boolean)
        .join("\n");
      opportunityContext = [block, opportunityContext]
        .filter(Boolean)
        .join("\n\n");
    }
  }

  opportunityContext = truncate(opportunityContext, 14_000);

  const { data: profile } = await supabase
    .from("profiles")
    .select("company_name, sector, bio, company_facts")
    .eq("id", user.id)
    .maybeSingle();

  const companyBlock = [
    profile?.company_name ? `Company: ${profile.company_name}` : "",
    profile?.sector ? `Sector: ${profile.sector}` : "",
    profile?.bio ? `Bio: ${profile.bio}` : "",
    profile?.company_facts
      ? `Facts (JSON): ${JSON.stringify(profile.company_facts)}`
      : "",
  ]
    .filter(Boolean)
    .join("\n");

  try {
    const { text, model, provider, requestId } = await generateBidDraftContent({
      companyBlock,
      strengths,
      experience,
      compliance,
      opportunityBlock: opportunityContext,
    });

    console.info("[ai] bid draft", {
      userId: user.id,
      requestId,
      provider,
      model,
      promptVersion: getPromptVersion(),
    });

    return {
      output_text: text,
      model,
      provider,
      prompt_version: getPromptVersion(),
      request_id: requestId,
    };
  } catch (e) {
    const message = e instanceof Error ? e.message : "Generation failed";
    console.error("[ai] error", message);
    return { error: message };
  }
}
