import type { Localized } from "@/lib/model/types";

export const WIKI_REPOSITORY = "https://github.com/NEUP-Net-Depart/pioneer-wiki";

export type PartId = "wiki" | "links" | "members" | "forum" | "chronicles";

export const PARTS = [
  { id: "wiki", href: "/museum", name: { zh: "博物", en: "Wiki" } },
  { id: "links", href: "/links", name: { zh: "友链", en: "Links" } },
  { id: "members", href: "/members", name: { zh: "成员", en: "Members" } },
  { id: "forum", href: "/forum", name: { zh: "交流", en: "Forum" } },
  { id: "chronicles", href: "/chronicles", name: { zh: "纪行", en: "Chronicles" } },
] as const satisfies ReadonlyArray<{ id: PartId; href: string; name: Localized }>;
