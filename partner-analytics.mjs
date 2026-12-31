import {partners,categories,examples,safePartner} from './partner-catalog.mjs';

const preview = location.hostname === 'localhost' || location.hostname === '127.0.0.1' || location.hostname === 'candys-partner-preview.prisioner26.workers.dev';
const optedOut = navigator.globalPrivacyControl === true || navigator.doNotTrack === '1';
const page=location.pathname==='/' ? 'index.html' : location.pathname.split('/').at(-1).replace(/\.html$/,'')+'.html';
const sourceNames=new Set(['instagram','youtube','facebook','tiktok','newsletter','partner','search','direct','other']);
function trafficSource(){
 const explicit = new URLSearchParams(location.search).get('utm_source')?.toLowerCase();
 if(explicit && sourceNames.has(explicit)) return explicit;
 try{
 const ref = new URL(document.referrer);
 if(ref.origin===location.origin) return 'direct';
 if(/(^|\.)instagram\.com$/.test(ref.hostname)) return 'instagram';
 if(/(^|\.)youtube\.com$|^youtu\.be$/.test(ref.hostname)) return 'youtube';
 if(/(^|\.)facebook\.com$/.test(ref.hostname)) return 'facebook';
 if(/(^|\.)tiktok\.com$/.test(ref.hostname)) return 'tiktok';
 if(/(^|\.)google\.[a-z.]+$|(^|\.)bing\.com$/.test(ref.hostname)) return 'search';
 return 'other';
 }catch{return 'direct';}
}
const source=trafficSource();
function record(event,item,placement){
 if(optedOut) return;
 // Payload only contains bounded labels; never full URLs, user identifiers or form fields.
 const payload=JSON.stringify({event,item,placement,page,source});
 try {
  const blob=new Blob([payload],{type:'application/json'});
  if(navigator.sendBeacon?.('/_analytics/event',blob)) return;
  fetch('/_analytics/event',{method:'POST',body:payload,headers:{'Content-Type':'application/json'},keepalive:true,credentials:'omit'}).catch(()=>{});
 }catch{}
}
function labelLink(a){
 if(a.dataset.partnerId) return ['partner_click',a.dataset.partnerId,a.dataset.placement || 'directory'];
 let u; try{u=new URL(a.href);}catch{return;}
 if(u.protocol!=='https:')return;
 if(/(^|\.)amazon\.com$/.test(u.hostname)){ const m=u.pathname.match(/\/(?:dp|gp\/product)\/([A-Z0-9]{10})(?:\/|$)/i); if(m) return ['product_click','amazon-'+m[1].toUpperCase(),'favorites']; }
 if(/(^|\.)printify\.me$/.test(u.hostname)){const m=u.pathname.match(/\/product\/(\d+)(?:\/|$)/);if(m)return ['product_click','printify-'+m[1],'shop'];}
 if(/(^|\.)instagram\.com$/.test(u.hostname))return ['social_click','instagram','social'];
 if(/(^|\.)youtube\.com$|^youtu\.be$/.test(u.hostname))return ['social_click','youtube','social'];
}
document.addEventListener('click',e=>{const a=e.target.closest?.('a[href]');if(!a)return;const label=labelLink(a);if(label)record(...label);},true);
document.addEventListener('auxclick',e=>{if(e.button!==1)return;const a=e.target.closest?.('a[href]');if(!a)return;const label=labelLink(a);if(label)record(...label);},true);
const inventory=(preview&&partners.length===0?examples:partners).filter(safePartner);
const impressionObserver= typeof IntersectionObserver==='function' ? new IntersectionObserver(entries=>{
 for(const entry of entries){if(entry.isIntersecting&&entry.intersectionRatio>=0.5&&document.visibilityState==='visible'){const el=entry.target;record('partner_impression',el.dataset.partnerId,el.dataset.placement);impressionObserver.unobserve(el);}}
},{threshold:0.5}):null;
function make(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e;}
function card(p,placement){
 const c=categories.find(c=>c.id===p.category);const article=make('article','partner-card');article.dataset.partnerId=p.id;article.dataset.placement=placement;
 article.append(make('span','partner-icon',c.icon),make('span','partner-eyebrow',p.preview?'Preview only':c.label),make('h3','',p.name),make('p','',p.description));
 if(typeof p.logo==='string'&&/^images\/partners\/[a-z0-9-]+\.(?:png|jpe?g|webp)$/i.test(p.logo)){const img=make('img','partner-brand-logo');img.src=p.logo;img.alt=p.name+' logo';img.loading='lazy';article.prepend(img);} if(p.disclosure)article.append(make('p','partner-disclosure',p.disclosure)); const link=make('a','partner-button',p.preview?'Test referral link':'Visit their website');link.href=p.url;link.dataset.partnerId=p.id;link.dataset.placement=placement;link.target='_blank';link.rel='noopener noreferrer';article.append(link);
 impressionObserver?.observe(article);return article;
}
function emptyCard(c){const article=make('article','partner-card partner-coming');article.append(make('span','partner-icon',c.icon),make('span','partner-eyebrow','Coming soon'),make('h3','',c.label),make('p','',c.description));return article;}
const home=document.querySelector('[data-partner-home]');if(home){const featured=inventory.find(p=>p.category==='vet')||inventory[0]; if(featured)home.append(card(featured,'homepage'));else home.append(emptyCard(categories[0]));}
const directory=document.querySelector('[data-partner-directory]');if(directory)for(const c of categories){const list=inventory.filter(p=>p.category===c.id);if(list.length)list.forEach(p=>directory.append(card(p,'directory')));else directory.append(emptyCard(c));}
for(const mark of document.querySelectorAll('[data-partner-preview]')){mark.hidden=!preview;if(preview){mark.append(document.createTextNode(optedOut?' Browser privacy signal is enabled; click measurement is disabled.':' Preview tracking is enabled for this browser.'));}}
