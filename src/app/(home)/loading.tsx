import { destinations } from "@/lib/orbit/projection";

/** Keep the cover and its native links usable while the journal is being streamed. */
export default function LoadingJournal() {
  return (
    <noscript>
      <nav id="orbit-journal" className="orbit-static-directory" aria-label="栏目目录 · Directory">
        {destinations.map((part) => (
          <a key={part.id} href={part.href}>
            {part.name.zh} · {part.name.en}
          </a>
        ))}
      </nav>
    </noscript>
  );
}
