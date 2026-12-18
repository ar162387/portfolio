import { AskAi } from "./AskAi";
import Link from "next/link";
import { Plus } from "lucide-react";
import styles from "./Studio.module.css";

import { common, groups } from "@/data/studio-facts";

function Answers({ items }: { items: string[][] }) {
  return (
    <div className={styles.answers}>
      {items.map(([question, answer]) => (
        <details key={question}>
          <summary>{question}<Plus size={24} aria-hidden /></summary>
          <p>{answer}</p>
        </details>
      ))}
    </div>
  );
}

export function Questions({ full = false }: { full?: boolean }) {
  if (!full) return (
    <section className={`sheet ${styles.columns}`}>
      <h2 className="title">Questions</h2>
      <div>
        <Answers items={common} />
        <Link href="/questions" className={styles.link}>More questions</Link>
      </div>
    </section>
  );

  return (
    <div className="sheet">
      <h1 className="title">Good questions.</h1>
      <nav aria-label="Question topics" className={styles.topics}>
        {Object.keys(groups).map((topic, i) => (
          <a key={topic} href={`#topic-${i}`}>{topic}</a>
        ))}
      </nav>
      {Object.entries(groups).map(([topic, items], i) => (
        <section className={`${styles.columns} ${styles.topic}`} key={topic} id={`topic-${i}`}>
          <h2><span aria-hidden>0{i+1}</span>{topic}</h2>
          <Answers items={items} />
        </section>
      ))}
      <AskAi />
    </div>
  );
}
