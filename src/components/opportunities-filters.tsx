"use client";

import * as React from "react";
import Link from "next/link";
import { CalendarIcon, Search, X } from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

const TYPE_ANY = "any";

export type OpportunityFilterValues = {
  q?: string;
  country?: string;
  type?: string;
  deadline_from?: string;
  deadline_to?: string;
};

function formatDate(date?: Date) {
  if (!date) return undefined;
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function parseDate(value?: string) {
  if (!value) return undefined;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? undefined : d;
}

function startOfDayIso(date: Date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d.toISOString();
}

function endOfDayIso(date: Date) {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d.toISOString();
}

export function OpportunitiesFilters({
  defaults,
  hasActiveFilters,
}: {
  defaults: OpportunityFilterValues;
  hasActiveFilters: boolean;
}) {
  const [from, setFrom] = React.useState<Date | undefined>(
    parseDate(defaults.deadline_from),
  );
  const [to, setTo] = React.useState<Date | undefined>(
    parseDate(defaults.deadline_to),
  );
  const [fromOpen, setFromOpen] = React.useState(false);
  const [toOpen, setToOpen] = React.useState(false);

  const initialType =
    defaults.type === "procurement" || defaults.type === "grant"
      ? defaults.type
      : TYPE_ANY;

  return (
    <form
      method="get"
      action="/opportunities"
      className="grid items-end gap-3 md:grid-cols-2 lg:grid-cols-6"
    >
      <Field className="lg:col-span-2">
        <FieldLabel htmlFor="filter-q">Keyword</FieldLabel>
        <Input
          id="filter-q"
          name="q"
          placeholder="Search title or description"
          defaultValue={defaults.q ?? ""}
        />
      </Field>

      <Field>
        <FieldLabel htmlFor="filter-country">Country</FieldLabel>
        <Input
          id="filter-country"
          name="country"
          placeholder="UK · EU · US"
          defaultValue={defaults.country ?? ""}
        />
      </Field>

      <Field>
        <FieldLabel htmlFor="filter-type">Type</FieldLabel>
        <Select name="type" defaultValue={initialType}>
          <SelectTrigger id="filter-type" className="w-full">
            <SelectValue placeholder="Any" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value={TYPE_ANY}>Any</SelectItem>
              <SelectItem value="procurement">Procurement</SelectItem>
              <SelectItem value="grant">Grant</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </Field>

      <Field>
        <FieldLabel>Deadline from</FieldLabel>
        <Popover open={fromOpen} onOpenChange={setFromOpen}>
          <PopoverTrigger
            render={
              <Button
                type="button"
                variant="outline"
                className="w-full justify-between font-normal"
              >
                <span className={cn("truncate", !from && "text-muted-foreground")}>
                  {from ? formatDate(from) : "Any"}
                </span>
                <CalendarIcon data-icon="inline-end" />
              </Button>
            }
          />
          <PopoverContent align="start" className="w-auto p-0">
            <Calendar
              mode="single"
              selected={from}
              onSelect={(d) => {
                setFrom(d ?? undefined);
                if (d) setFromOpen(false);
              }}
              autoFocus
            />
            {from ? (
              <div className="flex justify-end border-t p-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setFrom(undefined)}
                >
                  Clear
                </Button>
              </div>
            ) : null}
          </PopoverContent>
        </Popover>
        <input
          type="hidden"
          name="deadline_from"
          value={from ? startOfDayIso(from) : ""}
        />
      </Field>

      <Field>
        <FieldLabel>Deadline to</FieldLabel>
        <Popover open={toOpen} onOpenChange={setToOpen}>
          <PopoverTrigger
            render={
              <Button
                type="button"
                variant="outline"
                className="w-full justify-between font-normal"
              >
                <span className={cn("truncate", !to && "text-muted-foreground")}>
                  {to ? formatDate(to) : "Any"}
                </span>
                <CalendarIcon data-icon="inline-end" />
              </Button>
            }
          />
          <PopoverContent align="start" className="w-auto p-0">
            <Calendar
              mode="single"
              selected={to}
              onSelect={(d) => {
                setTo(d ?? undefined);
                if (d) setToOpen(false);
              }}
              disabled={from ? { before: from } : undefined}
              autoFocus
            />
            {to ? (
              <div className="flex justify-end border-t p-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setTo(undefined)}
                >
                  Clear
                </Button>
              </div>
            ) : null}
          </PopoverContent>
        </Popover>
        <input
          type="hidden"
          name="deadline_to"
          value={to ? endOfDayIso(to) : ""}
        />
      </Field>

      <div className="flex flex-wrap items-center gap-2 md:col-span-2 lg:col-span-6 lg:justify-end">
        <Button type="submit" className="min-h-9 px-4">
          <Search data-icon="inline-start" />
          Apply
        </Button>
        {hasActiveFilters ? (
          <Link
            href="/opportunities"
            className={cn(
              buttonVariants({ variant: "ghost" }),
              "min-h-9 px-3",
            )}
          >
            <X data-icon="inline-start" />
            Clear filters
          </Link>
        ) : null}
      </div>
    </form>
  );
}
