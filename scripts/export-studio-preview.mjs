// Export projected triangle data for the offline thumbnail renderer.
import * as T from 'three';
import {catalog} from '../src/studio/design.ts';
import {furniture} from '../src/studio/scene.js';
import {writeFileSync,mkdirSync} from 'node:fs';
const out=process.argv[2]||'preview-data';mkdirSync(out,{recursive:true});
const view=new T.Vector3(3,2.2,4).normalize(), right=new T.Vector3().crossVectors(new T.Vector3(0,1,0),view).normalize(), up=new T.Vector3().crossVectors(view,right).normalize(), light=new T.Vector3(-.5,1,.8).normalize();
for(const c of catalog){const g=furniture({id:c.kind,kind:c.kind,x:0,z:0,angle:0,color:c.color});g.position.y=0;g.updateMatrixWorld(true);const triangles=[];const bounds=new T.Box3().setFromObject(g);const center=bounds.getCenter(new T.Vector3());
 g.traverse(o=>{if(!o.isMesh)return;const pos=o.geometry.attributes.position,idx=o.geometry.index,m=o.material;const count=idx?idx.count:pos.count;for(let j=0;j<count;j+=3){const v=[0,1,2].map(k=>new T.Vector3().fromBufferAttribute(pos,idx?idx.getX(j+k):j+k).applyMatrix4(o.matrixWorld).sub(center));const normal=new T.Vector3().subVectors(v[1],v[0]).cross(new T.Vector3().subVectors(v[2],v[0])).normalize();if(normal.dot(view)<=0)continue;const shade=.58+.42*Math.max(0,normal.dot(light));const color=m.color.clone().multiplyScalar(shade).getHexString();triangles.push([v.map(p=>[p.dot(right),p.dot(up)]),v.reduce((a,p)=>a+p.dot(view),0)/3,color,m.opacity]);}});
 triangles.sort((a,b)=>a[1]-b[1]);writeFileSync(`${out}/${c.kind}.json`,JSON.stringify(triangles));}
