"use server";

import { revalidatePath } from "next/cache";
import Papa from "papaparse";
import { z } from "zod";
import { createServiceClient } from "@/lib/supabase/service";
import { createClient } from "@/lib/supabase/server";

function parseAdminEmails(): Set<string> {
  return new Set(
    (process.env.ADMIN_EMAILS ?? "")
      .split(",")
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean),
  );
}

const optionalIso = z
  .union([z.string().min(1), z.null()])
  .optional()
  .transform((v) => {
    if (v == null || v === "") return null;
    const d = new Date(v);
    return Number.isNaN(d.getTime()) ? null : d.toISOString();
  });

const rowSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional().default(""),
  source: z.string().optional().default("manual"),
  source_url: z.preprocess(
    (v) => {
      if (v == null || v === "") return null;
      const s = String(v).trim();
      return s === "" ? null : s;
    },
    z.union([z.string().url(), z.null()]),
  ),
  country: z.string().optional().nullable(),
  region: z.string().optional().nullable(),
  type: z.preprocess(
    (val) => {
      const s = String(val ?? "procurement").toLowerCase();
      return s === "grant" ? "grant" : "procurement";
    },
    z.enum(["procurement", "grant"]),
  ),
  published_at: optionalIso,
  deadline_at: optionalIso,
});

async function assertAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const email = user?.email?.toLowerCase();
  if (!email || !parseAdminEmails().has(email)) {
    throw new Error("Forbidden");
  }
  return user;
}

function mapRecords(rows: Record<string, string>[]) {
  const pick = (row: Record<string, string>, ...keys: string[]) => {
    const entries = Object.entries(row);
    for (const key of keys) {
      const found = entries.find(
        ([k]) => k.trim().toLowerCase() === key.toLowerCase(),
      );
      if (found) return found[1];
    }
    return "";
  };

  return rows.map((row) => ({
    title: pick(row, "title").trim(),
    description: pick(row, "description", "summary") || "",
    source: pick(row, "source") || "manual",
    source_url: pick(row, "source_url", "url", "link") || "",
    country: pick(row, "country") || null,
    region: pick(row, "region") || null,
    type: (pick(row, "type") || "procurement").toLowerCase(),
    published_at: pick(row, "published_at", "published") || null,
    deadline_at: pick(row, "deadline_at", "deadline") || null,
  }));
}

export async function importOpportunitiesJson(raw: unknown) {
  try {
    await assertAdmin();
  } catch {
    return { error: "Forbidden" };
  }

  const parsed = z.array(rowSchema).max(500).safeParse(raw);
  if (!parsed.success) {
    return { error: "Invalid JSON payload.", details: parsed.error.flatten() };
  }

  const rows = parsed.data.map((r) => ({
    title: r.title,
    description: r.description ?? "",
    source: r.source ?? "manual",
    source_url: r.source_url,
    country: r.country ?? null,
    region: r.region ?? null,
    type: r.type,
    published_at: r.published_at,
    deadline_at: r.deadline_at,
    raw_payload: {},
  }));

  const admin = createServiceClient();
  const { error } = await admin.from("opportunities").insert(rows);
  if (error) {
    return { error: error.message };
  }

  revalidatePath("/opportunities");
  return { inserted: rows.length };
}

export async function importOpportunitiesCsv(formData: FormData) {
  try {
    await assertAdmin();
  } catch {
    return { error: "Forbidden" };
  }

  const file = formData.get("file");
  if (!(file instanceof Blob)) {
    return { error: "Missing CSV file." };
  }

  const text = await file.text();
  const { data, errors } = Papa.parse<Record<string, string>>(text, {
    header: true,
    skipEmptyLines: true,
  });

  if (errors.length) {
    return { error: errors[0]?.message ?? "CSV parse error" };
  }

  const normalized = mapRecords(data);
  const parsed = z.array(rowSchema).max(500).safeParse(normalized);
  if (!parsed.success) {
    return {
      error: "CSV rows failed validation.",
      details: parsed.error.flatten(),
    };
  }

  const rows = parsed.data.map((r) => ({
    title: r.title,
    description: r.description ?? "",
    source: r.source ?? "manual",
    source_url: r.source_url,
    country: r.country ?? null,
    region: r.region ?? null,
    type: r.type,
    published_at: r.published_at,
    deadline_at: r.deadline_at,
    raw_payload: {},
  }));

  const admin = createServiceClient();
  const { error } = await admin.from("opportunities").insert(rows);
  if (error) {
    return { error: error.message };
  }

  revalidatePath("/opportunities");
  return { inserted: rows.length };
}
