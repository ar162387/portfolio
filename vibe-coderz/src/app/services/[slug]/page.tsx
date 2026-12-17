import Link from "next/link"
import {notFound} from "next/navigation"
import {offers} from "@/data/offer"
import {Work} from "@/components/ticket/Work"
import {Trade} from "@/components/ticket/Trade"
import {Diagram} from "@/components/ticket/Diagram"
import {pageMetadata,absolute,areaServed,breadcrumbLd,jsonLd,organizationId} from "@/lib/seo"

type Props={params:Promise<{slug:string}>}
export function generateStaticParams(){return offers.map(({slug})=>({slug}))}
async function current({params}:Props){const {slug}=await params;return offers.find(i=>i.slug===slug)??notFound()}
export async function generateMetadata(props:Props){
 const s=await current(props)
 return pageMetadata(s.seoTitle,s.seoDescription,"/services/"+s.slug)
}
export default async function Service(props:Props){
 const s=await current(props),path="/services/"+s.slug
 const ai=s.slug==="voice-agents"
 return <>
 <div className="lead" style={{background:"var(--"+s.color+")"}}><div className="sheet"><Link href="/services">{s.name}</Link><h1 className="title">{s.title}</h1><p>{ai?"It takes the details and leaves you a note.":s.line}</p></div></div>
 {ai&&<Trade/>}
 <div className="sheet"><Diagram kind={s.diagram}/></div>
 <section className="sheet guide"><h2 className="title">What you can have</h2>
 <ul>{s.points.map(p=><li key={p}>{p}</li>)}</ul>
 {s.slug==="apps"&&<p>We build the software. Your equipment maker supplies the device and its data.</p>}
 {ai&&<p>Tell us what your team copies, checks or sends every day. We can plan how to automate those steps, including a shared inbox for Instagram, Facebook and WhatsApp. We agree the connections with you first.</p>}
 <Link className="press" href={'/?need='+encodeURIComponent(s.need)+'#contact'}>Talk to us</Link>
 {ai&&<Link className="press" href="/?need=Connect+or+automate+something#contact">I want to automate something</Link>}
 </section>
 <section className="sheet"><h2 className="title">See it working</h2><Work lead={s.works.length%2===1||s.works.length===2} ids={s.works}/></section>
 <script type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLd({"@graph":[breadcrumbLd([{name:"Home",path:"/"},{name:"Services",path:"/services"},{name:s.name,path}]),{"@type":"Service",name:s.name,description:s.title,url:absolute(path),provider:{"@id":organizationId()},areaServed}]})}}/>
 </>
}
