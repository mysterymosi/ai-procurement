"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function saveOpportunity(opportunityId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { error: "Sign in to save opportunities." };
  }

  const { error } = await supabase.from("saved_opportunities").upsert(
    {
      user_id: user.id,
      opportunity_id: opportunityId,
      saved_at: new Date().toISOString(),
    },
    { onConflict: "user_id,opportunity_id" },
  );

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/dashboard");
  revalidatePath(`/opportunities/${opportunityId}`);
  return { success: true };
}

export async function unsaveOpportunity(opportunityId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { error: "Sign in required." };
  }

  const { error } = await supabase
    .from("saved_opportunities")
    .delete()
    .eq("user_id", user.id)
    .eq("opportunity_id", opportunityId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/dashboard");
  revalidatePath(`/opportunities/${opportunityId}`);
  return { success: true };
}
