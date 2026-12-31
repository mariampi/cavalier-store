import http from 'node:http';import fs from 'node:fs/promises';import path from 'node:path';import {fileURLToPath} from 'node:url';import worker from './worker.mjs';
const root=path.join(path.dirname(fileURLToPath(import.meta.url)),'dist');const events=[];const contentTypes={'.html':'text/html','.css':'text/css','.mjs':'text/javascript','.js':'text/javascript','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml'};
http.createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,'http://127.0.0.1:4175');
  if(url.pathname==='/_test/events'){res.writeHead(200,{'Content-Type':'application/json'});res.end(JSON.stringify(events));return;}
  if(url.pathname==='/_analytics/event'){const buf=[];for await(const chunk of req)buf.push(chunk);const h=new Headers();for(const [k,v] of Object.entries(req.headers))if(typeof v==='string')h.set(k,v);const request=new Request(url,{method:req.method,headers:h,...(req.method==='POST'?{body:Buffer.concat(buf)}:{})});const response=await worker.fetch(request,{ENVIRONMENT:'preview',CANDY_EVENTS:{writeDataPoint:x=>events.push(x)}});res.writeHead(response.status,Object.fromEntries(response.headers));res.end();return;}
  const pathname=decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname);const file=path.resolve(root,'.'+pathname);if(!file.startsWith(root+path.sep)){res.writeHead(403);res.end();return;}
  const content=await fs.readFile(file);res.writeHead(200,{'Content-Type':contentTypes[path.extname(file)]||'application/octet-stream','X-Robots-Tag':'noindex, nofollow'});res.end(content);
 }catch{res.writeHead(404);res.end('Not found');}
}).listen(4175,'127.0.0.1',()=>console.log('Preview running on http://127.0.0.1:4175'));