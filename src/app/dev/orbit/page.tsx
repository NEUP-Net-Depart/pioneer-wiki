import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Bookplate } from "@/components/members/Bookplate";
import { families } from "@/lib/periodic/catalogue";
import { getLang } from "@/lib/i18n/server";
import { getServices } from "@/lib/services";
import { formatDate } from "@/lib/format";
import { chart } from "@/lib/links/chart";
import { realmSvg } from "@/lib/links/realm-svg";

export const metadata: Metadata = { title: "轨道首页 · Orbital cover", robots: { index: false, follow: false } };

export default async function OrbitDemoPage() {
  const lang = await getLang();
  const zh = lang === "zh";
  const { entries, community, chronicles } = getServices();
  const [articles, threads, links, members, [chronicle]] = await Promise.all([
    entries.listEntries({ status: ["published"], sort: "updated", limit: 4 }),
    community.listThreads({ view: "public", limit: 4 }),
    community.listLinks(),
    community.listMembers(),
    chronicles.listChronicles({ limit: 1 }),
  ]);
  const entry = articles[0];
  const sentence = (text: string) =>
    [...new Intl.Segmenter(zh ? "zh" : "en", { granularity: "sentence" }).segment(text)][0]?.segment.trim() ?? text;
  const introduction = entry ? sentence(entry.summary[lang]) : "";
  const continuation =
    entry && introduction.startsWith(entry.title[lang])
      ? introduction.slice(entry.title[lang].length)
      : (zh ? "。" : " — ") + introduction;
  const thread = threads[0] ? await community.getThread(threads[0].id) : null;
  const visiblePosts = thread?.posts.filter((post) => !post.hiddenAt) ?? [];
  const posts = visiblePosts.length > 1 ? [visiblePosts[0], visiblePosts[visiblePosts.length - 1]] : visiblePosts;
  const friends = [...links].sort((a, b) => b.since.localeCompare(a.since));
  const authors = [...members].sort((a, b) => b.joined.localeCompare(a.joined));
  const friend = friends[0],
    member = authors[0];
  const map = chart(links, "wide", lang);
  const group = families.find((f) => f.elements.some((item) => item.symbol === "Ru"))!;
  const element = group.elements.find((item) => item.symbol === "Ru")!;
  const forumURL = thread ? "/forum/" + thread.thread.id : "/forum";
  return (
    <>
      <div className="orbit-journal" id="orbit-journal">
        <section className="orbit-case" aria-labelledby="oc-museum">
          <h2 id="oc-museum">
            {zh ? (
              <>
                按元素家族
                <br />
                浏览 118 个知识专题
              </>
            ) : (
              <>
                Explore 118 topics
                <br />
                through the periodic table
              </>
            )}
          </h2>
          <Link
            className="oc-scene oc-atlas"
            href="/#contents"
            aria-label={zh ? "打开博物知识元素表" : "Open the museum periodic atlas"}
          >
            <div aria-hidden="true" className="oc-atlas-back">
              <div className="oc-ui-head">
                <span>{zh ? "博物" : "Museum"}</span>
                <span>{zh ? "知识元素表" : "Periodic Atlas"}</span>
              </div>
              <div className="oc-mesh">
                {families.flatMap((f) =>
                  f.elements.map((el) => (
                    <span
                      key={el.number}
                      data-selected={el.symbol === element.symbol || undefined}
                      style={{ gridColumn: el.column, gridRow: el.row }}
                    >
                      <small>{el.number}</small>
                      {el.symbol}
                    </span>
                  )),
                )}
              </div>
            </div>
            <div aria-hidden="true" className="oc-atlas-front">
              <div className="oc-ui-head">
                <span>{group.field[lang]}</span>
                <ArrowUpRight size={16} />
              </div>
              <div className="oc-element">
                <small>{element.number}</small>
                <b>{element.symbol}</b>
                <span>{element.name[lang]}</span>
              </div>
              <strong>{element.topic[lang]}</strong>
              <p>{element.section[lang]}</p>
            </div>
          </Link>
          <aside className="oc-note">
            <p>
              {entry ? (
                <>
                  <Link href={"/entries/" + entry.slug}>{entry.title[lang]}</Link>
                  <span>{continuation}</span>
                </>
              ) : (
                <Link href="/#contents">{zh ? "沿元素家族查看所有专题。" : "Browse topics by element family."}</Link>
              )}
            </p>
            <div className="oc-list">
              <small>{zh ? "最近修订" : "Recent revisions"}</small>
              {articles.slice(0, 3).map((article) => (
                <Link key={article.id} href={"/entries/" + article.slug}>
                  {article.title[lang]}
                </Link>
              ))}
              <Link href="/#contents">
                {zh ? "博物目录" : "Museum directory"} <ArrowUpRight size={13} />
              </Link>
            </div>
          </aside>
        </section>
        <section className="orbit-case oc-reverse" aria-labelledby="oc-neighbours">
          <h2 id="oc-neighbours">
            {zh ? (
              <>
                沿着友邻地图
                <br />
                发现新的站点
              </>
            ) : (
              <>
                Discover neighbouring sites
                <br />
                on the friendship map
              </>
            )}
          </h2>
          <Link
            className="oc-scene oc-map"
            href="/links"
            aria-label={zh ? "打开友邻疆域图" : "Open the friendship map"}
          >
            <div className="oc-map-frame" aria-hidden="true">
              <div className="oc-ui-head">
                <strong>{zh ? "友邻疆域" : "Friendly lands"}</strong>
                <span>
                  {links.length} {zh ? "处疆域" : "territories"}
                </span>
              </div>
              <svg viewBox={"0 0 " + map.size.join(" ")} preserveAspectRatio="xMidYMid slice">
                <use href={"/links/realm.svg?v=" + realmSvg().version + "#pw-realm-base"} transform={map.transform} />
                {map.places
                  .filter((p) => p.link && p.label)
                  .map((p) => (
                    <g key={p.seat}>
                      <circle cx={p.pole[0]} cy={p.pole[1]} r="3.5" />
                      <text x={p.label!.at[0]} y={p.label!.at[1]} textAnchor="middle">
                        {p.link!.name[lang]}
                      </text>
                    </g>
                  ))}
                <circle cx={map.capital.at[0]} cy={map.capital.at[1]} r="5" />
              </svg>
            </div>
          </Link>
          <aside className="oc-note">
            <p>
              <Link href="/links">{friend?.name[lang] ?? (zh ? "友链目录" : "Links directory")}</Link>
              {friend && <span>{(zh ? "。" : " — ") + sentence(friend.description[lang])}</span>}
            </p>
            <div className="oc-list">
              <small>{zh ? "新近结识" : "Recent neighbours"}</small>
              {friends.slice(0, 3).map((f) => (
                <a key={f.id} href={f.url} rel="noreferrer" target="_blank">
                  {f.name[lang]} <ArrowUpRight size={13} />
                </a>
              ))}
              <Link href="/links">
                {zh ? "查看全部友链" : "All neighbours"} <ArrowUpRight size={13} />
              </Link>
            </div>
          </aside>
        </section>
        <section className="orbit-case" aria-labelledby="oc-forum">
          <h2 id="oc-forum">{thread?.thread.title || (zh ? "交流区里的新讨论" : "New discussions in the forum")}</h2>
          <Link
            className="oc-scene oc-forum"
            href={forumURL}
            aria-label={zh ? "进入交流区讨论" : "Open the discussion"}
          >
            <div className="oc-forum-frame" aria-hidden="true">
              <div className="oc-ui-head">
                <strong>{zh ? "交流区" : "Forum"}</strong>
                <span>{zh ? "讨论" : "Discussions"}</span>
              </div>
              <div className="oc-conversation">
                <div className="oc-thread-index">
                  {threads.map((t) => (
                    <span key={t.id}>{t.title}</span>
                  ))}
                </div>
                <div className="oc-transcript">
                  {posts.map((post) => (
                    <figure key={post.id}>
                      <figcaption>{post.authorName}</figcaption>
                      <blockquote>{post.body}</blockquote>
                    </figure>
                  ))}
                </div>
              </div>
            </div>
          </Link>
          <aside className="oc-note">
            <p>
              <Link href={forumURL}>{thread?.thread.authorName || (zh ? "交流区" : "Forum")}</Link>
              <span>
                {thread
                  ? zh
                    ? "发起了这场讨论。"
                    : " started this discussion."
                  : zh
                    ? "等待新的公开讨论。"
                    : " is awaiting a public discussion."}
              </span>
            </p>
            <div className="oc-list">
              <small>{zh ? "近期讨论" : "Recent discussions"}</small>
              {threads.slice(0, 3).map((t) => (
                <Link key={t.id} href={"/forum/" + t.id}>
                  {t.title}
                </Link>
              ))}
              <Link href="/forum">
                {zh ? "浏览交流区" : "Visit the forum"} <ArrowUpRight size={13} />
              </Link>
            </div>
          </aside>
        </section>
        <section className="orbit-recent" aria-labelledby="oc-recent">
          <h2 id="oc-recent">{zh ? "近期更新" : "Recently updated"}</h2>
          <div className="oc-cards">
            <Link className="oc-card oc-leaf" href={chronicle ? "/chronicles/" + chronicle.id : "/chronicles"}>
              <div className="oc-leaf-paper" aria-hidden="true">
                <span>{zh ? "纪行" : "Chronicles"}</span>
                <b>{chronicle?.date.slice(5).replace("-", " / ")}</b>
              </div>
              <div className="oc-fold" aria-hidden="true" />
              <div className="oc-card-copy">
                <small>{zh ? "纪行" : "Chronicles"}</small>
                <h3>{chronicle?.title[lang] || (zh ? "纪行册" : "Annals")}</h3>
                <p>{chronicle?.summary[lang]}</p>
              </div>
            </Link>
            <Link className="oc-card oc-member" href={member ? "/members/" + member.handle : "/members"}>
              <div className="oc-card-copy">
                <small>{zh ? "成员" : "Members"}</small>
                <h3>{member?.name[lang] || (zh ? "成员名册" : "Member directory")}</h3>
                <p>{member?.role[lang]}</p>
              </div>
              <div className="oc-bookplates" aria-hidden="true">
                {authors
                  .slice(0, 2)
                  .reverse()
                  .map((m) => (
                    <Bookplate key={m.id} plate={m.plate} name={m.name} lang={lang} mini />
                  ))}
              </div>
            </Link>
            <Link className="oc-card oc-revision" href={entry ? "/entries/" + entry.slug : "/#contents"}>
              <div className="oc-paperstack" aria-hidden="true">
                {articles
                  .slice(0, 3)
                  .reverse()
                  .map((a) => (
                    <span key={a.id}>
                      {a.id}
                      <b>{a.title[lang]}</b>
                    </span>
                  ))}
              </div>
              <div className="oc-card-copy">
                <small>{zh ? "博物修订" : "Museum revision"}</small>
                <h3>{entry?.title[lang] || (zh ? "知识元素表" : "Periodic atlas")}</h3>
                {entry && <time dateTime={entry.updatedAt}>{formatDate(entry.updatedAt, lang)}</time>}
              </div>
            </Link>
          </div>
        </section>
      </div>
      <footer className="orbit-colophon">
        <span>{zh ? "构图原画" : "Image studies"}</span>
        <div>
          {[
            ["noon", zh ? "日照海岸" : "Sunlit coast"],
            ["dusk", zh ? "晨昏海域" : "Dusk coast"],
            ["moon", zh ? "月面" : "Lunar relief"],
          ].map(([file, label]) => (
            <a href={"/orbit/" + file + ".webp"} key={file} target="_blank" rel="noreferrer">
              {label}
              <ArrowUpRight size={12} />
            </a>
          ))}
        </div>
      </footer>
    </>
  );
}
