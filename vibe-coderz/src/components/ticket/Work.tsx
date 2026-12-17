import Image from "next/image";
import Link from "next/link";
import { AudioLines } from "lucide-react";
import { projects } from "@/data/portfolio";
import { offers } from "@/data/offer";
import { Film } from "./Film";
import { ProjectLink } from "./ProjectLink";
import s from "./Work.module.css";

// What each project shows: both sides where there are two.
const scenes: Record<string, string[]> = {
  nimbess: ["stills/nimbess-battery.webp", "nimbess-app", "stills/nimbess-inside.webp"],
  tgif: ["tgif-kitchen", "tgif-customer"],
  building: ["building-manager", "building-resident"],
  doorstep: ["stills/aroundyou-market-urdu.webp", "aroundyou-customer", "aroundyou-owner", "stills/aroundyou-owner-riders.webp"],
  leadfinder: ["agents-office", "agents-run"],
  heal: ["heal-home", "heal-home-phone"],
  alderwick: ["alderwick-windows", "alderwick-windows-phone"],
};

function Scene({ id, both, eager }: { id: string; both: boolean; eager: boolean }) {
  const project = projects.find((p) => p.id === id)!;
  if (!project.films.length)
    return (
      <span className={s.voice}>
        <span aria-hidden className={s.bars}>
          {Array.from({ length: 21 }, (_, i) => (
            <i key={i} style={{ height: `${26 + 74 * Math.abs(Math.sin(i * 1.3 + 1))}%`, animationDelay: `${i * -0.17}s` }} />
          ))}
        </span>
        <span className="press"><AudioLines aria-hidden /> Try a call</span>
      </span>
    );
  const parts = scenes[id] ?? [project.films[0].id];
  const phonesOnly = parts.every((part) => {
    const film = project.films.find((f) => f.id === part);
    return !film || film.width < film.height;
  });
  const filmed = parts.filter((part) => project.films.some((f) => f.id === part));
  const shown = both ? parts : !phonesOnly ? parts.slice(0, 1) : filmed.length > 1 ? filmed : parts;
  return shown.map((part) => {
    const film = project.films.find((f) => f.id === part);
    const phone = !film || film.width < film.height;
    return (
      <div
        key={part}
        className={`${phone ? s.phone : s.wide} ${!film && parts.length > 3 ? s.extra : ""}`}
        style={{ aspectRatio: film ? `${film.width}/${film.height}` : "720/1560" }}
      >
        {film ? (
          <Film click="none" lazy={!eager} id={part} />
        ) : (
          <Image src={"/work/" + part} width={720} height={1560} unoptimized alt="" loading={eager ? "eager" : "lazy"} />
        )}
      </div>
    );
  });
}

export function Work({
  ids,
  lead = false,
  small = false,
  rail = false,
  tight = false,
  eager = false,
  note,
}: {
  ids: string[];
  lead?: boolean;
  small?: boolean;
  /** One short row. On phones it swipes sideways. */
  rail?: boolean;
  /** Small tiles, names only, ending in a link to all work. */
  tight?: boolean;
  /** The first tile is on the opening screen. */
  eager?: boolean;
  note?: React.ReactNode;
}) {
  return (
    <ul className={`${s.grid} ${small ? s.small : ""} ${rail || tight ? s.rail : ""} ${tight ? s.tight : ""}`}>
      {ids.map((id, i) => {
        const project = projects.find((p) => p.id === id)!;
        const tone = offers.find((o) => o.name === project.service)!.color;
        // A list of two gets two full-width scenes.
        const first = lead && (i === 0 || ids.length === 2);
        return (
          <li key={id} className={first ? s.lead : undefined} style={{ "--tone": `var(--${tone})` } as React.CSSProperties}>
            <ProjectLink skip id={id} label={`Open ${project.name}`} className={`${s.frame} ${first && id === "leadfinder" ? s.twin : ""}`}>
              <div><Scene id={id} both={first} eager={eager && i === 0} /></div>
            </ProjectLink>
            <ProjectLink id={id} className={s.name}>
              <strong>{project.name}</strong>
              {!tight && <span>{project.line}</span>}
            </ProjectLink>
            {i === 0 && note}
          </li>
        );
      })}
      {tight && <li><Link className={s.all} href="/work">See all our work</Link></li>}
    </ul>
  );
}
