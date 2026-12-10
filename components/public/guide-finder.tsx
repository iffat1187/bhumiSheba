"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";
import { GuideLinks } from "./guide-links";
import type { Guide } from "@/lib/guides";

function normalizeSearch(value: string) {
  return value.normalize("NFC").toLowerCase().trim();
}

export function GuideFinder({ items }: { items: Guide[] }) {
  const [query, setQuery] = useState("");
  const terms = normalizeSearch(query).split(/\s+/).filter(Boolean);
  const matches = items.filter((guide) => {
    const text = normalizeSearch(
      [guide.title, guide.bn, guide.question, guide.group, guide.ask].join(" "),
    );
    return terms.every((term) => text.includes(term));
  });
  const groups = Array.from(new Set(matches.map((guide) => guide.group)));

  return (
    <>
      <label className="relative mt-8 block max-w-2xl">
        <Search
          className="pointer-events-none absolute top-1/2 left-3 z-10 size-4 -translate-y-1/2 text-primary"
          aria-hidden
        />
        <span className="sr-only">Search guides in English or Bangla</span>
        <Input
          className="h-12 bg-background pl-10"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search guides · খতিয়ান, mutation, tax…"
          type="search"
        />
      </label>
      <p role="status" className="mt-3 text-sm text-muted-foreground">
        {matches.length} {matches.length === 1 ? "guide" : "guides"}
      </p>
      {matches.length === 0 ? (
        <Empty className="mt-6 max-w-2xl border">
          <EmptyHeader>
            <EmptyTitle>No matching guide</EmptyTitle>
            <EmptyDescription>
              Try a shorter word like “tax” or “মৌজা”.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button variant="outline" onClick={() => setQuery("")}>
              Show all guides
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <div className="mt-8 grid gap-10">
          {groups.map((group) => (
            <section key={group}>
              <h2 className="mb-4 text-2xl font-semibold tracking-tight text-primary">
                {group}
              </h2>
              <GuideLinks
                items={matches.filter((guide) => guide.group === group)}
              />
            </section>
          ))}
        </div>
      )}
    </>
  );
}
