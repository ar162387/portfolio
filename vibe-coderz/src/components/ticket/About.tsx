import Image from "next/image";
import Link from "next/link";
import { DiscoveryCallLink } from "../studio/DiscoveryCallLink";
import styles from "./Studio.module.css";

import { steps, team } from "@/data/studio-facts";

function Process() {
  return (
    <section className={`sheet ${styles.columns}`}>
      <h2 className="title">How it goes</h2>
      <ol className={styles.steps}>
        {steps.map(([name, line], i) => (
          <li key={name}>
            <span aria-hidden>0{i+1}</span>
            <div><strong>{name}</strong> {line}</div>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function About({ full = false }: { full?: boolean }) {
  const Heading = full ? "h1" : "h2";
  const Name = full ? "h2" : "h3";

  return (
    <>
      {!full && <Process />}
      <section id="team" className={`sheet ${full ? styles.about : styles.preview}`}>
        <div className={styles.intro}>
          <div>
            <Heading className="title">{full ? "Meet Vibecoderzz." : "Who you’ll work with"}</Heading>
            <p>
              {full
                ? "We’re a team of three based in Central London, UK, and Wapda Town in Lahore, Pakistan. We build websites, apps and software around the way you work."
                : "From your first question to launch, you talk directly to the three of us."}
            </p>
          </div>
          <div className={styles.actions}>
            {full ? (
              <DiscoveryCallLink className="press">Book a call</DiscoveryCallLink>
            ) : (
              <Link className="press" href="/about">Meet the team</Link>
            )}
            <a className={styles.link} href="mailto:founder@vibecoderzz.com">Email Shah</a>
          </div>
        </div>
        <ul className={styles.team}>
          {team.map(({ portrait, name, role, bio }) => (
            <li key={portrait}>
              <div className={styles.print}>
                <Image
                  src={`/images/team/${portrait}.webp`}
                  width={1122}
                  height={1402}
                  alt={name}
                  loading={full ? "eager" : "lazy"}
                  sizes={`(max-width: 699px) ${full ? "min(80vw, 360px)" : "28vw"}, (max-width: 1400px) 27vw, 380px`}
                />
                <div>
                  <Name>{name}</Name>
                  <p>{role}</p>
                </div>
              </div>
              {full && <p className={styles.bio}>{bio}</p>}
            </li>
          ))}
        </ul>
      </section>
      {full && <Process />}
    </>
  );
}
