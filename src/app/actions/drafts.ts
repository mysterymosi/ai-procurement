"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const inputsSchema = z.object({
  strengths: z.string().max(8000).optional().nullable(),
  experience: z.string().max(8000).optional().nullable(),
  compliance: z.string().max(8000).optional().nullable(),
  opportunity_context: z.string().max(32000).optional().nullable(),
});

export async function upsertBidDraft(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { error: "Sign in required." };
  }

  const draftId = (formData.get("draft_id") as string) || "";
  const opportunityId = (formData.get("opportunity_id") as string) || "";
  const outputText = (formData.get("output_text") as string) ?? "";
  const model = (formData.get("model") as string) || "gpt-4o-mini";
  const provider = (formData.get("provider") as string) || "openai";
  const promptVersion = (formData.get("prompt_version") as string) || "v1";

  const inputsParsed = inputsSchema.safeParse({
    strengths: formData.get("strengths"),
    experience: formData.get("experience"),
    compliance: formData.get("compliance"),
    opportunity_context: formData.get("opportunity_context"),
  });

  if (!inputsParsed.success) {
    return { error: "Invalid inputs." };
  }

  const inputs_json = inputsParsed.data;

  if (draftId) {
    const { data, error } = await supabase
      .from("bid_drafts")
      .update({
        inputs_json,
        output_text: outputText,
        model,
        provider,
        prompt_version: promptVersion,
      })
      .eq("id", draftId)
      .eq("user_id", user.id)
      .select("id")
      .single();

    if (error) {
      return { error: error.message };
    }
    revalidatePath("/dashboard");
    revalidatePath(`/drafts/${data.id}`);
    return { success: true, id: data.id };
  }

  const { data, error } = await supabase
    .from("bid_drafts")
    .insert({
      user_id: user.id,
      opportunity_id: opportunityId || null,
      inputs_json,
      output_text: outputText,
      model,
      provider,
      prompt_version: promptVersion,
    })
    .select("id")
    .single();

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/dashboard");
  revalidatePath(`/drafts/${data.id}`);
  return { success: true, id: data.id };
}
