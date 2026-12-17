import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { constrain, info, elevation } from './design.ts';
import { expandedModel } from './expandedModels.js';

function disposeTree(root) {
  const materials = new Set(), geometries = new Set(), textures = new Set();
  root.traverse(o=>{if(o.geometry) geometries.add(o.geometry); if(o.material) for(const m of [].concat(o.material)) materials.add(m);});
  for(const m of materials){for(const v of Object.values(m)) if(v?.isTexture) textures.add(v); m.dispose();}
  for(const g of geometries) g.dispose(); for(const t of textures) t.dispose();
}
const mat=(color,roughness=.65,metalness=0,extra={})=>new T.MeshStandardMaterial({color,roughness,metalness,...extra});
function mesh(group,geo,material,x,y,z){const m=new T.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;group.add(m);return m;}
function box(g,w,h,d,m,x,y,z,r=0){return mesh(g,r?new RoundedBoxGeometry(w,h,d,3,Math.min(r,w/2,h/2,d/2)):new T.BoxGeometry(w,h,d),m,x,y,z);}
function cylinder(g,rt,rb,h,m,x,y,z,n=24){return mesh(g,new T.CylinderGeometry(rt,rb,h,n),m,x,y,z);}
function ball(g,sx,sy,sz,m,x,y,z){const o=mesh(g,new T.SphereGeometry(1,20,12),m,x,y,z);o.scale.set(sx,sy,sz);return o;}
function legs(g,w,d,h,m,y=h/2){for(const x of [-w/2+.09,w/2-.09])for(const z of [-d/2+.09,d/2-.09]) cylinder(g,.033,.025,h,m,x,y,z);}
function grain(floor,w,d){
  const c=document.createElement('canvas');c.width=c.height=512;const ctx=c.getContext('2d');
  let seed=723;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const wood=floor==='oak'||floor==='walnut';const base=floor==='walnut'?[112,81,56]:floor==='oak'?[199,163,119]:floor==='tile'?[213,207,194]:[157,157,151];
  for(let y=0;y<512;y+=64){for(let x=0;x<512;x+=wood?256:128){const delta=(rand()-.5)*18;ctx.fillStyle=`rgb(${base.map(v=>Math.round(v+delta)).join(',')})`;ctx.fillRect(x,y,wood?256:128,64);if(wood||floor==='tile'){ctx.strokeStyle=wood?'#69503e55':'#a6a29a';ctx.lineWidth=1.5;ctx.strokeRect(x,y,wood?256:128,64);}}}
  if(wood){for(let i=0;i<2200;i++){let x=rand()*512,y=rand()*512;ctx.strokeStyle=`rgba(75,45,23,${rand()*.1})`;ctx.beginPath();ctx.moveTo(x,y);ctx.bezierCurveTo(x+30,y+rand()*3,x+60,y-rand()*3,x+100,y);ctx.stroke();}}else{for(let i=0;i<16000;i++){ctx.fillStyle=`rgba(70,65,60,${rand()*.10})`;ctx.fillRect(rand()*512,rand()*512,1,1);}}
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(w/2,d/1.5);map.anisotropy=4;return map;
}
export function furniture(item, height=2.8){
  const g=new T.Group();g.userData.itemId=item.id;g.userData.kind=item.kind;g.userData.color=item.color;
  const {w,d,h}=info(item.kind);const main=mat(item.color,item.kind==='rug'?.96:.68), wood=mat('#aa8055',.62), dark=mat('#55483b',.58), white=mat('#f5eee2',.84);
  switch(item.kind){
    case 'sofa': case 'chair': {
      const sw=w-.26; legs(g,w,d,.18,wood);box(g,w,.20,d,main,0,.27,0,.07);
      box(g,sw,.17,d-.25,main,0,.445,.065,.08);box(g,sw,.40,.22,main,0,.65,-d/2+.14,.09);
      for(const x of [-w/2+.075,w/2-.075])box(g,.15,.37,d-.035,main,x,.46,0,.065);
      const n=item.kind==='sofa'?2:1;for(let i=0;i<n;i++){const x=(i-(n-1)/2)*sw/n;box(g,sw/n-.025,.30,.16,white,x,.66,-d/2+.28,.075);}
      if(n===2){const pillow=box(g,.34,.35,.13,mat('#a17d63',.88),-.66,.70,-.18,.07);pillow.rotation.z=.22;}
      break;
    }
    case 'coffee': {box(g,w,.075,d,main,0,h-.04,0,.035);legs(g,w,d,h-.075,wood);break;}
    case 'rug': {const o=box(g,w,.018,d,main,0,.014,0,.008);o.castShadow=false;for(let x=-w/2+.07;x<w/2-.03;x+=.065){box(g,.014,.008,.055,main,x,.014,d/2-.0275);box(g,.014,.008,.055,main,x,.014,-d/2+.0275);}break;}
    case 'plant': {cylinder(g,.19,.13,.28,main,0,.14,0);cylinder(g,.16,.16,.015,dark,0,.285,0);cylinder(g,.016,.023,.70,wood,0,.60,0);const leaf=mat('#456b46',.77);for(let i=0;i<11;i++){const a=i*2.399, y=.48+i*.052;const l=ball(g,.15,.045,.085,leaf,Math.cos(a)*.15,y,Math.sin(a)*.15);l.rotation.y=-a;l.rotation.z=(i%2?.35:-.35);}ball(g,.09,.15,.10,leaf,0,1.05,0);break;}
    case 'lamp': {const metal=mat('#8c6a45',.32,.75);cylinder(g,.21,.22,.045,metal,0,.023,0);cylinder(g,.016,.016,1.30,metal,0,.68,0);cylinder(g,.15,.23,.31,main,0,1.38,0,40);ball(g,.06,.06,.06,mat('#fff0cb',.45,0,{emissive:'#ffd29b',emissiveIntensity:.6}),0,1.23,0);break;}
    case 'bed': {legs(g,w,d,.13,wood);box(g,w,.20,d,wood,0,.23,0,.04);box(g,w-.07,.23,d-.09,white,0,.44,0,.07);box(g,w,.85,.11,main,0,.49,-d/2+.055,.04);box(g,w-.06,.12,d*.63,main,0,.59,d*.16,.04);for(const x of [-w*.24,w*.24])box(g,w*.40,.13,.40,white,x,.63,-d*.30,.06);break;}
    case 'cabinet': {legs(g,w,d,.13,wood);box(g,w,h-.13,d,main,0,(h+.13)/2,0,.015);for(let i=0;i<3;i++){const x=(i-1)*w/3;box(g,w/3-.017,h-.21,.028,main,x,(h+.13)/2,d/2+.005,.012);box(g,.11,.014,.035,dark,x,h-.16,d/2+.026,.005);}break;}
    case 'desk': {box(g,w,.05,d,main,0,h-.025,0,.012);legs(g,w,d,h-.05,wood);box(g,.34,.16,d-.05,main,w*.28,h-.13,0,.012);box(g,.10,.015,.035,dark,w*.28,h-.13,d/2,.004);break;}
    case 'shelf': {for(const x of [-w/2+.025,w/2-.025])box(g,.05,h,d,main,x,h/2,0);for(let i=0;i<5;i++)box(g,w,.045,d,main,0,.035+i*(h-.07)/4,0);box(g,w,h,.028,main,0,h/2,-d/2);for(let i=0;i<8;i++){const b=mat(['#c4b295','#725647','#d8c8b1','#727c67'][i%4],.85);box(g,.065,.23+(i%3)*.03,.18,b,-w/2+.12+(i%4)*.073,.15+Math.floor(i/4)*.395,.02);}break;}
    default: expandedModel(item.kind,g,w,d,h,main,wood,dark,white,{mat,box,cylinder,ball,legs,mesh,T});
  }
  // Materials created for branches but never attached should not leak.
  for(const m of [main,wood,dark,white]){let used=false;g.traverse(o=>{if(o.material===m)used=true;});if(!used)m.dispose();}
  g.position.set(item.x,elevation(item.kind,height),item.z);g.rotation.y=item.angle*Math.PI/180;return g;
}
export function createScene(host,callbacks){
  const renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.6));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.92;
  const canvas=renderer.domElement;canvas.setAttribute('aria-label','Không gian thiết kế nội thất 3D');canvas.style.touchAction='none';host.appendChild(canvas);
  const scene=new T.Scene();scene.background=new T.Color('#e9e6df');
  let envMap=null;const pmrem=new T.PMREMGenerator(renderer);const env=new RoomEnvironment();try{envMap=pmrem.fromScene(env,.04);scene.environment=envMap.texture;scene.environmentIntensity=.75;}catch(error){console.warn("Studio environment lighting unavailable",error);}finally{env.dispose();pmrem.dispose();}
  const cam=new T.PerspectiveCamera(44,1,.05,100);const top=new T.OrthographicCamera(-4,4,4,-4,.05,100);let mode='3d',camera=cam, design=null, selected=null, gridOn=false, night=false;
  const controls=new OrbitControls(cam,canvas);controls.enableDamping=true;controls.dampingFactor=.09;controls.maxPolarAngle=Math.PI/2-.035;controls.minDistance=2;controls.maxDistance=48;controls.target.set(0,.65,0);
  const hemi=new T.HemisphereLight('#fff5e8','#aaa69d',.85);scene.add(hemi);const sun=new T.DirectionalLight('#fff4df',1.85);sun.position.set(5,8,4);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);sun.shadow.camera.left=-9;sun.shadow.camera.right=9;sun.shadow.camera.top=9;sun.shadow.camera.bottom=-9;sun.shadow.camera.near=.1;sun.shadow.camera.far=30;sun.shadow.normalBias=.025;sun.shadow.bias=-.00015;scene.add(sun);
  const fill=new T.DirectionalLight('#dceaff',.65);fill.position.set(-5,4,-3);scene.add(fill);
  let room=new T.Group(), objects=new T.Group(), grid=null, walls=[], helper=null, first=true;scene.add(room,objects);
  function clearHelper(){if(helper){scene.remove(helper);helper.geometry.dispose();helper.material.dispose();helper=null;}}
  function selection(id){selected=id;clearHelper();const object=objects.children.find(o=>o.userData.itemId===id);if(object){helper=new T.BoxHelper(object,0x790b13);scene.add(helper);}}
  function resize(){const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight);renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();const span=design?Math.max(design.depth+1,(design.width+1)/(w/h)):7;top.left=-span*w/h/2;top.right=span*w/h/2;top.top=span/2;top.bottom=-span/2;top.updateProjectionMatrix();}
  function fit(){if(!design)return;const size=Math.max(design.width,design.depth);const distance=size*(cam.aspect<1?1.8/cam.aspect:1.36);cam.position.set(distance*.84,distance*.75,distance*.97);controls.target.set(0,.6,0);controls.update();top.position.set(0,18,0);top.up.set(0,0,-1);top.lookAt(0,0,0);top.zoom=1;resize();}
  function update(next){
    const rebuildRoom=!design||['width','depth','height','wall','floor'].some(key=>design[key]!==next[key]);
    design=next;if(drag&&canvas.hasPointerCapture(drag.id))canvas.releasePointerCapture(drag.id);drag=null;controls.enabled=mode==='3d';clearHelper();const {width:w,depth:d,height:h}=next;
    if(rebuildRoom){scene.remove(room);disposeTree(room);room=new T.Group();scene.add(room);
    const floorMap=grain(next.floor,w,d);const fm=mat('#ffffff',next.floor==='tile'?.42:.78,0,{map:floorMap,bumpMap:floorMap,bumpScale:.018});const floor=mesh(room,new T.PlaneGeometry(w,d),fm,0,0,0);floor.rotation.x=-Math.PI/2;floor.castShadow=false;
    box(room,w+.18,.16,d+.18,mat('#b1a394',.92),0,-.09,0);
    const wallMat=mat(next.wall,.91),trim=mat('#f8f4eb',.76);const back=new T.Group(),left=new T.Group();room.add(back,left);
    // Open front and right for a dollhouse view. Back wall has a genuine window aperture.
    const ww=Math.min(1.8,w*.36),cx=-w*.19,winBottom=.92,winTop=Math.min(h-.28,2.18),z=-d/2-.06;
    const l=cx-ww/2+w/2,r=w/2-cx-ww/2;
    box(back,l,h,.12,wallMat,-w/2+l/2,h/2,z);box(back,r,h,.12,wallMat,w/2-r/2,h/2,z);box(back,ww,winBottom,.12,wallMat,cx,winBottom/2,z);box(back,ww,h-winTop,.12,wallMat,cx,(h+winTop)/2,z);
    const cy=(winTop+winBottom)/2,wh=winTop-winBottom;
    for(const x of [cx-ww/2,cx,cx+ww/2])box(back,.045,wh+.06,.17,trim,x,cy,z);
    for(const y of [winBottom,winTop])box(back,ww+.06,.05,.17,trim,cx,y,z);
    const glass=box(back,ww-.05,wh-.05,.018,mat('#dae7e4',.15,0,{transparent:true,opacity:.17,depthWrite:false}),cx,cy,z);glass.castShadow=false;
    box(back,w,.095,.04,trim,0,.05,-d/2+.02);box(left,.12,h,d,wallMat,-w/2-.06,h/2,0);box(left,.04,.095,d,trim,-w/2+.02,.05,0);walls=[back,left];
    const vertices=[];for(let x=-Math.floor(w*2)/4;x<=w/2;x+=.25)vertices.push(x,.026,-d/2,x,.026,d/2);for(let zz=-Math.floor(d*2)/4;zz<=d/2;zz+=.25)vertices.push(-w/2,.026,zz,w/2,.026,zz);const gridGeo=new T.BufferGeometry();gridGeo.setAttribute("position",new T.Float32BufferAttribute(vertices,3));grid=new T.LineSegments(gridGeo,new T.LineBasicMaterial({color:0x9d958a,transparent:true,opacity:.6}));grid.visible=gridOn;room.add(grid);
    }
    // Reuse unchanged meshes when moving or selecting objects; dispose removed/recolored meshes.
    const existing=new Map(objects.children.map(o=>[o.userData.itemId,o]));
    for(const item of next.items){let obj=existing.get(item.id);existing.delete(item.id);if(obj&&(obj.userData.kind!==item.kind||obj.userData.color!==item.color)){objects.remove(obj);disposeTree(obj);obj=null;}if(!obj){obj=furniture(item,h);objects.add(obj);}obj.position.set(item.x,elevation(item.kind,h),item.z);obj.rotation.y=item.angle*Math.PI/180;}
    for(const obj of existing.values()){objects.remove(obj);disposeTree(obj);}
    selection(selected);if(rebuildRoom)resize();if(first){fit();first=false;}
  }
  const ray=new T.Raycaster(),pointer=new T.Vector2(),plane=new T.Plane(new T.Vector3(0,1,0),0);let drag=null;
  function cast(e){const rect=canvas.getBoundingClientRect();pointer.set((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);ray.setFromCamera(pointer,camera);}
  function down(e){if(e.button!==0||!e.isPrimary||!design)return;cast(e);const hits=ray.intersectObjects(objects.children,true);if(!hits.length){callbacks.select(null);return;}let obj=hits[0].object;while(obj.parent&&obj.parent!==objects)obj=obj.parent;const item=design.items.find(i=>i.id===obj.userData.itemId);if(!item)return;callbacks.select(item.id);const p=ray.ray.intersectPlane(plane,new T.Vector3());if(!p)return;drag={obj,item,offsetX:item.x-p.x,offsetZ:item.z-p.z,id:e.pointerId,startX:e.clientX,startY:e.clientY};controls.enabled=false;e.stopImmediatePropagation();canvas.setPointerCapture(e.pointerId);canvas.style.cursor='grabbing';}
  function move(e){if(!drag||drag.id!==e.pointerId||!design)return;cast(e);const p=ray.ray.intersectPlane(plane,new T.Vector3());if(!p)return;const step=gridOn?.25:.01;const next=constrain({...drag.item,x:Math.round((p.x+drag.offsetX)/step)*step,z:Math.round((p.z+drag.offsetZ)/step)*step},design);drag.obj.position.set(next.x,elevation(next.kind,design.height),next.z);helper?.update();}
  function end(e){if(!drag||drag.id!==e.pointerId)return;const {obj,item,startX,startY}=drag;drag=null;controls.enabled=mode==='3d';canvas.style.cursor='grab';if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId);if(e.type==='pointercancel'){obj.position.set(item.x,elevation(item.kind,design.height),item.z);return;}if(Math.hypot(e.clientX-startX,e.clientY-startY)>3)callbacks.move(item.id,obj.position.x,obj.position.z);else obj.position.set(item.x,elevation(item.kind,design.height),item.z);}
  canvas.addEventListener('pointerdown',down,true);canvas.addEventListener('pointermove',move,true);canvas.addEventListener('pointerup',end,true);canvas.addEventListener('pointercancel',end,true);canvas.style.cursor='grab';
  const ro=new ResizeObserver(resize);ro.observe(host);resize();let raf=0,stopped=false;
  function render(){if(mode==='3d'&&!drag)controls.update();walls[0]&&(walls[0].visible=mode==='3d'&&cam.position.z> -design.depth/2);walls[1]&&(walls[1].visible=mode==='3d'&&cam.position.x> -design.width/2);helper?.update();renderer.render(scene,camera);}
  function tick(){if(stopped)return;raf=requestAnimationFrame(tick);render();}tick();
  function lost(e){e.preventDefault();stopped=true;cancelAnimationFrame(raf);callbacks.error('WebGL bị mất kết nối. Hãy tải lại Studio.');}canvas.addEventListener('webglcontextlost',lost);
  return { update, selection, fit, setView(v){mode=v;camera=v==='top'?top:cam;controls.enabled=v==='3d';resize();},setGrid(v){gridOn=v;if(grid)grid.visible=v;},setNight(v){night=v;sun.intensity=night?.25:1.85;hemi.intensity=night?.6:.85;fill.intensity=night?.38:.65;scene.environmentIntensity=night?.30:.75;renderer.toneMappingExposure=night?.85:.92;},zoom(f){if(mode==='top'){top.zoom=T.MathUtils.clamp(top.zoom*f,.5,3);top.updateProjectionMatrix();}else{const offset=cam.position.clone().sub(controls.target);offset.setLength(T.MathUtils.clamp(offset.length()/f,controls.minDistance,controls.maxDistance));cam.position.copy(controls.target).add(offset);controls.update();}},capture(){render();return canvas.toDataURL('image/png');},dispose(){stopped=true;cancelAnimationFrame(raf);ro.disconnect();controls.dispose();clearHelper();disposeTree(room);disposeTree(objects);envMap?.dispose();sun.shadow.dispose();canvas.removeEventListener('pointerdown',down,true);canvas.removeEventListener('pointermove',move,true);canvas.removeEventListener('pointerup',end,true);canvas.removeEventListener('pointercancel',end,true);canvas.removeEventListener('webglcontextlost',lost);renderer.dispose();canvas.remove();}};
}
