import Link from "next/link";
import { LandingFragment } from "@/components/shell/LandingFragment";
import type { Metadata } from "next";
import { PeriodicAtlas } from "@/components/periodic/PeriodicAtlas";
import { otherLang } from "@/lib/i18n/dictionary";
import { getT } from "@/lib/i18n/server";
import { formatDate } from "@/lib/format";
import { getCatalogue } from "@/lib/taxonomy/catalogue";
import { FamilyIndex, type FamilyRow } from "@/components/home/FamilyIndex";

export const metadata: Metadata = { title: "博物目录 · Museum" };

export default async function MuseumPage({ searchParams }: PageProps<"/museum">) {
  const { element } = await searchParams;
  const symbol = typeof element === "string" ? element : undefined;
  const { lang, t } = await getT();
  const zh = lang === "zh";
  const catalogue = await getCatalogue();
  const recent = [...catalogue.entries].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 3);

  const families: FamilyRow[] = catalogue.families.map((f) => {
    const genera = catalogue.genera(f).map((c) => ({
      slug: c.slug,
      name: c.name,
      scientificName: c.scientificName,
      count: catalogue.filed(c).length,
    }));
    return {
      id: f.id,
      slug: f.slug,
      numeral: catalogue.familyNumeral(f),
      name: f.name,
      scientificName: f.scientificName,
      taxonNameZh: f.taxonNameZh,
      count: genera.reduce((n, g) => n + g.count, 0),
      genera,
    };
  });
  const familyOfEntry = (categoryId: string) => {
    const c = catalogue.category(categoryId);
    return c ? catalogue.familyOf(c) : undefined;
  };

  return (
    <div className="flex flex-col">
      <LandingFragment />
      <h1 className="sr-only">{zh ? "博物目录" : "Museum catalogue"}</h1>

      <PeriodicAtlas key={symbol} lang={lang} initialSymbol={symbol} />
      {families.length > 0 && (
        <details className="atlas-legacy">
          <summary>{zh ? "浏览原博物目录" : "Browse the original museum catalogue"}</summary>
          <FamilyIndex rows={families} lang={lang} />
        </details>
      )}

      {/* ── Latest revisions ─────────────────────────────────────── */}
      <section aria-labelledby="recent" className="mt-(--space-section)">
        <h2 id="recent" className="mb-10 font-display text-h3 text-ink">
          {t("index.recent")}
        </h2>
        <ol className="grid gap-12 sm:grid-cols-3 sm:gap-8">
          {recent.map((e) => {
            const family = familyOfEntry(e.categoryId);
            return (
              <li key={e.id} data-phylum={family?.id}>
                <Link href={`/entries/${e.slug}`} className="group flex flex-col no-underline">
                  <span className="flex items-baseline gap-3 font-mono text-meta text-ink-3">
                    <span className="pw-stamp">{e.id}</span>
                    <time dateTime={e.updatedAt}>{formatDate(e.updatedAt, lang)}</time>
                  </span>
                  <span className="mt-2 font-display text-h3 text-ink">
                    <span className="pw-link">{e.title[lang]}</span>
                  </span>
                  <span lang={zh ? "en" : "zh-CN"} className="text-small text-ink-3">
                    {e.title[otherLang(lang)]}
                    {e.species ? <i className="ml-2 font-display text-phylum-ink">{e.species}</i> : null}
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
