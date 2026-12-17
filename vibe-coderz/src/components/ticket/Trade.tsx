import Link from "next/link"
import {industries} from "@/data/industries"
import {VoiceAssistant} from "../studio/VoiceAssistant"

export function Trade({trade=industries[1]}:{trade?:typeof industries[number]}){
 return <section className="sheet talk">
 <div><h2 className="title">Try a call.</h2><p>“{trade.say}”</p>
 <nav className="actions" aria-label="Choose a trade">{industries.map(i=><Link key={i.slug} href={"/ai-receptionist/"+i.slug} aria-current={trade===i?"page":undefined}>{i.name}</Link>)}</nav>
 <small>We save the text of your call. <Link href="/privacy">Privacy</Link></small></div>
 <VoiceAssistant key={trade.demo} niche={trade.demo} inline compact/>
 </section>
}
