// Publish a business only after the owner and clinic approve the name, link and copy.
// Keep this empty until approval. Dataset keys are stable and must not contain personal data.
export const partners = Object.freeze([]);
export const categories = [
 {id:"vet",label:"Veterinary care",icon:"✚",description:"Local clinics for routine care and guidance from qualified veterinary teams."},
 {id:"grooming",label:"Grooming & dog wash",icon:"✦",description:"Caring services that help keep our long ears, coats and paws looking their best."},
 {id:"boarding",label:"Boarding & day care",icon:"⌂",description:"Places for pets to stay or spend the day when their humans are away."}
];
export const examples = categories.map(c=>({id:"demo-"+c.id,category:c.id,name:c.label+" partner",description:"Example placement. No business has been confirmed.",url:"https://example.com",preview:true}));
export function safePartner(p){try{return /^[a-z0-9-]{1,48}$/.test(p.id)&&categories.some(c=>c.id===p.category)&&typeof p.name==="string"&&typeof p.description==="string"&&new URL(p.url).protocol==="https:";}catch{return false;}}
export const allowedPartnerIds=new Set(partners.filter(safePartner).map(p=>p.id));
