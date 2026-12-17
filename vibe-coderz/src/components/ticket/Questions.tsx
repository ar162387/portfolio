import { AskAi } from "./AskAi";
import Link from "next/link";
import { Plus } from "lucide-react";
import styles from "./Studio.module.css";

const common = [
  ["How much does it cost?", "It depends on what you need. Tell us and we'll talk it through."],
  ["How long does it take?", "A small site is quicker than a full system. After we see what you need, we tell you the steps and what comes first."],
  ["Can I see it before it goes live?", "Yes. You get a version you can press and use. You tell us what to change."],
  ["Can you work with what I already have?", "Often, yes. Show us what you use now and we'll tell you if it can be connected, improved or is better replaced."],
  ["Can my staff change things without you?", "Yes, if we build it in. HEAL Pakistan writes and publishes its own pages. Tell us what you want to change yourselves."],
  ["What if the AI gets something wrong?", "You decide what it can say. It says it is an AI, and it leaves the decision to you when it doesn't know. We test it with you before anyone calls."],
  ["I'm not in London or Lahore. Is that a problem?", "No. We work over calls, WhatsApp and email."],
  ["I'm not good with computers. Will I manage?", "Yes. Tell us how you do it on paper. We build it around that and show your team how to use it."],
];

const groups: Record<string, string[][]> = {
  "Starting": [
    ["What do I need to have ready?", "Nothing special. A notebook, a spreadsheet or a photo of how you work today is enough."],
    ["I only have an idea. Can we still talk?", "Yes. We help you work out the smallest useful version first."],
    ["Who will I talk to?", "Ali helps you choose where to start. Shah builds it, and you can always reach him."],
    ["What happens on the first call?", "You tell us what slows you down. We ask questions, then say what we would build and what we wouldn't."],
    ["Can I try before I commit?", "Yes. You try it in your real business first. We agree what the trial covers before you start."],
    ["How long does it take?", "A small site is quicker than a full system. After we see what you need, we tell you the steps and what comes first."],
  ],
  "Price and payment": [
    ["How much does it cost?", "It depends on what you need. Tell us and we'll talk it through."],
    ["Why is there no price list?", "A five-page site and a system for a whole company are very different jobs. A list would be wrong for both."],
    ["What else will I pay for?", "Things like your web address, hosting, text messages and AI use are usually paid to other companies. We tell you which ones before we start."],
    ["Can we start small and add more?", "Yes. Many systems start with one job, like invoices or bookings."],
  ],
  "Websites and shops": [
    ["Can I change the text and pictures myself?", "Yes, if we build you an editing area. You write, add a picture and press publish."],
    ["Will it work on phones?", "Yes. We check it on phones and on large screens."],
    ["Can you redo my current site?", "Yes. Send us the link and tell us what bothers you."],
    ["Will I be on Google?", "We build it so Google can read it properly. Nobody honest can promise you first place."],
    ["Can you build a shop with stock and orders?", "Yes. MarvDeluxe has products, colours, stock and orders in one place."],
  ],
  "Business software": [
    ["We use spreadsheets. Can you move them in?", "Usually, yes. Show us the files and we'll tell you what can be moved."],
    ["Can different staff see different things?", "Yes. Each person gets a screen with what they need."],
    ["Can it work without internet?", "Some of it can. We have built a shop till that keeps its records on the computer."],
    ["What if we outgrow it?", "We add to it. NIMBESS has a written plan for growing to 100,000 batteries."],
    ["Can I ask it questions?", "Yes, we can add that. See how it works in BlackStone and Building Management."],
  ],
  "Apps": [
    ["iPhone, Android or both?", "Either. We ask what your customers carry."],
    ["Can you put it in the App Store?", "Yes. NIMBESS is there now."],
    ["Can customers and staff use the same app?", "Yes. In AroundYou, the customer and the shop owner each get their own side."],
    ["Can it be in Urdu?", "Yes. AroundYou works in English, Urdu and Roman Urdu."],
    ["Can it talk to our equipment?", "If the equipment can send its readings, yes. We need the maker's details to check."],
  ],
  "AI receptionist": [
    ["Will callers know it's an AI?", "Yes. It says so when asked."],
    ["Does it replace my receptionist?", "No. It answers when nobody can, and passes on the details."],
    ["Can it book appointments?", "It can offer times where your calendar can be connected. If not, you get the request and confirm it yourself."],
    ["What if someone has an emergency?", "You decide what is urgent. In our gas leak test it told the caller to leave and ring the gas emergency line."],
    ["Will it make up prices?", "We give it only the prices you approve. We test that with you."],
    ["Which languages?", "Tell us which ones your callers speak and we'll test them with you before launch."],
    ["Can it answer WhatsApp and Instagram too?", "It can be planned for your business. It is not a ready-made product, so we agree the steps first."],
  ],
  "Your data": [
    ["Who can see my customers' details?", "You decide who gets access."],
    ["Will my customers' details end up on your website?", "No. We never show them."],
  ],
  "After launch": [
    ["What if something breaks?", "Message us on WhatsApp or email, day or night. Support and ongoing care come with what we build."],
    ["Can I get changes later?", "Yes. We keep looking after it, and you can ask for changes."],
    ["Can you fix something another person built?", "Often, yes. Show us and we'll tell you honestly if it is worth fixing."],
  ],
  "UK, US and Pakistan": [
    ["Can I call you from the UK?", "The UK number is for WhatsApp. You can also book a call or email."],
    ["Can we meet in a time that suits the US?", "Yes. Pick a time in the calendar, it shows your own time."],
    ["Can I meet you in Lahore?", "Call or WhatsApp us first. We are in Wapda Town."],
  ],
};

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
