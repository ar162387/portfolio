import { projects } from "./portfolio"
import type { Figure } from "@/components/ticket/Count"

type Offer={name:string;slug:string;home:string[];numbers?:Figure[];need:string;title:string;line:string;color:string;works:string[];diagram:"website"|"invoice"|"battery"|"routing";points:string[]}
const all: Offer[] = [
 {name:"Websites and shops", slug:"websites", home:["heal", "tgif", "marvdeluxe"], need:"A website", title:"A website that helps people choose.", line:"And one you can change yourself.", color:"ticket", works:["tgif","heal","marvdeluxe","alderwick","salon","rar","midas","kiir","zipperz"], diagram:"website", points:["Show your work, take orders or collect requests.","Change pages, products and prices yourself.","Give each member of staff the access they need."]},
 {name:"Business software",slug:"custom-software", home:["building", "blackstone", "pioneer"], numbers:[{value:256,before:"Rs ",after:" million",label:"tracked on one building project"},{value:64,before:"Rs ",after:" million",label:"in sales and purchases at one trader"}],need:"Software for my business",title:"One place for jobs, stock and money.",line:"Enter it once. See it everywhere.",color:"sky",works:["blackstone","building","pioneer","chenab"],diagram:"invoice",points:["Keep customers and agreements together.","See stock change with each sale.","Track jobs, payments and costs by site."]},
 {name:"Apps and devices",slug:"apps", home:["nimbess", "doorstep"], numbers:[{value:2500,label:"home batteries"},{value:1.16,after:" million",label:"requests a day"}],need:"An app",title:"An app for them. An app for you.",line:"And for the equipment in between.",color:"mint",works:["nimbess","doorstep"],diagram:"battery",points:["Follow an order from the shop to the door.","See readings from equipment and send a photo for help.","Choose the languages your customers speak, including Urdu."]},
 {name:"AI and automation",slug:"voice-agents", home:["leadfinder", "receptionist"],need:"An AI receptionist",title:"It answers when you can’t.",line:"Try a call as a customer.",color:"pink",works:["receptionist","leadfinder"],diagram:"routing",points:["Answer questions using facts you approve.","Offer times where your calendar can connect.","Leave a note when a person needs to decide."]}
]
// Hidden projects drop out of every list.
const shown=(ids:string[])=>ids.filter(id=>projects.some(p=>p.id===id))
export const offers=all.map(o=>({...o,home:shown(o.home),works:shown(o.works)}))
