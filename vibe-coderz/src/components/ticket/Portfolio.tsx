import { projects } from "@/data/portfolio";
import { ProjectLink } from "./ProjectLink";
import s from "./Portfolio.module.css";

const wordmarks = ["nimbess", "tgif", "rar", "zipperz"];

function Row({ copy = false }: { copy?: boolean }) {
  return (
    <ul aria-hidden={copy || undefined} className={copy ? s.copy : undefined}>
      {projects
        .filter((p) => p.logo)
        .map((p) => {
          const word = wordmarks.includes(p.id);
          return (
            <li key={p.id}>
              <ProjectLink id={p.id} skip={copy}>
                <span
                  className={word ? s.word : s.mark}
                  style={{ maskImage: `url(/work/${p.logo})` }}
                  aria-hidden
                />
                <span className={word ? "sr-only" : undefined}>{p.name}</span>
              </ProjectLink>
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
      <div className={s.line}>
        <Row />
        <Row copy />
      </div>
      <span className={s.light} aria-hidden />
    </div>
  );
}
