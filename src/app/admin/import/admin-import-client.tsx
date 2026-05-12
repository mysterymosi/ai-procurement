"use client";

import { useState } from "react";
import { AlertCircle, CheckCircle2, FileJson2, FileSpreadsheet, Loader2 } from "lucide-react";
import {
  importOpportunitiesCsv,
  importOpportunitiesJson,
} from "@/app/actions/import";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";

type ImportMessage = {
  tone: "success" | "error";
  text: string;
} | null;

export function AdminImportClient() {
  const [jsonText, setJsonText] = useState("");
  const [msg, setMsg] = useState<ImportMessage>(null);
  const [pending, setPending] = useState(false);

  async function onJsonSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setMsg(null);
    try {
      const data = JSON.parse(jsonText) as unknown;
      const result = await importOpportunitiesJson(data);
      if ("error" in result && result.error) {
        setMsg({ tone: "error", text: result.error });
      } else if ("inserted" in result) {
        setMsg({ tone: "success", text: `Inserted ${result.inserted} rows.` });
      }
    } catch {
      setMsg({ tone: "error", text: "Invalid JSON." });
    }
    setPending(false);
  }

  async function onCsvSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    setMsg(null);
    const fd = new FormData(e.currentTarget);
    const result = await importOpportunitiesCsv(fd);
    setPending(false);
    if ("error" in result && result.error) {
      setMsg({ tone: "error", text: result.error });
    } else if ("inserted" in result) {
      setMsg({ tone: "success", text: `Inserted ${result.inserted} rows.` });
      e.currentTarget.reset();
    }
  }

  return (
    <Tabs defaultValue="csv" className="min-w-0">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1">
          <h2 className="font-heading text-xl font-semibold tracking-tight">
            Import source
          </h2>
          <p className="text-sm text-muted-foreground">
            Choose the fastest format for the batch you have ready.
          </p>
        </div>
        <TabsList>
          <TabsTrigger value="csv">
            <FileSpreadsheet aria-hidden data-icon="inline-start" />
            CSV upload
          </TabsTrigger>
          <TabsTrigger value="json">
            <FileJson2 aria-hidden data-icon="inline-start" />
            JSON paste
          </TabsTrigger>
        </TabsList>
      </div>

      {msg ? (
        <div
          className="mt-4 flex items-start gap-3 rounded-xl border bg-card p-4 text-sm"
          role="status"
        >
          {msg.tone === "success" ? (
            <CheckCircle2 aria-hidden className="mt-0.5 size-4 text-muted-foreground" />
          ) : (
            <AlertCircle aria-hidden className="mt-0.5 size-4 text-destructive" />
          )}
          <div className="flex flex-col gap-1">
            <p className="font-medium">
              {msg.tone === "success" ? "Import complete" : "Import failed"}
            </p>
            <p className="text-muted-foreground">{msg.text}</p>
          </div>
        </div>
      ) : null}

      <TabsContent value="csv" className="mt-6">
        <Card>
          <CardHeader>
            <CardTitle>CSV upload</CardTitle>
            <CardDescription>
              Best for spreadsheet exports and bulk sourced opportunity lists.
            </CardDescription>
            <CardAction>
              <Badge variant="secondary">Up to 500 rows</Badge>
            </CardAction>
          </CardHeader>
          <CardContent>
            <form className="flex flex-col gap-5" onSubmit={onCsvSubmit}>
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="file">Opportunity CSV</FieldLabel>
                  <Input
                    id="file"
                    name="file"
                    type="file"
                    accept=".csv,text/csv"
                    required
                  />
                  <FieldDescription>
                    Required columns: title. Optional columns include source
                    URL, country, region, type, published date, and deadline.
                  </FieldDescription>
                </Field>
              </FieldGroup>
              <Button type="submit" disabled={pending} className="w-fit">
                {pending ? (
                  <Loader2
                    aria-hidden
                    data-icon="inline-start"
                    className="animate-spin"
                  />
                ) : (
                  <FileSpreadsheet aria-hidden data-icon="inline-start" />
                )}
                {pending ? "Importing..." : "Import CSV"}
              </Button>
            </form>
          </CardContent>
          <CardFooter className="text-sm text-muted-foreground">
            CSV headers are matched case-insensitively before validation.
          </CardFooter>
        </Card>
      </TabsContent>

      <TabsContent value="json" className="mt-6">
        <Card>
          <CardHeader>
            <CardTitle>JSON array</CardTitle>
            <CardDescription>
              Best for API exports, generated data, or hand-curated batches.
            </CardDescription>
            <CardAction>
              <Badge variant="secondary">Array only</Badge>
            </CardAction>
          </CardHeader>
          <CardContent>
            <form className="flex flex-col gap-5" onSubmit={onJsonSubmit}>
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="json_payload">Opportunity JSON</FieldLabel>
                  <Textarea
                    id="json_payload"
                    value={jsonText}
                    onChange={(e) => setJsonText(e.target.value)}
                    rows={15}
                    className="font-mono text-xs"
                    placeholder={`[\n  {\n    "title": "Framework IT services",\n    "description": "...",\n    "country": "UK",\n    "type": "procurement",\n    "deadline_at": "2026-12-01T12:00:00.000Z"\n  }\n]`}
                  />
                  <FieldDescription>
                    Paste an array of objects. Each object needs at least a
                    title; ISO date strings are preferred.
                  </FieldDescription>
                  {msg?.tone === "error" ? (
                    <FieldError>{msg.text}</FieldError>
                  ) : null}
                </Field>
              </FieldGroup>
              <Button type="submit" disabled={pending} className="w-fit">
                {pending ? (
                  <Loader2
                    aria-hidden
                    data-icon="inline-start"
                    className="animate-spin"
                  />
                ) : (
                  <FileJson2 aria-hidden data-icon="inline-start" />
                )}
                {pending ? "Importing..." : "Import JSON"}
              </Button>
            </form>
          </CardContent>
          <CardFooter className="text-sm text-muted-foreground">
            JSON rows are validated with the same schema used for CSV imports.
          </CardFooter>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
