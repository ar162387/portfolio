import Link from "next/link"
import {DiscoveryCallAutoOpen} from "@/components/studio/DiscoveryCallLink"
import {Agents} from "@/components/ticket/Agents"
import {Stage} from "@/components/ticket/Stage"
import {Logos} from "@/components/ticket/Portfolio"
import {Swipe} from "@/components/ticket/Swipe"
import {Work} from "@/components/ticket/Work"
import {ProjectLink} from "@/components/ticket/ProjectLink"
import {Figures} from "@/components/ticket/Count"
import {Film} from "@/components/ticket/Film"
import {About} from "@/components/ticket/About"
import {Questions} from "@/components/ticket/Questions"
import {Contact} from "@/components/ticket/Contact"
import {Diagram} from "@/components/ticket/Diagram"
import {offers} from "@/data/offer"
import {projects} from "@/data/portfolio"

const shown=offers.flatMap(o=>o.home)
const more=projects.map(p=>p.id).filter(id=>!shown.includes(id))
export const metadata={alternates:{canonical:"/"}}
export default function Home(){
 return <>
 <DiscoveryCallAutoOpen/>
 <Stage/>
 <Agents/>
 <section className="marks"><h2>Brands we’ve worked with</h2><Logos/></section>
 <div className="sheet bands">
 {offers.map((s,i)=><Swipe key={s.slug} tiles={s.home.length} back={i%2===1}><section style={{'--tone':'var(--'+s.color+')'} as React.CSSProperties}>
 <header>
 <h2><Link href={'/services/'+s.slug}>{s.name}</Link></h2>
 <p>{s.title}</p>
 {s.numbers&&<Figures small items={s.numbers}/>}
 <div><Link className="press" href={'/?need='+encodeURIComponent(s.need)+'#contact'}>I need {s.need.replace(" for my business","").replace(/^./, c=>c.toLowerCase())}</Link><Link href={'/services/'+s.slug}>How it works</Link></div>
 </header>
 <Work rail ids={s.home}/>
 </section></Swipe>)}
 </div>
 <div className="sheet"><Diagram kind="connected"/></div>
 <section className="sheet evidence">
 <h2 className="title">Ask your own records.</h2>
 <div>{[["blackstone","Who still owes us money?"],["building","Can a resident keep a dog?"]].map(([id,question])=><figure key={id}><Film click="project" id={id+"-ai"}/><figcaption><ProjectLink id={id}>{question}</ProjectLink></figcaption></figure>)}</div>
 </section>
 <section className="sheet"><h2 className="title"><Link href="/work">More work</Link></h2><Work tight ids={more}/></section>
 <About/><Questions/><Contact/>
 </>
}
