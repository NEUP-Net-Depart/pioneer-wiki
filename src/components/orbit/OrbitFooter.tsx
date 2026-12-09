import Link from "next/link";
import { GitFork, Link2 } from "lucide-react";
import type { Lang } from "@/lib/model/types";
import { WIKI_REPOSITORY } from "@/lib/parts";

export function OrbitInvitation({ lang }: { lang: Lang }) {
  const zh = lang === "zh";
  return (
    <section id="oc-invitation" className="oc-invitation" aria-labelledby="oc-invitation-title">
      <h2 id="oc-invitation-title">{zh ? "和我们一起写下新的一页。" : "Write the next page with us."}</h2>
      <div className="oc-invite-actions">
        <a href={WIKI_REPOSITORY} target="_blank" rel="noreferrer" className="oc-invite-primary">
          <GitFork size={17} aria-hidden="true" /> {zh ? "GitHub 仓库" : "GitHub repository"}
        </a>
        <Link
          href="/forum/new"
          title={
            zh ? "在交流区留下站名、网址和一句介绍" : "Post your site’s name, URL and a short introduction in the forum"
          }
        >
          <Link2 size={17} aria-hidden="true" /> {zh ? "申请友链" : "Exchange links"}
        </Link>
      </div>
    </section>
  );
}
