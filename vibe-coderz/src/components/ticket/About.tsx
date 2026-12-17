import Image from "next/image";
import Link from "next/link";
import { DiscoveryCallLink } from "../studio/DiscoveryCallLink";
import styles from "./Studio.module.css";

const steps = [
  ["Show us.", "Tell us how you do it today. A notebook or a spreadsheet is fine."],
  ["See it.", "We make a first version you can press and use."],
  ["Try it.", "Use it in your real business first. We fix what gets in the way."],
  ["Go live.", "We launch it with you. Then we look after it, with support day and night."],
];

const team = [
  {
    portrait: "rana-ahmad",
    name: "Rana Ahmad",
    role: "Co-founder and CEO",
    bio: "Rana leads the studio. He works with you to decide what the project needs to achieve and what can wait.",
  },
  {
    portrait: "shah",
    name: "Shah Abdur Rehman",
    role: "Co-founder and COO",
    bio: "Shah builds the websites, apps and software. You can show him how you work and try the first version with him.",
  },
  {
    portrait: "ali-haider",
    name: "Ali Haider",
    role: "Sales and business development",
    bio: "Ali talks through your ideas with you. He helps you choose where to start, even if all you have is a list of questions.",
  },
];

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
