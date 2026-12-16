// Node 20+. Reference images are not licensed by this script.
// Default --check: verify 19 local JPEG files. --download: only for approved use.
import { readFile, writeFile, mkdir, rename, unlink } from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
const dir = path.dirname(fileURLToPath(import.meta.url));
const products = JSON.parse(await readFile(path.join(dir, 'christmas-products.json'), 'utf8'));
const target = path.join(dir, 'public', 'images', 'christmas-2026');
const flags = process.argv.slice(2);
if (flags.some(x => !['--download','--check'].includes(x)) || flags.length > 1) { console.error('Usage: node download-christmas-assets.mjs [--check | --download]'); process.exit(2); }
const download = flags.includes('--download');
const permitted = ['ikea.com','hm.com','flyingtiger.com','next.co.uk','kindredgoods.us','mudpie.com','zarahome.com','static.zarahome.net','shopify.com','shopifycdn.com','shopifycdn.net','hmgroup.com'];
function allowed(u) { const url = new URL(u); return url.protocol==='https:' && !url.username && !url.password && permitted.some(d=>url.hostname===d||url.hostname.endsWith('.'+d)); }
async function request(u, accept) {
  for(let n=0;n<5;n++) {
    if(!allowed(u)) throw new Error('Unapproved host: '+new URL(u).hostname);
    const r=await fetch(u,{redirect:'manual',signal:AbortSignal.timeout(20000),headers:{Accept:accept,'User-Agent':'TheMuziHouse local academic demo asset helper'}});
    if([301,302,303,307,308].includes(r.status)){const location=r.headers.get('location'); if(!location)throw new Error('Redirect without location'); u=new URL(location,u).href; continue;}
    if(!r.ok)throw new Error('HTTP '+r.status); return {response:r,url:u};
  }
  throw new Error('Too many redirects');
}
function decode(s){return s.replace(/&amp;|&#38;|&#x26;/gi,'&').replace(/&quot;|&#34;/gi,'"').replace(/&#39;|&apos;/gi,"'");}
function metadata(html){const result={};for(const t of html.matchAll(/<meta\b[^>]*>/gi)){const attrs=Object.fromEntries([...t[0].matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)].map(m=>[m[1].toLowerCase(),decode(m[2]??m[3]??m[4])]));const k=attrs.property||attrs.name;if(k&&attrs.content&&!result[k.toLowerCase()])result[k.toLowerCase()]=attrs.content;}return result;}
function productImages(html){const found=[];function visit(o){if(!o||typeof o!=='object')return;if(Array.isArray(o)){o.forEach(visit);return;}if([o['@type']].flat().includes('Product')){for(const im of [o.image].flat()){const u=typeof im==='string'?im:im?.url||im?.contentUrl;if(u)found.push(u);}}if(o['@graph'])visit(o['@graph']);}
  for(const m of html.matchAll(/<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)){try{visit(JSON.parse(m[1]));}catch{}}
  return found;
}
function jpeg(b){if(b.length<1024||b[0]!==255||b[1]!==216||b[2]!==255||b.at(-2)!==255||b.at(-1)!==217)return false;let i=2;while(i+3<b.length){if(b[i++]!==255)break;while(b[i]===255)i++;const marker=b[i++];if(marker===0xda||marker===0xd9)break;const length=b.readUInt16BE(i);if(length<2||i+length>b.length)break;if([0xc0,0xc1,0xc2,0xc3,0xc5,0xc6,0xc7,0xc9,0xca,0xcb,0xcd,0xce,0xcf].includes(marker)&&length>=7)return b.readUInt16BE(i+3)>=160&&b.readUInt16BE(i+5)>=160;i+=length;}return false;}
async function limited(r,max){const reader=r.body.getReader();let chunks=[],len=0;try{for(;;){const {done,value}=await reader.read();if(done)break;len+=value.length;if(len>max)throw new Error('Response too large');chunks.push(Buffer.from(value));}}finally{await reader.cancel().catch(()=>{});}return Buffer.concat(chunks);}
async function fetchImage(u){const {response}=await request(u,'image/jpeg');const type=response.headers.get('content-type')||'';if(!type.startsWith('image/'))throw new Error('Not an image: '+type);const b=await limited(response,15*1024*1024);if(!jpeg(b))throw new Error('Not a valid JPEG >=160px; save as JPEG manually');return b;}
async function candidates(p){const {response,url}=await request(p.page,'text/html,application/xhtml+xml');if(!url.toLowerCase().includes(p.sourceKey.toLowerCase()))throw new Error('Product page redirected to a different item');const html=(await limited(response,15*1024*1024)).toString('utf8');const meta=metadata(html);const structured=productImages(html);if(!structured.length && meta['og:type']!=='product' && !meta['og:image'])throw new Error('No product image metadata');return [...new Set([...structured,meta['og:image:secure_url'],meta['og:image']].filter(Boolean).map(x=>new URL(x,url).href))].filter(allowed);}
await mkdir(target,{recursive:true});
let pass=0,fail=0;const hashes=new Set();const report=[];
for(const p of products){const file=path.join(target,p.id+'.jpg');let b,source='local';try{try{b=await readFile(file);}catch{}if(!b||!jpeg(b)){
  if(!download)throw new Error('Missing/invalid JPEG. See product reference page.');
  let errors=[];if(p.imageHint){try{b=await fetchImage(p.imageHint);source=p.imageHint;}catch(e){errors.push(e.message);}}
  if(!b||!jpeg(b)){for(const u of await candidates(p)){try{b=await fetchImage(u);source=u;break;}catch(e){errors.push(e.message);}}}
  if(!b||!jpeg(b))throw new Error(errors.at(-1)||'No usable JPEG from product page');
  const temp=file+'.part';try{await writeFile(temp,b);await rename(temp,file);}finally{await unlink(temp).catch(()=>{});}
}
const sha256=createHash('sha256').update(b).digest('hex');if(hashes.has(sha256))throw new Error('Duplicate photo bytes; verify actual product and replace manually');hashes.add(sha256);pass++;console.log('PASS | '+p.id+'.jpg | '+p.name);report.push({id:p.id,status:'PASS',sha256,source,page:p.page});
}catch(e){fail++;console.log('FAIL | '+p.id+'.jpg | '+e.message+'\n       '+p.page);report.push({id:p.id,status:'FAIL',error:e.message,page:p.page});}}
await writeFile(path.join(dir,'christmas-assets-report.json'),JSON.stringify(report,null,2));
console.log(`RESULT | PASS=${pass} FAIL=${fail}`);
console.log('PASS checks JPEG headers/dimensions and duplicate bytes, NOT product identity or image licensing. Visually inspect all 19 before SQL import.');
if(fail)process.exitCode=1;
