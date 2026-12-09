import type { Localized } from "@/lib/model/types";

/*
 * The five parts of the site, each printed in its own 19th-century manner and
 * entered from the same stage, which shows the same composition in the part's
 * manner: biology, geography, fine art, engineering blueprint, annals.
 */

export type PartId = "wiki" | "links" | "members" | "forum" | "chronicles";
export type StageTheme = "biology" | "geography" | "art" | "blueprint" | "annals";

export interface PartMeta {
  id: PartId;
  href: "/" | "/links" | "/members" | "/forum" | "/chronicles";
  theme: StageTheme;
  numeral: string;
  /** The italic word set after "Pioneer". */
  word: string;
  name: Localized;
  manner: Localized;
  lede: Localized;
}

export const PARTS: PartMeta[] = [
  {
    id: "wiki",
    href: "/",
    theme: "biology",
    numeral: "I",
    word: "Wiki",
    name: { zh: "博物", en: "Wiki" },
    manner: { zh: "元素图谱", en: "Periodic atlas" },
    lede: {
      zh: "沿元素家族浏览博物馆的知识专题。",
      en: "Explore the museum’s knowledge topics through the families of the periodic table.",
    },
  },
  {
    id: "links",
    href: "/links",
    theme: "geography",
    numeral: "II",
    word: "Links",
    name: { zh: "友链", en: "Links" },
    manner: { zh: "地理图志", en: "Geography" },
    lede: {
      zh: "比邻的疆域：与我们共处一片土地的站点。",
      en: "Neighbouring lands: the sites we share our map with.",
    },
  },
  {
    id: "members",
    href: "/members",
    theme: "art",
    numeral: "III",
    word: "Members",
    name: { zh: "成员", en: "Members" },
    manner: { zh: "古典画境", en: "Fine art" },
    lede: {
      zh: "浮雕上的群像：写作、绘图、审校与排版这本书的人。",
      en: "The figures in the frieze: the people who write, draw, check and set this book.",
    },
  },
  {
    id: "forum",
    href: "/forum",
    theme: "blueprint",
    numeral: "IV",
    word: "Forum",
    name: { zh: "交流", en: "Forum" },
    manner: { zh: "工程蓝图", en: "Blueprint" },
    lede: {
      zh: "一台交换消息的机器：提问、分享与讨论。",
      en: "A machine for exchanging messages: questions, findings and discussion.",
    },
  },
  {
    id: "chronicles",
    href: "/chronicles",
    theme: "annals",
    numeral: "V",
    word: "Chronicles",
    name: { zh: "纪行", en: "Chronicles" },
    manner: { zh: "活动纪略", en: "Annals" },
    lede: {
      zh: "本会的编年册：例会、归档与散页资料。",
      en: "The society's annals: its meetings, filings and loose materials.",
    },
  },
];

export function partForPath(pathname: string): PartMeta | undefined {
  return PARTS.find((p) => p.href === pathname);
}
