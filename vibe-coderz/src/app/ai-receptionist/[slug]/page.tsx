import Link from "next/link"
import {notFound} from "next/navigation"
import {Trade} from "@/components/ticket/Trade"
import {Diagram} from "@/components/ticket/Diagram"
import {industries} from "@/data/industries"
import {pageMetadata,breadcrumbLd,jsonLd,absolute,organizationId,areaServed} from "@/lib/seo"

type Props={params:Promise<{slug:string}>}
export function generateStaticParams(){return industries.map(({slug})=>({slug}))}
async function current({params}:Props){const {slug}=await params;return industries.find(i=>i.slug===slug)??notFound()}
export async function generateMetadata(props:Props){
 const t=await current(props)
 return pageMetadata("AI receptionist for "+t.trade,"An AI receptionist for "+t.trade+". "+t.takes+" Try a call.","/ai-receptionist/"+t.slug)
}
export default async function Page(props:Props){
 const t=await current(props)
 return <>
 <div className="lead" style={{background:"var(--pink)"}}><div className="sheet"><Link href="/services/voice-agents">AI and automation</Link><h1 className="title">An AI receptionist for {t.trade}.</h1><p>{t.line}</p></div></div>
 <Trade trade={t}/>
 <div className="sheet"><Diagram kind={"routing-"+t.slug}/></div>
 <section className="sheet guide"><h2 className="title">What it asks</h2>
 <p>{t.asks}</p>
 {t.slug === "roofers" && <>
 <p>Try a second call for a flat roof replacement. The receptionist should ask about the property and access, then take a survey request for you to review.</p>
 <p>This is a demonstration. Use made-up details. It cannot dispatch a roofer or arrange emergency help.</p>
 <Link href="/roofers">Open the standalone roofing demo</Link>
 </>}
 <details><summary>Will it give prices?</summary>Only the ones you approve.</details>
 <details><summary>What about emergencies?</summary>You decide what is urgent. It can flag urgent calls instead of booking a visit.</details>
 <details><summary>Will it use my calendar?</summary>It can suggest times where your calendar can connect. Otherwise, you confirm the request yourself.</details>
 <Link className="press" href={`/?need=An+AI+receptionist+for+${encodeURIComponent(t.trade)}#contact`}>I want to stop missing calls</Link></section>
 <script type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLd({"@graph":[breadcrumbLd([{name:"Home",path:"/"},{name:"AI and automation",path:"/services/voice-agents"},{name:t.name,path:"/ai-receptionist/"+t.slug}]),{"@type":"Service",name:"AI receptionist for "+t.trade,serviceType:"AI receptionist",description:t.line+" "+t.asks,url:absolute("/ai-receptionist/"+t.slug),provider:{"@id":organizationId()},areaServed}]})}}/>
 </>
}
