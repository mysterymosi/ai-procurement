"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const profileSchema = z.object({
  display_name: z.string().max(120).optional().nullable(),
  company_name: z.string().max(200).optional().nullable(),
  sector: z.string().max(120).optional().nullable(),
  bio: z.string().max(2000).optional().nullable(),
});

export async function updateProfile(_prev: unknown, formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) {
    return { error: "You must be signed in." };
  }

  const parsed = profileSchema.safeParse({
    display_name: formData.get("display_name") || null,
    company_name: formData.get("company_name") || null,
    sector: formData.get("sector") || null,
    bio: formData.get("bio") || null,
  });
  if (!parsed.success) {
    return { error: parsed.error.flatten().fieldErrors };
  }

  const { error } = await supabase
    .from("profiles")
    .update({
      display_name: parsed.data.display_name ?? null,
      company_name: parsed.data.company_name ?? null,
      sector: parsed.data.sector ?? null,
      bio: parsed.data.bio ?? null,
    })
    .eq("id", user.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/profile");
  return { success: true };
}
