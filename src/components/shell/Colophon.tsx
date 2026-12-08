import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Lang } from "@/lib/model/types";
import { WIKI_REPOSITORY } from "@/lib/parts";

const directory = [
  {
    zh: "博物",
    en: "Museum",
    links: [
      ["/museum#contents", "元素周期表", "Periodic table"],
      ["/entries", "全部文章", "All articles"],
      ["/search", "站内检索", "Search the wiki"],
    ],
  },
  {
    zh: "社区",
    en: "Community",
    links: [
      ["/forum", "交流区", "Forum"],
      ["/links", "友邻地图", "Friendship map"],
      ["/members", "成员名册", "Members"],
      ["/chronicles", "纪事", "Chronicles"],
    ],
  },
  {
    zh: "参与建设",
    en: "Contribute",
    links: [
      [WIKI_REPOSITORY + "/blob/main/CONTRIBUTING.md", "贡献指南", "Contribution guide"],
      [WIKI_REPOSITORY + "/issues", "反馈问题", "Report an issue"],
    ],
  },
  {
    zh: "构图原画",
    en: "Image studies",
    links: [
      ["/orbit/noon.webp", "日照海岸", "Sunlit coast"],
      ["/orbit/dusk.webp", "晨昏海域", "Dusk coast"],
      ["/orbit/moon.webp", "月面", "Lunar relief"],
    ],
  },
] as const;

export function Colophon({ lang }: { lang: Lang }) {
  const zh = lang === "zh";
  return (
    <footer className="site-directory" data-reading-shell>
      <nav className="oc-footer-directory" aria-label={zh ? "站点目录" : "Site directory"}>
        {directory.map((group) => (
          <div key={group.en}>
            <h3>{group[lang]}</h3>
            <ul>
              {group.links.map(([href, chinese, english]) => (
                <li key={href}>
                  {href.startsWith("https:") || href.endsWith(".webp") ? (
                    <a href={href} target="_blank" rel="noreferrer">
                      {zh ? chinese : english}
                      <ArrowUpRight size={12} aria-hidden="true" />
                    </a>
                  ) : (
                    <Link href={href}>{zh ? chinese : english}</Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
    </footer>
  );
}
