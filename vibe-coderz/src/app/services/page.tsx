import Link from "next/link"
import {offers} from "@/data/offer"
import {Film} from "@/components/ticket/Film"
import {pageMetadata} from "@/lib/seo"
export const metadata=pageMetadata("Services: websites, software, apps and AI receptionists","Websites and shops, business software, apps and devices, AI and automation. Pick what you need and see it working.","/services")
export default function Services(){
 return <div className="sheet"><h1 className="title">What we build</h1>
 {offers.map((s,i)=><section className="catalogue" style={{background:'var(--'+s.color+')'}} key={s.slug}>
 <Link href={'/services/'+s.slug}><h2>{s.name}</h2><p>{s.title}</p></Link>
 <Film click="project" id={["alderwick-windows","blackstone-sale","nimbess-app","agents-office"][i]}/>
 </section>)}
 <Link className="press" href="/#contact">Tell us what you do by hand</Link></div>
}
