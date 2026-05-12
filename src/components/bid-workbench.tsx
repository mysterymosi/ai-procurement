"use client";

import { useState, useTransition } from "react";
import {
  CircleCheck,
  FilePenLine,
  Loader2,
  Save,
  Sparkles,
} from "lucide-react";

import {
  generateBidDraftAction,
  type GenerateBidState,
} from "@/app/actions/ai-draft";
import { upsertBidDraft } from "@/app/actions/drafts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { BidDraftEditor } from "@/components/bid-draft-editor";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";

export function BidWorkbench({
  opportunityId,
  draftId,
  initial,
}: {
  opportunityId: string;
  draftId?: string;
  initial?: {
    strengths?: string;
    experience?: string;
    compliance?: string;
    opportunity_context?: string;
    output_text?: string;
  };
}) {
  const [genPending, startGenerate] = useTransition();
  const [genState, setGenState] = useState<GenerateBidState | undefined>();

  const [strengths, setStrengths] = useState(initial?.strengths ?? "");
  const [experience, setExperience] = useState(initial?.experience ?? "");
  const [compliance, setCompliance] = useState(initial?.compliance ?? "");
  const [extraContext, setExtraContext] = useState(
    initial?.opportunity_context ?? "",
  );
  const [output, setOutput] = useState(initial?.output_text ?? "");
  const [pendingSave, setPendingSave] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  async function handleSave() {
    setPendingSave(true);
    setSaveMessage(null);

    const fd = new FormData();
    fd.set("opportunity_id", opportunityId);
    if (draftId) fd.set("draft_id", draftId);
    fd.set("strengths", strengths);
    fd.set("experience", experience);
    fd.set("compliance", compliance);
    fd.set("opportunity_context", extraContext);
    fd.set("output_text", output);

    if (genState && "model" in genState) {
      fd.set("model", genState.model);
      fd.set("provider", genState.provider);
      fd.set("prompt_version", genState.prompt_version);
    } else {
      fd.set("model", "gpt-4o-mini");
      fd.set("provider", "openai");
      fd.set("prompt_version", "v1");
    }

    const result = await upsertBidDraft(fd);
    setPendingSave(false);

    if ("error" in result && result.error) {
      setSaveMessage(
        typeof result.error === "string" ? result.error : "Save failed",
      );
      return;
    }

    setSaveMessage("Draft saved to your dashboard.");
  }

  const genError = genState && "error" in genState ? genState.error : null;
  const hasOutput = output.trim().length > 0;
  const inputCount = [strengths, experience, compliance, extraContext].filter(
    (value) => value.trim().length > 0,
  ).length;

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <Card>
        <CardHeader className="gap-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex flex-col gap-1.5">
              <CardTitle className="flex items-center gap-2">
                <FilePenLine aria-hidden className="size-4" />
                Response inputs
              </CardTitle>
              <CardDescription>
                The linked opportunity is merged server-side; add the evidence
                and context that should shape the draft.
              </CardDescription>
            </div>
            <Badge variant="secondary" className="tabular-nums">
              {inputCount}/4 filled
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <form
            id="bid-generate"
            className="flex flex-col gap-4"
            action={(formData) => {
              startGenerate(async () => {
                const next = await generateBidDraftAction(undefined, formData);
                setGenState(next);
                if (
                  next &&
                  "output_text" in next &&
                  next.output_text
                ) {
                  setOutput(next.output_text);
                }
              });
            }}
          >
            <input type="hidden" name="opportunity_id" value={opportunityId} />
            <div className="flex flex-col gap-2">
              <div className="flex flex-col gap-1">
                <Label htmlFor="strengths">Company strengths</Label>
                <p className="text-xs text-muted-foreground">
                  Differentiators the evaluator should remember.
                </p>
              </div>
              <Textarea
                id="strengths"
                name="strengths"
                rows={5}
                value={strengths}
                onChange={(e) => setStrengths(e.target.value)}
                placeholder="Differentiators, certifications, delivery capacity…"
              />
            </div>
            <div className="flex flex-col gap-2">
              <div className="flex flex-col gap-1">
                <Label htmlFor="experience">Relevant experience</Label>
                <p className="text-xs text-muted-foreground">
                  Comparable work, outcomes, references, and proof points.
                </p>
              </div>
              <Textarea
                id="experience"
                name="experience"
                rows={5}
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                placeholder="Similar contracts, outcomes, references…"
              />
            </div>
            <div className="flex flex-col gap-2">
              <div className="flex flex-col gap-1">
                <Label htmlFor="compliance">Compliance / assurance</Label>
                <p className="text-xs text-muted-foreground">
                  Policies, security, insurance, and accreditations.
                </p>
              </div>
              <Textarea
                id="compliance"
                name="compliance"
                rows={3}
                value={compliance}
                onChange={(e) => setCompliance(e.target.value)}
                placeholder="Policies, security, insurance, accreditations…"
              />
            </div>
            <div className="flex flex-col gap-2">
              <div className="flex flex-col gap-1">
                <Label htmlFor="opportunity_context">
                  Extra opportunity notes
                </Label>
                <p className="text-xs text-muted-foreground">
                  Clarifications, attachments, scoring criteria, or constraints.
                </p>
              </div>
              <Textarea
                id="opportunity_context"
                name="opportunity_context"
                rows={4}
                value={extraContext}
                onChange={(e) => setExtraContext(e.target.value)}
                placeholder="Evaluation criteria, clarifications, attachments summary…"
              />
            </div>
            {genError ? (
              <p
                className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
                role="alert"
              >
                {genError}
              </p>
            ) : null}
          </form>
        </CardContent>
        <CardFooter className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">
            Generate when your notes are specific enough to guide tone and
            evidence.
          </p>
          <Button
            type="submit"
            form="bid-generate"
            disabled={genPending}
            className="min-h-10 px-4"
          >
            {genPending ? (
              <Loader2 data-icon="inline-start" className="animate-spin" />
            ) : (
              <Sparkles data-icon="inline-start" />
            )}
            {genPending ? "Generating..." : "Generate draft"}
          </Button>
        </CardFooter>
      </Card>

      <Card>
        <CardHeader className="gap-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex flex-col gap-1.5">
              <CardTitle>Draft workspace</CardTitle>
              <CardDescription>
                Edit as rich text; saved draft stays Markdown for Word or your
                procurement portal.
              </CardDescription>
            </div>
            <Badge variant={hasOutput ? "secondary" : "outline"}>
              {hasOutput ? "Draft ready" : "Awaiting generation"}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <BidDraftEditor markdown={output} onMarkdownChange={setOutput} />
          {genState && "model" in genState ? (
            <div className="rounded-xl border bg-muted/30 p-3">
              <p className="text-xs leading-5 text-muted-foreground">
                Last generation: {genState.provider}/{genState.model} · prompt{" "}
                {genState.prompt_version}
                {genState.request_id
                  ? ` · req ${genState.request_id}`
                  : ""}
              </p>
            </div>
          ) : null}

          {saveMessage ? (
            <p className="flex items-center gap-2 rounded-lg border bg-muted/30 px-3 py-2 text-sm text-muted-foreground">
              <CircleCheck aria-hidden className="size-4 text-foreground" />
              {saveMessage}
            </p>
          ) : null}
        </CardContent>
        <CardFooter className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-1 text-sm text-muted-foreground">
            <span className="tabular-nums">
              {output.trim().length.toLocaleString()} characters
            </span>
            <span>Verify facts and eligibility before submission.</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Separator orientation="vertical" className="hidden h-8 sm:block" />
            <Button
              type="button"
              variant="secondary"
              disabled={pendingSave}
              onClick={() => void handleSave()}
              className="min-h-10 px-4"
            >
              {pendingSave ? (
                <Loader2 data-icon="inline-start" className="animate-spin" />
              ) : (
                <Save data-icon="inline-start" />
              )}
              {pendingSave ? "Saving..." : "Save draft"}
            </Button>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}
