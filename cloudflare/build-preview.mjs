import fs from 'node:fs/promises';import path from 'node:path';import {fileURLToPath} from 'node:url';
const base=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');const dest=path.join(base,'cloudflare','dist');
await fs.mkdir(dest,{recursive:true});
for(const item of await fs.readdir(base,{withFileTypes:true})){
 if(item.isFile() && /\.(html|css|js|mjs|jpg|jpeg|png|webp|ico|svg)$/i.test(item.name))await fs.copyFile(path.join(base,item.name),path.join(dest,item.name));
 if(item.isDirectory()&&item.name==='images')await fs.cp(path.join(base,'images'),path.join(dest,'images'),{recursive:true});
}
await fs.writeFile(path.join(dest,'_headers'),'/*\n  X-Robots-Tag: noindex, nofollow\n');
await fs.writeFile(path.join(dest,'robots.txt'),'User-agent: *\nDisallow: /\n');
console.log('Built preview static assets:',dest);
