// IKEA image assets, non-commercial demonstration only.
// Run from shop-mini-client: node download-look-assets.mjs
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {createHash} from 'node:crypto';
const assets = [
  {
    "path": "images/chair/490.904.81.jpg",
    "file": "490.904.81.jpg",
    "sha": "13c76fddcef67731f89fbf6478ec3fa5157897b9"
  },
  {
    "path": "images/objects/990.234.08.jpg",
    "file": "990.234.08.jpg",
    "sha": "7716ef83d4393365853644b79945b0cb91e45a2b"
  },
  {
    "path": "images/dining table/802.806.76.jpg",
    "file": "802.806.76.jpg",
    "sha": "2020695f68d060363730edaacc67d48f57949e9f"
  },
  {
    "path": "images/objects/102.911.31.jpg",
    "file": "102.911.31.jpg",
    "sha": "972596026033488594d93387311eb7dc955fb9ae"
  },
  {
    "path": "images/objects/702.836.75.jpg",
    "file": "702.836.75.jpg",
    "sha": "af75f937da19ff412894947162031c36c406cf7a"
  },
  {
    "path": "images/objects/602.143.43.jpg",
    "file": "602.143.43.jpg",
    "sha": "4370a3c9f8316b8e501f8f947958d95babd76252"
  },
  {
    "path": "images/chair/002.110.88.jpg",
    "file": "002.110.88.jpg",
    "sha": "c8d99af3c4255bf0217ec39ea3770339cd647c06"
  },
  {
    "path": "images/dining table/146.300.09.jpg",
    "file": "146.300.09.jpg",
    "sha": "b965f9f816ffec039c08ac142afd6b748575bb10"
  },
  {
    "path": "images/objects/500.894.05.jpg",
    "file": "500.894.05.jpg",
    "sha": "76a9b4bcbbe8348b310fddb1c36d9e16d7535e7c"
  },
  {
    "path": "images/objects/002.020.79.jpg",
    "file": "002.020.79.jpg",
    "sha": "462bb0c528eb4d0243e2c196432623a944264fdf"
  },
  {
    "path": "images/objects/600.989.75.jpg",
    "file": "600.989.75.jpg",
    "sha": "e864a073cde4f6fab39f6aa5a7a36c08da3dca5e"
  },
  {
    "path": "images/room_scenes/ikea-create-a-bright-and-calm-reading-corner-in-birch-and-white__1364308423975-s4.jpg",
    "file": "reading.jpg",
    "sha": "c27795b69ece07cd746a658d48cc0eb51657a030"
  },
  {
    "path": "images/room_scenes/ikea-the-simple-way-to-dine__1364308410298-s4.jpg",
    "file": "dining.jpg",
    "sha": "89ac930cb6668e994c9fc8af2ba2e962bc10dd9d"
  }
];
const root=resolve(process.argv[2] ?? '.');
const pkg=JSON.parse(await readFile(join(root,'package.json'),'utf8'));
if(!pkg.dependencies?.react && !pkg.devDependencies?.react) throw Error('Run in the React client directory.');
const dest=join(root,'public','images','ikea-demo');
await mkdir(dest,{recursive:true});
const hash=b=>createHash('sha1').update(`blob ${b.length}\0`).update(b).digest('hex');
let ok=0,failed=0;
for (const item of assets){
  const target=join(dest,item.file);
  try {
    let existing;
    try { existing=await readFile(target); } catch(e){if(e.code!=='ENOENT') throw e;}
    if(existing){if(hash(existing)!==item.sha) throw Error('Existing file differs; inspect before replacing.');}
    else {
      const url='https://raw.githubusercontent.com/IvonaTau/ikea/master/'+item.path.split('/').map(encodeURIComponent).join('/');
      const res=await fetch(url,{signal:AbortSignal.timeout(30000)});
      if(!res.ok) throw Error(`HTTP ${res.status} | ${url}`);
      const b=Buffer.from(await res.arrayBuffer());
      if(b[0]!==255 || b[1]!==216 || hash(b)!==item.sha) throw Error('Image or Git blob hash mismatch.');
      await writeFile(target,b,{flag:'wx'});
    }
    console.log('PASS | '+item.file);ok++;
  }catch(e){console.error('FAIL | '+item.file+' | '+e.message);failed++;}
}
console.log(`RESULT | PASS=${ok} FAIL=${failed}`);
if(failed) process.exitCode=1;
