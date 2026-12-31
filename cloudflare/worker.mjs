import {allowedPartnerIds} from '../partner-catalog.mjs';
const demoIds=new Set(['demo-vet','demo-grooming','demo-boarding']);
const sourceSet=new Set(['instagram','youtube','facebook','tiktok','newsletter','partner','search','direct','other']);
const pages=/^(?:index|journal(?:-[a-z0-9-]+)?|shop|affiliate|contact|partners|privacy)\.html$/;
const allowedPrintify=new Set(["printify-34864382","printify-37022103","printify-36991039","printify-36991040","printify-36991038","printify-36991037","printify-36991041","printify-36991036"]);
const allowedProducts=new Set([
 "amazon-B07VL676Y5","amazon-B004XM63HK","amazon-B0FR98X3N4","amazon-B0F26T2437","amazon-B0002AR15U","amazon-B0DRV65TCG","amazon-B0FX4YB2D3","amazon-B01LGVJG7E"
]);
export function validate(v,preview){
 if(!v||typeof v!=='object'||Object.keys(v).some(k=>!['event','item','placement','page','source'].includes(k)))return false;
 if(!Object.values(v).every(x=>typeof x==='string'&&x.length<=80)||!pages.test(v.page)||!sourceSet.has(v.source))return false;
 if(v.event==='partner_click'||v.event==='partner_impression')return ['homepage','directory'].includes(v.placement)&&(allowedPartnerIds.has(v.item)||(preview&&demoIds.has(v.item)));
 if(v.event==='product_click')return (v.placement==='favorites'&&allowedProducts.has(v.item))||(v.placement==='shop'&&allowedPrintify.has(v.item));
 if(v.event==='social_click')return v.placement==='social'&&['instagram','youtube'].includes(v.item);
 return false;
}
const reply=(status)=>new Response(null,{status,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow'}});
export default {async fetch(request,env){
 const url=new URL(request.url);
 if(url.pathname==='/'){url.pathname='/index.html';return env.ASSETS.fetch(new Request(url,request));}
 if(url.pathname!=='/_analytics/event')return env.ASSETS.fetch(request);
 if(request.method!=='POST')return reply(405);
 if(request.headers.get('Origin')!==url.origin||request.headers.get('Sec-Fetch-Site')==='cross-site')return reply(403);
 if(request.headers.get('Sec-GPC')==='1'||request.headers.get('DNT')==='1')return reply(204);
 if(!(request.headers.get('Content-Type')||'').startsWith('application/json'))return reply(415);
 const length=Number(request.headers.get('Content-Length')||0);if(length>768)return reply(413);
 try{
  const reader=request.body?.getReader();if(!reader)return reply(400);
  let total=0;const chunks=[];for(;;){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>768){await reader.cancel();return reply(413);}chunks.push(value);}
  const combined=new Uint8Array(total);let offset=0;for(const chunk of chunks){combined.set(chunk,offset);offset+=chunk.byteLength;}
  const v=JSON.parse(new TextDecoder().decode(combined));const preview=env.ENVIRONMENT==='preview';if(!validate(v,preview))return reply(400);
  if(!env.CANDY_EVENTS)return reply(503);
  env.CANDY_EVENTS.writeDataPoint({indexes:[v.item],blobs:[v.event,v.item,v.placement,v.page,v.source,preview?'preview':'production'],doubles:[1]});
  return reply(204);
 }catch{return reply(400);}
}};
