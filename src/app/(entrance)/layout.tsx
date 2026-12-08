import { readFileSync } from "node:fs";
import { join } from "node:path";
import { getT } from "@/lib/i18n/server";
import { getServices } from "@/lib/services";
import { EntranceStage, type StageFrame } from "@/components/home/EntranceStage";
import { PartTransition } from "@/components/motion/PartTransition";

function stageFrames(): Record<string, StageFrame> {
  try {
    const list = JSON.parse(
      readFileSync(join(process.cwd(), "public", "stage", "frames.json"), "utf8"),
    ) as StageFrame[];
    return Object.fromEntries(list.map((f) => [f.name, f]));
  } catch {
    return {};
  }
}

/**
 * The entrance shared by the five parts (/, /links, /members, /forum,
 * /chronicles): one stage that stays mounted while the reader moves between
 * them, and the current part's content below it.
 */
export default async function EntranceLayout({ children }: LayoutProps<"/">) {
  const { lang } = await getT();
  const zh = lang === "zh";
  const { entries, taxonomy, community, chronicles } = getServices();
  const [all, families, links, members, threads, annals] = await Promise.all([
    entries.listEntries({ status: ["published"] }),
    taxonomy.listFamilies(),
    community.listLinks(),
    community.listMembers(),
    community.listThreads(),
    // The count is only a caption: a failing archive must not take the four other parts down with it.
    chronicles.countChronicles().catch(() => null),
  ]);
  const meta = {
    wiki: zh ? `${all.length} 件标本 · ${families.length} 科` : `${all.length} specimens · ${families.length} families`,
    links: zh ? `${links.length} 处疆域` : `${links.length} territories`,
    members: zh ? `${members.length} 位成员` : `${members.length} in the cast`,
    forum: zh ? `${threads.length} 张图纸` : `${threads.length} sheets on the register`,
    chronicles:
      annals === null ? (zh ? "活动纪略" : "The annals") : zh ? `${annals} 则纪略` : `${annals} in the annals`,
  };

  return (
    <div className="flex flex-col">
      <EntranceStage frames={stageFrames()} lang={lang} meta={meta} />
      <PartTransition>{children}</PartTransition>
    </div>
  );
}
