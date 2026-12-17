"use client";
import {useState,useRef,useEffect} from "react"
import {offers} from "@/data/offer"
import {projects} from "@/data/portfolio"
import {loopSrc,posterSrc,savesData} from "@/data/films"
import {useStudioMotion} from "../studio/motion"
import {Film} from "./Film"
import {ProjectLink} from "./ProjectLink"
import styles from "./Stage.module.css"

// For each service: the project, its two screens, then what the ticket and the line below say.
// A screen that ends in .webp is a picture. Every amount can be seen in the film beside it.
const proofs=[
 [["tgif","tgif-customer","tgif-kitchen","TGIF Dabba","£16.00","Lunch orders, straight to the kitchen."],
 ["heal","heal-home-phone","heal-editor","Article","Published","Staff write it. Readers see it."],
 ["marvdeluxe","marvdeluxe-home-phone","marvdeluxe-basket","MarvDeluxe","£65.00","Pick a bag, then a colour."],
 ["alderwick","alderwick-windows-phone","alderwick-windows","Alderwick","Open it.","Try each window before you ask for a quote."],
 ["midas","midas-home-phone","midas-enquiry","Midas Travel","Dubai","Find a trip. Ask on WhatsApp."]],
 [["building","building-resident","building-manager","Booking","BBQ","A resident picks a day. The manager approves."],
 ["blackstone","blackstone-sale","blackstone-ai","New sale","Rs 302,000","Save a sale. Then ask who still owes you."],
 ["pioneer","pioneer-dashboard.webp","pioneer-costs","Site balance","Rs 36.85M","Every payment belongs to a building site."]],
 [["doorstep","aroundyou-customer","aroundyou-owner","AroundYou","Rs 2,540","Order from a shop. The owner picks a rider."],
 ["nimbess","nimbess-app","nimbess-inside.webp","NIMBESS","74%","See how full your home battery is."]],
 [["leadfinder","agents-office","agents-run","Your call","Approve?","Six AI workers. You have the last word."]]
]
const wide=(id:string)=>{const film=projects.flatMap(p=>p.films).find(f=>f.id===id);return film?film.width>film.height:!id.startsWith("nimbess")}
function Screen({id,project,side,syncKitchen}:{id:string;project:string;side:"left"|"right";syncKitchen?:boolean}){
 const look=styles[side]+" "+(wide(id)?styles.wide:styles.phone)
 if(!id.endsWith(".webp"))return <Film click="project" id={id} className={look} syncKitchen={syncKitchen}/>
 return <ProjectLink id={project} className={look+" "+styles.still}>
 {/* eslint-disable-next-line @next/next/no-img-element */}
 <img src={"/work/stills/"+id} alt={"Open "+projects.find(p=>p.id===project)!.name}/>
 </ProjectLink>
}
// Any other project from the same service.
const another=(service:number,now:number)=>{
 const count=proofs[service].length
 return count<2?0:(now+1+Math.floor(Math.random()*(count-1)))%count
}
export function Stage(){
 const [index,setIndex]=useState(0)
 const [picks,setPicks]=useState(()=>proofs.map(()=>0))
 const [first,setFirst]=useState(true)
 const [id,left,right,name,amount,line]=proofs[index][picks[index]]
 // A service shows a different project each time it comes round. It is picked when
 // the service leaves, so the next pair is known early and can be fetched.
 const choose=(next:number)=>{setPicks(now=>now.map((pick,i)=>i===index?another(i,pick):pick));setIndex(next);setFirst(false)}
 const [seen,setSeen]=useState(false)
 const moving=useStudioMotion()
 const stage=useRef<HTMLElement>(null)
 // Start on a random project too, while the first pair has not appeared yet.
 useEffect(()=>{
 const frame=requestAnimationFrame(()=>{
 const screen=stage.current?.querySelector("."+styles.left)
 if(!screen||getComputedStyle(screen).opacity!=="0")return
 setPicks(proofs.map(list=>Math.floor(Math.random()*list.length)));setFirst(false)
 })
 return ()=>cancelAnimationFrame(frame)
 },[])
 // Fetch the next pair while this one is showing.
 const following=(index+1)%offers.length
 const [,nextLeft,nextRight]=proofs[following][picks[following]]
 useEffect(()=>{
 if(!seen||!moving||savesData())return
 const stop=new AbortController()
 const timer=setTimeout(()=>{
 for(const screen of [nextLeft,nextRight])
 for(const url of screen.endsWith(".webp")?["/work/stills/"+screen]:[posterSrc(screen),loopSrc(screen)])
 fetch(url,{signal:stop.signal,priority:"low"}).then(r=>r.blob()).catch(()=>{})
 },1500)
 return ()=>{clearTimeout(timer);stop.abort()}
 },[seen,moving,nextLeft,nextRight])
 // The bar under the chosen service fills up, then the next one shows.
 // It waits while the opening is off screen or a film or project is open.
 useEffect(()=>{
 const node=stage.current!
 let near=false
 const check=()=>setSeen(near&&!document.hidden&&!document.querySelector("dialog:modal")&&!("loading" in document.documentElement.dataset))
 const view=new IntersectionObserver(([entry])=>{near=entry.intersectionRatio>.35;check()},{threshold:[0,.35,.7]})
 const dialogs=new MutationObserver(check)
 view.observe(node)
 dialogs.observe(document.body,{attributes:true,attributeFilter:["open"],childList:true,subtree:true})
 dialogs.observe(document.documentElement,{attributes:true,attributeFilter:["data-loading"]})
 document.addEventListener("visibilitychange",check)
 return ()=>{view.disconnect();dialogs.disconnect();document.removeEventListener("visibilitychange",check)}
 },[])
 useEffect(()=>{
 const node=stage.current
 const video=node?.querySelector('video')
 if(id!=="tgif"||!node||!video)return
 const sync=()=>node.classList.toggle(styles.arriving,!video.paused&&video.currentTime>5.75&&video.currentTime<7.5)
 video.addEventListener("timeupdate",sync)
 return ()=>{video.removeEventListener("timeupdate",sync);node.classList.remove(styles.arriving)}
 },[id])
 return <section ref={stage} className={styles.stage+" opening"} style={{backgroundColor:'var(--'+offers[index].color+')'}}>
 <div className={styles.scene} data-service={index}>
 <div className={styles.words}><h1>We build<br/>both sides.</h1><p>What your customers use. What your team runs it with.</p></div>
 <div key={id} className={styles.pair} data-first={first||undefined}>
 <svg className={styles.thread} viewBox="0 0 800 160" preserveAspectRatio="none" aria-hidden><path d="M0 44 C310 288 558 -80 795 76 M742 7 L795 76 707 80" vectorEffect="non-scaling-stroke" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none"/></svg>
 <Screen id={left} project={id} side="left"/><Screen id={right} project={id} side="right" syncKitchen={id==="tgif"}/>
 <ProjectLink id={id} className={styles.slip}><span>{name}</span><strong>{amount}</strong></ProjectLink>
 </div>
 <div className={styles.caption}><ProjectLink id={id}>{line}</ProjectLink></div>
 </div>
 <div className={styles.selector}>
 {offers.map((s,i)=><button key={s.slug} onClick={()=>choose(i)} aria-pressed={index===i}>{s.name}<i aria-hidden>{moving&&index===i&&<b key={id} style={{animationPlayState:seen?"running":"paused"}} onAnimationEnd={()=>choose((index+1)%offers.length)}/>}</i></button>)}
 </div>
 </section>
}
