import Link from "next/link";
import type { Metadata } from "next";
import { getLang } from "@/lib/i18n/server";
import { getServices } from "@/lib/services";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "全部文章 · All articles" };
const pageSize = 30;

export default async function ArticleIndex({ searchParams }: PageProps<"/entries">) {
  const lang = await getLang();
  const zh = lang === "zh";
  const rawPage = (await searchParams).page;
  const requested = typeof rawPage === "string" ? Number(rawPage) : 1;
  const page = Number.isSafeInteger(requested) && requested > 0 && requested <= 1000000 ? requested : 1;
  const result = await getServices().search.search({
    text: "",
    filters: { status: ["published"] },
    offset: (page - 1) * pageSize,
    limit: pageSize,
  });
  return (
    <section className="mx-auto w-full max-w-4xl">
      <h1 className="font-display text-h2">{zh ? "全部文章" : "All articles"}</h1>
      <p className="mt-3 text-small text-ink-3">
        {zh ? `共 ${result.total} 篇公开文章` : `${result.total} published articles`}
      </p>
      <ol className="mt-8 divide-y divide-rule">
        {result.hits.map(({ entry }) => (
          <li key={entry.id} className="py-5">
            <Link href={`/entries/${entry.slug}`} className="font-display text-h4 hover:text-indigo">
              {entry.title[lang]}
            </Link>
            <p className="my-2 text-small text-ink-2">{entry.summary[lang]}</p>
            <time className="font-mono text-meta text-ink-3" dateTime={entry.updatedAt}>
              {formatDate(entry.updatedAt, lang)}
            </time>
          </li>
        ))}
      </ol>
      {result.hits.length === 0 && <p>{zh ? "本页暂无文章。" : "There are no articles on this page."}</p>}
      <nav aria-label={zh ? "文章分页" : "Article pages"} className="mt-6 flex gap-6 text-small">
        {page > 1 && (
          <Link href={`/entries?page=${Math.min(page - 1, Math.max(1, Math.ceil(result.total / pageSize)))}`}>
            {zh ? "上一页" : "Previous page"}
          </Link>
        )}
        {page * pageSize < result.total && (
          <Link href={`/entries?page=${page + 1}`}>{zh ? "下一页" : "Next page"}</Link>
        )}
      </nav>
    </section>
  );
}
