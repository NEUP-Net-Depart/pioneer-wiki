import Link from "next/link";
import { LandingFragment } from "@/components/shell/LandingFragment";
import { ArrowUpRight } from "lucide-react";
import { Bookplate } from "@/components/members/Bookplate";
import { OrbitInvitation } from "@/components/orbit/OrbitFooter";
import { ForumConversation } from "@/components/orbit/ForumConversation";
import { OrbitAtlas } from "@/components/orbit/OrbitAtlas";
import "./atlas.css";
import { getLang } from "@/lib/i18n/server";
import { getServices } from "@/lib/services";
import { formatDate } from "@/lib/format";
import { EntranceLinksChart } from "@/components/links/LinksChart";
import "./friendship.css";

export default async function HomePage() {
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
  const friends = [...links].sort((a, b) => b.since.localeCompare(a.since));
  const authors = [...members].sort((a, b) => b.joined.localeCompare(a.joined));
  const member = authors[0];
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
          <OrbitAtlas>
            <div className="oc-list">
              <small>{zh ? "最近修订" : "Recent revisions"}</small>
              {articles.slice(0, 3).map((article) => (
                <Link key={article.id} href={"/entries/" + article.slug}>
                  {article.title[lang]}
                </Link>
              ))}
              <Link href="/entries">
                {zh ? "查看全部文章" : "View all articles"} <ArrowUpRight size={13} />
              </Link>
              <Link href="/museum#contents">
                {zh ? "博物目录" : "Museum directory"} <ArrowUpRight size={13} />
              </Link>
            </div>
          </OrbitAtlas>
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
          <EntranceLinksChart links={links} lang={lang}>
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
          </EntranceLinksChart>
        </section>
        <section className="orbit-case" aria-labelledby="oc-forum">
          <h2 id="oc-forum">
            {zh ? (
              <>
                在交流区提问
                <br />
                一起把问题想清楚
              </>
            ) : (
              <>
                Ask a question
                <br />
                and think it through together
              </>
            )}
          </h2>
          <ForumConversation />
          <aside className="oc-note">
            <p>
              {zh ? "读到有疑问的地方？" : "Something in an article made you pause?"}{" "}
              <span>
                {zh
                  ? "带着那一段来交流区。画个小例子，贴一段代码，或接着别人的思路往下问。"
                  : "Bring that passage to the forum. Sketch an example, share a snippet, or pick up where another reader left off."}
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
            <Link className="oc-card oc-revision" href={entry ? "/entries/" + entry.slug : "/museum#contents"}>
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
      <LandingFragment />
      <OrbitInvitation lang={lang} />
    </>
  );
}
