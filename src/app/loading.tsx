import { StaticOrbitFallback } from "@/components/orbit/StaticOrbitFallback";
import { getT } from "@/lib/i18n/server";
import { ArchiveState } from "@/components/states/ArchiveState";
import { Vignette } from "@/components/book/Vignette";

export default async function Loading() {
  const { t, lang } = await getT();
  return (
    <>
      <div data-archive-loading className="mt-(--space-section) max-w-xl">
        <ArchiveState kind="loading" title={t("state.loading")} art={<Vignette name="radiolarian" />} />
      </div>
      <StaticOrbitFallback lang={lang} />
    </>
  );
}
