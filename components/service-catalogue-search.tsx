"use client";

import { useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, Search, X } from "lucide-react";
import { RevealList } from "@/components/reveal-list";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldLabel } from "@/components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { copyFor, languageTag, localizedPath, type Locale } from "@/lib/locale";

type CatalogueService = { id: string; slug: string; name: string; searchTerms: string };

type CatalogueGroup = {
  title: string;
  description: string;
  icon: ReactNode;
  services: CatalogueService[];
};

const quickSearches = {
  bn: ["", "নামজারি", "খতিয়ান", "কর"],
  en: ["", "Mutation", "Khatian", "Tax"],
};

function splitWords(value: string) {
  return value.normalize("NFC").replace(/[\u200c\u200d]/g, "").toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu) ?? [];
}

function matchesSearch(service: CatalogueService, terms: string[]) {
  if (terms.length === 0) return true;
  const words = splitWords(service.name + " " + service.searchTerms);
  return terms.every((term) => words.some((word) => term.length <= 2 ? word === term : word.startsWith(term)));
}

export function ServiceCatalogueSearch({ groups, locale = "bn" }: { groups: CatalogueGroup[]; locale?: Locale }) {
  const t = copyFor(locale);
  const format = new Intl.NumberFormat(languageTag[locale]);
  const [{ query, hasSearched }, setSearch] = useState({ query: "", hasSearched: false });
  const input = useRef<HTMLInputElement>(null);
  const terms = splitWords(query);
  const activeSearch = terms.join(" ");
  const results = groups.map((group) => ({
    ...group,
    matches: group.services.filter((service) => matchesSearch(service, terms)),
  })).filter((group) => group.matches.length > 0);
  const count = results.reduce((total, group) => total + group.matches.length, 0);
  const allServices = groups.flatMap((group) => group.services);
  const quickFilters = quickSearches[locale].map((query) => {
    const filterTerms = splitWords(query);
    const matchCount = allServices.filter((service) => matchesSearch(service, filterTerms)).length;
    return { query, label: query || t("সব সেবা", "All services"), normalized: filterTerms.join(" "), count: format.format(matchCount) };
  });

  function updateSearch(query: string) {
    setSearch({ query, hasSearched: true });
  }

  function clearSearch() {
    updateSearch("");
    input.current?.focus();
  }

  return (
    <>
      <div className="service-search">
        <div role="search" aria-label={t("ভূমিসেবা খোঁজা", "Land service search")}>
          <Field>
            <FieldLabel htmlFor="service-search">{t("ভূমিসেবা খুঁজুন", "Search land services")}</FieldLabel>
            <InputGroup>
              <InputGroupInput
                id="service-search"
                ref={input}
                type="search"
                placeholder={t("যেমন নামজারি, খতিয়ান বা কর", "For example, mutation, khatian, or tax")}
                autoComplete="off"
                aria-controls="service-search-results"
                value={query}
                onChange={(event) => updateSearch(event.target.value)}
              />
              <InputGroupAddon align="inline-start"><Search aria-hidden="true" /></InputGroupAddon>
              {query && (
                <InputGroupAddon align="inline-end">
                  <InputGroupButton size="icon-sm" type="button" aria-label={t("সার্চ মুছুন", "Clear search")} onClick={clearSearch}>
                    <X aria-hidden="true" />
                  </InputGroupButton>
                </InputGroupAddon>
              )}
            </InputGroup>
          </Field>
          <div className="service-quick-search" role="group" aria-label={t("দ্রুত সার্চ", "Quick filters")}>
            {quickFilters.map(({ query, label, normalized, count }, index) => {
              const countId = "service-quick-count-" + index;
              return (
                <Button
                  key={query}
                  size="sm"
                  variant="outline"
                  type="button"
                  aria-label={label}
                  aria-describedby={countId}
                  aria-controls="service-search-results"
                  aria-pressed={activeSearch === normalized}
                  onClick={() => updateSearch(query)}
                >
                  {label}
                  <span className="service-quick-count">
                    <span aria-hidden="true">(</span><span id={countId}>{count}<span className="sr-only">{t("টি সেবা", " services")}</span></span><span aria-hidden="true">)</span>
                  </span>
                </Button>
              );
            })}
          </div>
        </div>
        <p className="service-search-status" role="status">
          {terms.length > 0 ? (locale === "bn" ? (
            <><bdi>“{query.trim()}”</bdi> দিয়ে {count ? format.format(count) + "টি সেবা পাওয়া গেছে।" : "কোনো সেবা পাওয়া যায়নি।"}</>
          ) : (
            <>{count ? format.format(count) + (count === 1 ? " service" : " services") : "No services"} found for <bdi>“{query.trim()}”</bdi>.</>
          )) : hasSearched && t(`${format.format(count)}টি সেবা দেখানো হচ্ছে।`, `Showing all ${format.format(count)} services.`)}
        </p>
      </div>
      <div id="service-search-results">
        {results.length === 0 ? (
          <div className="service-search-empty">
            <p>{t("অন্য বানান বা ছোট শব্দ দিয়ে দেখুন, যেমন ‘পর্চা’ বা ‘খাজনা’।", "Try another spelling or a shorter term such as ‘porcha’ or ‘tax’.")}</p>
            <Button type="button" aria-controls="service-search-results" onClick={clearSearch}>{t("সব সেবা দেখুন", "Show all services")}</Button>
          </div>
        ) : (
          <RevealList className="service-grid" enabled={!hasSearched}>
            {results.map(({ title, description, icon, services, matches }) => (
              <li key={title} className={terms.length === 0 && services[0].id === "A18" ? "service-general" : undefined}>
                <Card className="service-card">
                  <CardHeader>
                    <span className="feature-icon">{icon}</span>
                    <CardTitle><h3>{title}</h3></CardTitle>
                    <CardDescription>{description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="service-links" role="list">
                      {matches.map(({ id, slug, name }) => (
                        <li key={id}>
                          <Link href={localizedPath(locale, "/services/" + slug)} prefetch={false} data-service-profile={id}>
                            <span>{name}</span><ArrowRight aria-hidden="true" />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </li>
            ))}
          </RevealList>
        )}
      </div>
    </>
  );
}
