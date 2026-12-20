import {DiscoveryCallAutoOpen} from "@/components/studio/DiscoveryCallLink"

// Redesign homepage ported from the approved static artifact (see
// src/redesign/home.html, assembled by scripts/build-redesign.mjs).
// Backend routes, voice, Cal and dashboard are untouched; the floating
// VoiceAssistant still renders from Frame on this route.
export const metadata={alternates:{canonical:"/"}}
export default function Home(){
 return <>
 <DiscoveryCallAutoOpen/>
 <iframe
   src="/redesign-home.html"
   title="Vibecoderzz"
   allow="microphone"
   style={{position:"fixed",inset:0,width:"100%",height:"100dvh",border:0,display:"block"}}
 />
 </>
}
