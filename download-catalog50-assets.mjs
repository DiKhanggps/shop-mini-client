// IKEA image assets, non-commercial demonstration only.
// Run from shop-mini-client: node download-catalog50-assets.mjs
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {createHash} from 'node:crypto';
const assets = [
  {
    "path": "images/chair/390.108.90.jpg",
    "file": "390.108.90.jpg",
    "sha": "ce14803ef02c21ac4fffe87a1b589323ec8e683b"
  },
  {
    "path": "images/dining table/101.762.87.jpg",
    "file": "101.762.87.jpg",
    "sha": "ce400f430cf5f03522a092cceeaed73c47c5b92b"
  },
  {
    "path": "images/objects/403.004.26.jpg",
    "file": "403.004.26.jpg",
    "sha": "75efafc6f216ef5668f79526bfcd7df6cd3a3a38"
  },
  {
    "path": "images/objects/002.919.28.jpg",
    "file": "002.919.28.jpg",
    "sha": "c7aa41b481384e49c3a682d88e69db5aada6415a"
  },
  {
    "path": "images/objects/001.590.14.jpg",
    "file": "001.590.14.jpg",
    "sha": "055b562d1515bf7e84c4a6f60655ed3bd015906b"
  },
  {
    "path": "images/objects/801.756.75.jpg",
    "file": "801.756.75.jpg",
    "sha": "d535d982681afa50eea6d1cde135df3aa24ac662"
  },
  {
    "path": "images/objects/102.797.23.jpg",
    "file": "102.797.23.jpg",
    "sha": "a9a77bb1694cb1c9ec7b22b0c8e74a53901e1111"
  },
  {
    "path": "images/objects/202.783.51.jpg",
    "file": "202.783.51.jpg",
    "sha": "3c261231fbcb44ee668b41fd4253bd6c43ffd049"
  },
  {
    "path": "images/objects/302.334.18.jpg",
    "file": "302.334.18.jpg",
    "sha": "73875632af738edc37e34a62e69c42baebd62b02"
  },
  {
    "path": "images/objects/102.525.73.jpg",
    "file": "102.525.73.jpg",
    "sha": "5cb0de287e5a68259b34bd854aa598271144f862"
  },
  {
    "path": "images/bed/002.500.46.jpg",
    "file": "002.500.46.jpg",
    "sha": "5cd0b23d62025d68ca82675a555ef692c0e8dbd5"
  },
  {
    "path": "images/dining table/402.825.59.jpg",
    "file": "402.825.59.jpg",
    "sha": "3c7f87ad50263a23810529e4756340c7c704626a"
  },
  {
    "path": "images/bed/202.312.26.jpg",
    "file": "202.312.26.jpg",
    "sha": "c99966c8120214c5f0ba3944e74ef7cb57b65b17"
  },
  {
    "path": "images/objects/601.315.93.jpg",
    "file": "601.315.93.jpg",
    "sha": "8530cdb62edd15a8ca4ae49ba6a066ffc0c79c50"
  },
  {
    "path": "images/objects/002.365.50.jpg",
    "file": "002.365.50.jpg",
    "sha": "72bcb9de6eb86ad5c3567755d01f949d8e57be3e"
  },
  {
    "path": "images/objects/001.592.26.jpg",
    "file": "001.592.26.jpg",
    "sha": "23e30339a538ed87031da4ae9d04db1972d69695"
  },
  {
    "path": "images/objects/103.130.53.jpg",
    "file": "103.130.53.jpg",
    "sha": "07e10616fb918af74622c5737aad85d0dbe600b4"
  },
  {
    "path": "images/objects/302.495.70.jpg",
    "file": "302.495.70.jpg",
    "sha": "1bc64477c66fb861864af40b0318f805b5488e52"
  },
  {
    "path": "images/objects/102.638.16.jpg",
    "file": "102.638.16.jpg",
    "sha": "2435447fa49a95b1b7786fcb8316243bddee77ad"
  },
  {
    "path": "images/objects/202.602.47.jpg",
    "file": "202.602.47.jpg",
    "sha": "86ec9bcd550c7f8c32cfd73e100c3bbd90901c20"
  },
  {
    "path": "images/objects/302.714.91.jpg",
    "file": "302.714.91.jpg",
    "sha": "9c7a5e1f543cbf4ef3460db482ee67cc024a84a3"
  },
  {
    "path": "images/objects/800.992.24.jpg",
    "file": "800.992.24.jpg",
    "sha": "b7876cafd4703d07c284aa975e76d0aa0c682f4e"
  },
  {
    "path": "images/objects/002.806.37.jpg",
    "file": "002.806.37.jpg",
    "sha": "a5faf087e2a6f04105c46be143ae3d44339a9a7f"
  },
  {
    "path": "images/objects/001.696.59.jpg",
    "file": "001.696.59.jpg",
    "sha": "01c6645c97517fbec63c0ebcbc8fd5bf95ed9d3f"
  },
  {
    "path": "images/objects/602.165.49.jpg",
    "file": "602.165.49.jpg",
    "sha": "2b1e92b5e332efcd6f4fb3b08b81e2c4e67adc53"
  }
];
const root=resolve(process.argv[2] ?? '.');
const pkg=JSON.parse(await readFile(join(root,'package.json'),'utf8'));
if(!pkg.dependencies?.react && !pkg.devDependencies?.react) throw Error('Run in the React client directory.');
const dest=join(root,'public','images','ikea-demo-v2');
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
