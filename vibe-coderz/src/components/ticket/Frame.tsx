"use client";
import {usePathname} from "next/navigation";
import Link from "next/link";
import {useRef, useEffect, type ReactNode} from "react";
import {Menu, X} from "lucide-react";
import {ThemeControl} from "../studio/ThemeControl";
import {useStudioMotion} from "../studio/motion";
import {DiscoveryCallLink} from "../studio/DiscoveryCallLink";
import {VoiceAssistant} from "../studio/VoiceAssistant";
import {Loader} from "./Loader";
import {Mark} from "./Mark";
import {Peek} from "./Peek";
import {AskAi} from "./AskAi";
import {Analytics} from "../studio/Analytics";
import {industries} from "@/data/industries";
import {isNicheKey} from "@/lib/niche-demos";

const pages=[["Work","/work"],["Services","/services"],["About","/about"],["Questions","/questions"],["Contact","/#contact"]]
export function Frame({children}:{children:ReactNode}){
 const path=usePathname(), dialog=useRef<HTMLDialogElement>(null)
 const on=useStudioMotion()
 useEffect(()=>{document.documentElement.dataset.motion=on?"on":"off"},[on])
 const home=path==="/"
 if(/^\/(studio-admin|resume|fish|demo)(\/|$)/.test(path)||isNicheKey(path.slice(1)))return <><main id="main">{children}</main><Analytics/></>
 if(home)return <><main id="main">{children}</main><VoiceAssistant/><Analytics/></>
 return <div className="ticket-site">
 <Loader/>
 <header className={'mast '+(home?'over':'')}>
 <span className="haze" aria-hidden><i/><i/><i/><i/><i/><i/></span>
 <Link className="signature" href="/" aria-label="Vibecoderzz home"><Mark/>Vibecoderzz</Link>
 <div><DiscoveryCallLink>Book a call</DiscoveryCallLink><button className="press" aria-haspopup="dialog" onClick={()=>dialog.current?.showModal()}><span className="menu-word">Menu</span> <Menu size={20} aria-hidden/></button></div>
 </header>
 <dialog className="menu-paper" aria-label="Menu" ref={dialog} onClick={e=>{if(e.target===dialog.current||(e.target as Element).closest("a"))dialog.current?.close()}}>
 <div><button aria-label="Close menu" onClick={()=>dialog.current?.close()}><X size={30}/></button><nav aria-label="Menu">{pages.map(([name,href])=><Link key={name} href={href}>{name}</Link>)}</nav>
 <div className="settings"><ThemeControl/></div>
 <a className="press" href="https://wa.me/447459137977">WhatsApp</a> <AskAi before={()=>dialog.current?.close()}/></div></dialog>
 <main id="main">{children}</main>
 <footer className="tail sheet">
 <nav aria-label="Pages">{pages.map(([name,href])=><Link key={name} href={href}>{name}</Link>)}<DiscoveryCallLink>Book a call</DiscoveryCallLink></nav>
 <nav aria-label="AI receptionist by trade">AI receptionist for {industries.map(({slug,name})=><Link key={slug} href={"/ai-receptionist/"+slug}>{name}</Link>)}</nav>
 <div className="settings"><span>London · Lahore</span><Link href="/privacy">Privacy</Link><a href="#cookie-settings">Cookie settings</a><ThemeControl/></div>
 <strong>Vibecoderzz</strong><Peek/></footer>
 <VoiceAssistant/>
 <Analytics/>
 </div>
}
