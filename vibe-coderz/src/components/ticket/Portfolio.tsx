import { projects } from "@/data/portfolio";
import { ProjectLink } from "./ProjectLink";
import { Roll } from "./Roll";
import s from "./Portfolio.module.css";

const wordmarks = ["nimbess", "nimir", "tgif", "rar", "zipperz"];

// These come first, in this order. The other projects follow.
const first = ["nimbess", "nimir", "heal", "blackstone", "pioneer", "tgif"];
const place = (id: string) => (first.includes(id) ? first.indexOf(id) : first.length);
const brands = [
  ...projects.map(({ id, name, logo }) => ({ id, name, logo, page: true })),
  // A client with no project page.
  { id: "nimir", name: "Nimir", logo: "logos/nimir.svg", page: false },
]
  .filter((b) => b.logo)
  .sort((a, b) => place(a.id) - place(b.id));

function Row({ copy = false }: { copy?: boolean }) {
  return (
    <ul aria-hidden={copy || undefined} className={copy ? s.copy : undefined}>
      {brands.map((b) => {
        const word = wordmarks.includes(b.id);
        const logo = (
          <>
            <span
              className={word ? s.word : s.mark}
              style={{ maskImage: `url(/work/${b.logo})` }}
              aria-hidden
            />
            <span className={word ? "sr-only" : undefined}>{b.name}</span>
          </>
        );
        return (
          <li key={b.id}>
            {b.page ? <ProjectLink id={b.id} skip={copy}>{logo}</ProjectLink> : <span className={s.brand}>{logo}</span>}
          </li>
        );
      })}
    </ul>
  );
}

// One line of logos moving past two still beams of light.
export function Logos() {
  return (
    <div className={s.logos}>
      <Roll className={s.line}>
        <Row />
        <Row copy />
      </Roll>
      <span className={s.light} aria-hidden />
    </div>
  );
}
