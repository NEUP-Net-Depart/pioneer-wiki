"use client";

import { useEffect, useRef } from "react";
import { MessagesSquare } from "lucide-react";
import { useI18n } from "@/lib/i18n/client";

const speakerNames = {
  guest: { zh: "访客", en: "Guest" },
  puresky: { zh: "青空", en: "puresky" },
} as const;

const exchange = [
  {
    speaker: "guest",
    zh: "每台机器一轮只告诉一个邻居。一条消息要传遍全网，得等很久吧？",
    en: "If each machine tells just one neighbour per round, won’t a message take ages to reach everyone?",
  },
  {
    speaker: "puresky",
    zh: "收到消息的机器也会接着传。如果每次都能找到新邻居，知道消息的机器数每轮就会翻倍。",
    en: "Each new arrival passes it on, too. If everyone finds a fresh neighbour, the number in the know doubles each round.",
  },
  {
    speaker: "guest",
    zh: "明白了。越到后来，越容易遇到已经知道的人，所以最后几台反而要等得久一点。",
    en: "Ah, so near the end you keep meeting machines that already know. That explains the wait for the last few.",
  },
] as const;

export function ForumConversation() {
  const { lang } = useI18n();
  const zh = lang === "zh";
  const frame = useRef<HTMLElement>(null);

  useEffect(() => {
    const panel = frame.current;
    if (!panel || !("IntersectionObserver" in window)) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (preference.matches) return;
    panel.dataset.playback = "waiting";
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        panel.dataset.playback = "playing";
        observer.disconnect();
      },
      { threshold: 0.16 },
    );
    function showConversation() {
      if (!preference.matches || !panel) return;
      observer.disconnect();
      delete panel.dataset.playback;
    }
    observer.observe(panel);
    preference.addEventListener("change", showConversation);
    return () => {
      observer.disconnect();
      preference.removeEventListener("change", showConversation);
      delete panel.dataset.playback;
    };
  }, []);

  return (
    <article ref={frame} className="oc-scene oc-forum" aria-labelledby="oc-sample-topic">
      <header className="oc-forum-head">
        <span>
          <MessagesSquare size={17} aria-hidden="true" />
          {zh ? "讨论示例" : "Sample discussion"}
        </span>
        <span>{zh ? "分布式系统" : "Distributed systems"}</span>
      </header>
      <div className="oc-forum-body">
        <h3 id="oc-sample-topic">{zh ? "一条消息，几轮能传开？" : "How fast does a message spread?"}</h3>
        <ol className="oc-exchange">
          {exchange.map((post, i) => (
            <li
              key={i}
              className={post.speaker === "puresky" ? "oc-reply" : undefined}
              onAnimationEnd={
                i === exchange.length - 1
                  ? () => {
                      if (frame.current) delete frame.current.dataset.playback;
                    }
                  : undefined
              }
            >
              <span className="oc-speaker">{speakerNames[post.speaker][lang]}</span>
              <div className="oc-bubble">
                <p>{post[lang]}</p>
                {i === 1 && (
                  <ol className="oc-spread" aria-label={zh ? "每轮知道消息的机器数" : "Informed machines by round"}>
                    {[1, 2, 4, 8].map((count) => (
                      <li key={count}>
                        <span className="oc-node-group" aria-hidden="true">
                          {Array.from({ length: count }, (_, node) => (
                            <i key={node} />
                          ))}
                        </span>
                        {count}
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </article>
  );
}
