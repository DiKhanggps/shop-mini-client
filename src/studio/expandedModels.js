// Original procedural furniture, built with Three.js primitives and PBR materials.
export function expandedModel(kind,g,w,d,h,main,wood,dark,white,{mat,box,cylinder,ball,legs,mesh,T}){
 const metal=mat('#747b7c',.33,.72), black=mat('#25282a',.72), glass=mat('#b9d5d9',.12,.25,{transparent:true,opacity:.32,depthWrite:false}), screen=mat('#283a45',.26,.25), ceramic=mat('#e8e6e0',.23), light=mat('#fff0cc',.35,0,{emissive:'#ffd19a',emissiveIntensity:.45});
 const B=(a,b,c,m,x=0,y=b/2,z=0,r=.015)=>box(g,a,b,c,m,x,y,z,r), C=(a,b,c,m,x=0,y=c/2,z=0)=>cylinder(g,a,b,c,m,x,y,z), S=(a,b,c,m,x=0,y=b,z=0)=>ball(g,a,b,c,m,x,y,z);
 const table=(round=false)=>{if(round){C(w/2,w/2,.075,main,0,h-.038);C(.085,.11,h-.10,wood);C(w*.34,w*.34,.055,wood);}else{B(w,.075,d,main,0,h-.038);legs(g,w,d,h-.075,wood);}};
 const drawers=(n)=>{B(w,h-.08,d,main,0,(h+.08)/2);for(let i=0;i<n;i++){let y=.08+(i+.5)*(h-.08)/n;B(w-.035,(h-.08)/n-.025,.035,main,0,y,d/2);B(w*.27,.018,.035,metal,0,y,d/2+.025);}};
 const doors=(n)=>{B(w,h-.09,d,main,0,(h+.09)/2);for(let i=0;i<n;i++){let x=(i-(n-1)/2)*w/n;B(w/n-.022,h-.13,.028,main,x,(h+.09)/2,d/2);B(.018,.17,.035,metal,x+w/n*.32,h*.55,d/2+.022);}};
 const bedAt=(y)=>{B(w,.18,d,wood,0,y+.09);B(w-.06,.19,d-.08,white,0,y+.275);B(w-.06,.10,d*.64,main,0,y+.42,d*.15,.04);B(w*.75,.12,.39,white,0,y+.42,-d*.32,.04);};
 const faucet=(x=0,y=.9,z=-.15)=>{C(.021,.025,.19,metal,x,y+.095,z);const sp=C(.019,.019,.16,metal,x,y+.18,z+.07);sp.rotation.x=Math.PI/2;};
 const seat=(sw,sd,y)=>B(sw,.09,sd,main,0,y,0,.035);
 const screenAt=(sw,sh,x,y,z)=>{B(sw,sh,.045,black,x,y,z,.012);B(sw-.035,sh-.04,.006,screen,x,y,z+.026,.002);};
 const ring=(radius,tube,m,x,y,z,rx=Math.PI/2)=>{const o=mesh(g,new T.TorusGeometry(radius,tube,10,32),m,x,y,z);o.rotation.x=rx;return o;};
 switch(kind){
 case 'sofa3': case 'sectional': {const L=kind==='sectional',sd=L?.88:d,baseZ=L?-d/2+sd/2:0;B(w,.22,sd,main,0,.28,baseZ,.07);B(w-.28,.16,sd-.22,main,0,.46,baseZ+.07,.07);B(w,.40,.22,main,0,.68,baseZ-sd/2+.12,.08);for(const x of [-w/2+.075,w/2-.075])B(.15,.38,sd,main,x,.48,baseZ,.055);for(let i=0;i<3;i++){let x=(i-1)*(w-.32)/3;B((w-.32)/3-.025,.30,.17,main,x,.69,baseZ-sd/2+.26,.07);for(const z of [-sd/2+.09,sd/2-.09])C(.035,.025,.17,wood,x,.085,baseZ+z);}if(L){B(.86,.22,d-sd,main,-w/2+.43,.28,sd/2,.06);B(.78,.16,d-sd,main,-w/2+.43,.46,sd/2,.06);for(const x of [-w/2+.09,-w/2+.75])C(.035,.025,.17,wood,x,.085,d/2-.09);}break;}
 case 'ottoman': C(w/2*.9,w/2*.9,.35,main,0,.24);C(w*.35,w*.35,.07,wood);ring(w*.43,.012,wood,0,.085,0);break;
 case 'roundCoffee': case 'roundDining': table(true);break;
 case 'diningTable':table();break;
 case 'tvStand': B(w,.06,d,wood,0,h-.03);B(w,.06,d,wood,0,.15);for(const x of [-w/2+.035,0,w/2-.035])B(.07,h-.16,d,main,x,(h+.13)/2);B(w*.45,h-.20,.04,main,-w*.25,h*.52,d/2);B(.12,.018,.03,metal,-w*.25,h*.52,d/2+.03);legs(g,w,d,.13,wood);break;
 case 'tv': screenAt(w,h-.12,0,h*.56,-.04);B(.14,.13,.08,metal,0,.10);B(w*.56,.035,d,black);break;
 case 'singleBed': legs(g,w,d,.13,wood);bedAt(.13);B(w,.88,.10,main,0,.49,-d/2+.055);break;
 case 'bunkBed': bedAt(.15);bedAt(1.24);for(const x of [-w/2+.045,w/2-.045])for(const z of [-d/2+.045,d/2-.045])B(.09,h,.09,wood,x,h/2,z);for(const z of [-d/2+.045,d/2-.045])B(w,.12,.08,wood,0,h-.08,z);B(.06,.13,d,wood,-w/2+.04,h-.08);for(const z of [.3,.70])B(.055,1.4,.055,wood,w/2-.045,.70,z);for(let i=1;i<=5;i++)B(.055,.055,.4,wood,w/2-.045,i*.25,.5);break;
 case 'nightstand':drawers(2);break;case 'dresser':drawers(4);break;case 'filing':drawers(4);break;
 case 'wardrobe2':doors(2);break;case 'wardrobe3':doors(3);break;
 case 'vanity': B(w,.07,d,main,0,.75);legs(g,w,d,.71,wood);B(w*.8,.13,d,main,0,.65);B(w*.22,.02,.035,metal,0,.65,d/2+.02);B(.66,.66,.06,wood,0,1.10,-d/2+.04);B(.60,.60,.012,metal,0,1.10,-d/2+.08);break;
 case 'cornerDesk': {const a=.58;B(w,.07,a,main,0,h-.035,-d/2+a/2);B(a,.07,d-a,main,-w/2+a/2,h-.035,a/2);for(const [x,z] of [[-w/2+.09,-d/2+.09],[w/2-.09,-d/2+.09],[w/2-.09,-d/2+a-.09],[-w/2+.09,d/2-.09],[-w/2+a-.09,d/2-.09]])C(.035,.025,h-.07,metal,x,(h-.07)/2,z);break;}
 case 'officeChair':case 'gamingChair':{const gaming=kind==='gamingChair';C(.045,.06,.39,metal,0,.23);for(let i=0;i<5;i++){let a=i*2*Math.PI/5,x=Math.sin(a)*.23,z=Math.cos(a)*.23;let o=B(.045,.05,.27,black,x*.55,.075,z*.55);o.rotation.y=a;S(.042,.045,.042,black,x,.045,z);}seat(w*.74,d*.69,.48);B(w*.70,h-.55,.13,main,0,(h+.49)/2,-d*.32,.06);if(gaming){for(const x of [-w*.29,w*.29])B(.095,h-.62,.19,black,x,(h+.51)/2,-d*.28,.04);B(.22,.16,.12,black,0,h-.17,-d*.22,.04);}for(const x of [-w*.42,w*.42]){B(.045,.20,.055,metal,x,.61);B(.09,.05,d*.47,black,x,.73);}break;}
 case 'desktop':screenAt(w*.68,h*.58,-w*.12,h*.64,-d*.18);B(.05,.18,.05,metal,-w*.12,.18,-d*.18);B(.22,.025,.17,black,-w*.12,.015,-d*.18);B(.15,h*.9,d*.75,black,w*.37,h*.45);for(let i=0;i<3;i++)B(.10,.01,.008,metal,w*.37,h*.7-i*.03,d*.38);B(w*.62,.024,.13,black,-w*.12,.012,d*.32);break;
 case 'laptop':B(w,.022,d,main);B(w*.91,.008,d*.55,black,0,.025,.02);{let lid=B(w,.205,.018,main,0,.117,-d/2+.015);lid.rotation.x=-.13;let panel=B(w*.91,.18,.008,screen,0,.117,-d/2+.028);panel.rotation.x=-.13;}break;
 case 'diningChair': legs(g,w,d,.43,wood);seat(w,d,.46);for(const x of [-w/2+.04,w/2-.04])B(.045,.44,.045,wood,x,.65,-d/2+.045);B(w,.18,.065,main,0,h-.09,-d/2+.04);break;
 case 'barStool': C(.038,.055,.73,metal,0,.40);C(w*.44,w*.44,.055,metal);ring(w*.42,.016,metal,0,.28,0);C(w/2,w/2,.10,main,0,.78);B(w*.78,.16,.055,main,0,.9,-d*.38);break;
 case 'kitchenCabinet':case 'island':case 'sink':{B(w,.08,d,main,0,.06);const bodyH=kind==='sink'?h-.25:h-.12;B(w,bodyH,d-.035,main,0,.05+bodyH/2);const n=kind==='sink'?2:3;for(let i=0;i<n;i++){let x=(i-(n-1)/2)*w/n;B(w/n-.025,bodyH-.06,.035,main,x,.05+bodyH/2,d/2-.01);B(.16,.018,.035,metal,x,bodyH-.04,d/2+.02);}const top=kind==='sink'?h-.20:h-.025;B(w,.05,d,white,0,top);if(kind==='sink'){B(w*.63,.018,d*.65,metal,0,top+.03);B(w*.49,.01,d*.46,dark,0,top+.042);faucet(0,top-.01,-d*.36);}if(kind==='island')B(w,.08,d,wood,0,h-.045);break;}
 case 'fridge':B(w,h,d,main,0,h/2,0,.04);for(const [y,hh] of [[h*.19,h*.36],[h*.68,h*.59]]){B(w-.025,hh,.045,main,0,y,d/2);B(.025,hh*.55,.05,metal,-w*.37,y,d/2+.03);}B(.18,.065,.012,screen,w*.16,h*.75,d/2+.025);break;
 case 'bathtub':{const r=.10;B(w,.15,d,main,0,.12,0,.07);for(const x of [-w/2+r/2,w/2-r/2])B(r,.42,d,ceramic,x,.34,0,.045);for(const z of [-d/2+r/2,d/2-r/2])B(w-.12,.42,r,ceramic,0,.34,z,.045);B(w-.16,.025,d-.15,white,0,.20,0,.045);faucet(w*.34,.54,-d*.35);break;}
 case 'toilet':B(.32,.38,.34,ceramic,0,.22,.07,.09);S(w*.48,.16,.27,ceramic,0,.37,.08);S(w*.38,.04,.20,dark,0,.49,.10);ring(.17,.032,ceramic,0,.50,.10);B(w,.43,.23,main,0,.60,-d/2+.12,.05);B(.10,.015,.06,metal,0,.82,-d/2+.12);break;
 case 'bathVanity': B(w,.69,d,main,0,.39);B(w,.04,d,white,0,.76);B(w*.68,.13,d*.72,ceramic,0,.84,0,.04);S(w*.27,.015,d*.26,dark,0,.91,0);faucet(0,.80,-d*.37);for(const x of [-w*.24,w*.24])B(.13,.016,.03,metal,x,.56,d/2+.02);break;
 case 'shower':B(w,.10,d,ceramic,0,.05);for(const x of [-w/2+.02,w/2-.02])for(const z of [-d/2+.02,d/2-.02])B(.035,h-.10,.035,metal,x,(h+.10)/2,z);B(.012,h-.15,d,glass,-w/2+.035,(h+.10)/2);B(w,h-.15,.012,glass,0,(h+.10)/2,-d/2+.035);B(w*.55,h-.15,.012,glass,-w*.22,(h+.10)/2,d/2-.035);B(.035,.24,.035,metal,.04,h*.52,d/2);C(.02,.02,.9,metal,w*.28,1.45,-d*.38);C(.12,.12,.04,metal,w*.28,1.88,-d*.26);break;
 case 'washer':B(w,h,d,main,0,h/2,0,.03);B(w-.04,.15,.025,white,0,h-.095,d/2);{let o=C(.065,.065,.035,metal,w*.29,h-.09,d/2+.02);o.rotation.x=Math.PI/2;let drum=C(w*.34,w*.34,.055,screen,0,h*.43,d/2+.025);drum.rotation.x=Math.PI/2;ring(w*.35,.026,metal,0,h*.43,d/2+.029,0);}break;
 case 'deskLamp':C(w*.42,w*.42,.045,metal);C(.013,.013,.33,metal,0,.185);C(.08,.15,.17,main,0,.43);S(.05,.05,.05,light,0,.36);break;
 case 'pendant':C(.07,.07,.045,metal,0,h-.023);C(.009,.009,h-.28,black,0,(h+.28)/2-.025);C(w*.24,w*.49,.25,main,0,.16);S(.07,.07,.07,light,0,.085);break;
 case 'chandelier':C(.09,.09,.05,metal,0,h-.025);C(.018,.018,.42,metal,0,.40);ring(w*.37,.025,metal,0,.23);for(let i=0;i<6;i++){let a=i*Math.PI/3,x=Math.cos(a)*w*.37,z=Math.sin(a)*w*.37;C(.04,.04,.12,metal,x,.27,z);S(.065,.10,.065,light,x,.38,z);}break;
 case 'sconce':B(.13,.25,.04,metal,0,.19,-d/2+.02);C(.016,.016,.13,metal,0,.09,.035);C(.09,.12,.20,main,0,.20,.01);S(.04,.05,.04,light,0,.11,.02);break;
 case 'smallPlant':case 'vase':{const pot=kind==='vase'?.25:.15;C(w*.35,w*.24,pot,main);C(w*.29,w*.29,.012,dark,0,pot);const leaf=mat('#53794d',.81);for(let i=0;i<7;i++){let a=i*2.4,x=Math.cos(a)*w*.25,z=Math.sin(a)*w*.25,yy=pot+(h-pot)*(.55+(i%3)*.18);const stem=C(.006,.008,yy-pot,leaf,x*.4,(yy+pot)/2,z*.4);stem.rotation.z=x*.6;S(w*.22,.027,w*.10,leaf,x,yy-.04,z);if(kind==='vase')S(.039,.047,.039,mat(['#d8a5a0','#ede2b1','#b97770'][i%3],.8),x,yy,z);}break;}
 case 'painting':B(w,h,d,wood,0,h/2,0,.005);B(w-.055,h-.055,.012,white,0,h/2,d/2);for(let i=0;i<5;i++){let o=B(w*.12,h*(.25+i*.07),.009,mat(['#a6b4a2','#b98b74','#d6b482','#7f9a9f','#a17b70'][i],.8),(i-2)*w*.14,h*.46,d/2+.009,.002);o.rotation.z=(i-2)*.12;}break;
 case 'mirror':B(w,h,.065,main,0,h/2,-d*.25,.025);B(w-.07,h-.075,.018,metal,0,h/2,-d*.25+.044,.012);for(const x of [-w*.35,w*.35])B(.055,.06,d,wood,x,.03);break;
 default: throw new Error('Unknown furniture: '+kind);
 }
 for(const m of [metal,black,glass,screen,ceramic,light]){let used=false;g.traverse(o=>{if(o.material===m)used=true;});if(!used)m.dispose();}
}
