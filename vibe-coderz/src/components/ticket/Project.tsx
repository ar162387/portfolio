"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Globe } from "lucide-react";
import { isPhoneStill, type Project } from "@/data/portfolio";
import { stories } from "@/data/portfolioStories";
import { Figures } from "./Count";
import { Diagram } from "./Diagram";
import { Film, filmTitle, Viewer } from "./Film";
import { StoreBadge, TechRow } from "./Tech";
import s from "./Project.module.css";

export function ProjectDetail({
  project: p,
  panel = false,
  children,
}: {
  project: Project;
  panel?: boolean;
  children?: React.ReactNode;
}) {
  const [image, show] = useState<number | null>(null);
  const { problem, built, stack, numbers, captions } = stories[p.id];
  const Heading = panel ? "h2" : "h1";
  const Subheading = panel ? "h3" : "h2";
  return (
    <article className={`sheet ${s.detail}`}>
      <header>
        <div>
          <Link href="/work">All work</Link> / {p.service}
          <Heading className="title">{p.name}</Heading>
          <p>{p.line}</p>
        </div>
        <div className={s.actions}>
          <a
            className="press"
            href={`/?need=${encodeURIComponent("Something like " + p.name)}#contact`}
          >
            I need something like this
          </a>
          {p.link && (
            <a className={s.site} href={p.link} target="_blank" rel="noopener" aria-label={`Visit the ${p.name} website`}>
              <Globe aria-hidden /> Visit website
            </a>
          )}
          {p.appStore && <StoreBadge store="apple" href={p.appStore} name={p.name} />}
          {p.playStore && <StoreBadge store="google" href={p.playStore} name={p.name} />}
        </div>
      </header>
      {p.note && <p className={s.note}>{p.note}</p>}
      {p.films.length > 0 && (
        <div className={s.reel}>
          {p.films.map((f) => (
            <figure
              key={f.id}
              className={f.width < f.height ? s.phone : s.wide}
            >
              <Film id={f.id} syncKitchen={f.id === "tgif-kitchen"} />
              <figcaption>{filmTitle(f.id)}</figcaption>
            </figure>
          ))}
        </div>
      )}
      {p.id === "receptionist" &&
        (panel ? (
          <a href={p.address} className="press">
            Talk to the receptionist
          </a>
        ) : (
          children
        ))}
      <div className={s.story}>
        {problem && (
          <section>
            <Subheading>The problem</Subheading>
            <p>{problem}</p>
          </section>
        )}
        <section>
          <Subheading>What we built</Subheading>
          <p>{built}</p>
        </section>
      </div>
      {numbers && <Figures items={numbers} />}
      {p.diagram && <Diagram kind={p.diagram} />}
      {p.stills.length > 0 && (
        <div className={s.stills}>
          {[false, true].map((phone) => {
            const group = p.stills.filter((src) => isPhoneStill(src) === phone);
            return (
              group.length > 0 && (
                <div key={String(phone)} className={phone ? s.phones : s.screens} data-count={group.length}>
                  {group.map((src) => {
                    const i = p.stills.indexOf(src);
                    return (
                      <button key={src} type="button" onClick={() => show(i)} aria-haspopup="dialog">
                        <span>
                          <Image src={"/work/" + src} unoptimized fill alt="" loading="lazy" />
                        </span>
                        {captions[i]}
                      </button>
                    );
                  })}
                </div>
              )
            );
          })}
        </div>
      )}
      {image !== null && (
        <Viewer
          title={captions[image]}
          close={() => show(null)}
          step={p.stills.length > 1 ? (by) => show((now) => ((now ?? 0) + by + p.stills.length) % p.stills.length) : undefined}
        >
          <Image
            key={image}
            unoptimized
            src={"/work/" + p.stills[image]}
            alt={captions[image]}
            width={1920}
            height={1080}
            style={{ height: "auto" }}
          />
        </Viewer>
      )}
      <footer>
        <TechRow items={stack} />
      </footer>
    </article>
  );
}
