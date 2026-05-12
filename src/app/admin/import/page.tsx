import { AdminImportClient } from "@/app/admin/import/admin-import-client";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { DatabaseZap, FileCheck2, LockKeyhole, ShieldCheck } from "lucide-react";

export default function AdminImportPage() {
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-10 lg:px-8">
      <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-end">
        <header className="flex max-w-3xl flex-col gap-4">
          <Badge variant="outline" className="w-fit gap-2">
            <DatabaseZap aria-hidden />
            Admin import
          </Badge>
          <div className="flex flex-col gap-3">
            <h1 className="font-heading text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
              Load opportunity data with validation before it goes live.
            </h1>
            <p className="max-w-2xl text-base leading-7 text-muted-foreground text-pretty">
              Upload CSV files or paste JSON arrays to add procurement and grant
              opportunities. Every row is normalized and checked before insert.
            </p>
          </div>
        </header>

        <Card>
          <CardHeader>
            <CardTitle>Access guard</CardTitle>
            <CardDescription>
              Imports are limited to configured administrators.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex gap-3">
              <LockKeyhole
                aria-hidden
                className="mt-0.5 size-4 text-muted-foreground"
              />
              <div className="flex flex-col gap-1">
                <p className="font-medium">Email allowlist</p>
                <p className="text-sm leading-6 text-muted-foreground">
                  Your account must be present in{" "}
                  <code className="rounded bg-muted px-1.5 py-0.5 text-foreground">
                    ADMIN_EMAILS
                  </code>
                  .
                </p>
              </div>
            </div>
            <Separator />
            <div className="flex gap-3">
              <ShieldCheck
                aria-hidden
                className="mt-0.5 size-4 text-muted-foreground"
              />
              <div className="flex flex-col gap-1">
                <p className="font-medium">Server-side insert</p>
                <p className="text-sm leading-6 text-muted-foreground">
                  Service-role access stays behind the server action.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <AdminImportClient />

        <aside className="flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Accepted fields</CardTitle>
              <CardDescription>
                Headers are case-insensitive. Extra columns are ignored.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              {[
                "title",
                "description",
                "source",
                "source_url",
                "country",
                "region",
                "type",
                "published_at",
                "deadline_at",
              ].map((field) => (
                <Badge key={field} variant="secondary">
                  {field}
                </Badge>
              ))}
            </CardContent>
          </Card>

          <Card className="bg-muted/40">
            <CardHeader>
              <CardTitle>Import rules</CardTitle>
              <CardDescription>
                Keep each batch under 500 rows. At minimum, every record needs a
                title. Type defaults to procurement unless the value is grant.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex gap-3">
              <FileCheck2
                aria-hidden
                className="mt-0.5 size-4 text-muted-foreground"
              />
              <p className="text-sm leading-6 text-muted-foreground">
                Dates are converted to ISO strings when valid; invalid or empty
                dates are stored as empty values.
              </p>
            </CardContent>
          </Card>
        </aside>
      </section>
    </div>
  );
}
