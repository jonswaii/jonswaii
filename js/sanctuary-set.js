// The Sanctuary's furniture: stage, Orange Blind's booth, tables, mural, lights.
// Everything is drawn here with small canvases; no image downloads.
export const STAGE={x:-2.9,z:-4.3,w:4.6,d:2.2,h:.3};
export const BOOTH={x:3.1,z:-4.0};
const TABLES=[[-4.9,-.7],[-4.9,2.5],[4.9,.1]];
export const SEATS=TABLES.flatMap(([x,z])=>[[.86,0],[-.86,0],[0,.86],[0,-.86]].map(([a,b])=>({x:x+a,z:z+b,a:Math.atan2(-a,-b)})));
export const SOLID=[[STAGE.x,-5.35,2.4,.2],[-5.55,-3.9,.3,.35],[-.25,-3.9,.3,.35],[BOOTH.x,-4.6,2.25,1.05],...TABLES.map(([x,z])=>[x,z,.42,.42]),
 [4.7,4.5,1.8,1.35],[-7.1,-2.6,.4,.4],[-7.1,3.6,.4,.4],[7.1,2.4,.4,.4],[7.1,-2.2,.4,.4]];
export const floorY=(x,z)=>Math.abs(x-STAGE.x)<STAGE.w/2&&Math.abs(z-STAGE.z)<STAGE.d/2?STAGE.h:0;

export function buildSet(THREE,g,opts={}){
 const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return [c,c.getContext('2d')];};
 const tx=(c,rep)=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(...rep);}return t;};
 const M=(color,o={})=>new THREE.MeshStandardMaterial({color,roughness:.75,...o}),L=(color,o={})=>new THREE.MeshBasicMaterial({color,toneMapped:false,...o});
 const add=(geo,m,x,y,z,ry=0)=>{const b=new THREE.Mesh(geo,m);b.position.set(x,y,z);b.rotation.y=ry;g.add(b);return b;};
 const box=(w,h,d,m,x,y,z,ry)=>add(new THREE.BoxGeometry(w,h,d),m,x,y,z,ry),plane=(w,h,m,x,y,z,ry)=>add(new THREE.PlaneGeometry(w,h),m,x,y,z,ry);
 const many=(geo,m,list)=>{const im=new THREE.InstancedMesh(geo,m,list.length),o=new THREE.Object3D();list.forEach(([x,y,z,sx=1,sy=1,sz=1,ry=0],i)=>{o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.rotation.set(0,ry,0);o.updateMatrix();im.setMatrixAt(i,o.matrix);});im.computeBoundingSphere();g.add(im);return im;};
 const black=M('#17151a',{metalness:.35,roughness:.5}),iron=M('#2a2730',{metalness:.5,roughness:.45}),brass=M('#c08a3e',{metalness:.7,roughness:.35}),teak=M('#8a5a38'),unit=new THREE.BoxGeometry(1,1,1);
 const glowC=(()=>{const [c,x]=cv(128,128);const q=x.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.35,'rgba(255,255,255,.35)');q.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=q;x.fillRect(0,0,128,128);return tx(c);})();
 const glow=(color,s,x,y,z,op=.6)=>{const p=new THREE.Sprite(new THREE.SpriteMaterial({map:glowC,color,transparent:true,opacity:op,depthWrite:false,blending:THREE.AdditiveBlending}));p.scale.set(s,s,1);p.position.set(x,y,z);g.add(p);return p;};
 const out={tap:[],anim:[]};

 // deck boards and rugs
 {const [c,x]=cv(512,512);for(let i=0;i<8;i++){const v=[104,96,110,92,100,106,90,98][i];x.fillStyle=`rgb(${v+22},${v-22},${v-52})`;x.fillRect(0,i*64,512,64);for(let k=0;k<70;k++){x.fillStyle=`rgba(40,18,10,${Math.random()*.13})`;x.fillRect(Math.random()*512,i*64+Math.random()*62,60+Math.random()*200,1.5);}x.fillStyle='#2a1610';x.fillRect(0,i*64,512,4);x.fillRect((i*173)%512,i*64,4,64);}
  const f=plane(15.2,11.6,new THREE.MeshStandardMaterial({map:tx(c,[4,5]),roughness:.62}),0,.008,0);f.rotation.x=-Math.PI/2;}
 const rug=(w,d,X,Z,a,b,e)=>{const [c,x]=cv(512,Math.round(512*d/w)),H=c.height;x.fillStyle=a;x.fillRect(0,0,512,H);[[14,b],[26,a],[34,e],[42,a]].forEach(([k,col])=>{x.fillStyle=col;x.fillRect(k,k,512-2*k,H-2*k);});
  for(let i=0;i<5;i++)for(let j=0;j<3;j++){const cx=512*(i+.5)/5,cy=H*(j+.5)/3;[[34,b],[22,e],[10,a]].forEach(([r,col])=>{x.fillStyle=col;x.beginPath();x.moveTo(cx,cy-r);x.lineTo(cx+r,cy);x.lineTo(cx,cy+r);x.lineTo(cx-r,cy);x.fill();});}
  const m=plane(w,d,new THREE.MeshStandardMaterial({map:tx(c),roughness:1}),X,.014,Z);m.rotation.x=-Math.PI/2;};
 rug(4.2,2.8,0,1.2,'#7a2338','#e89a4a','#2f7a74');TABLES.forEach(([x,z],i)=>rug(2.5,2.5,x,z,['#28505a','#5a2a5e','#7a3a24'][i],'#e8b45a','#c8506a'));

 // the stage: riser, lit edge, velvet, truss, four spots, mic, sign
 const {x:sx,z:sz,w:sw,d:sd,h:sh}=STAGE,front=sz+sd/2;
 box(sw,sh,sd,M('#231a20',{roughness:.5}),sx,sh/2,sz);box(sw+.04,.03,.04,L('#ffb35a'),sx,sh-.02,front+.01);box(1.5,sh/2,.35,M('#2e222a'),sx,sh/4,front+.18);
 {const [c,x]=cv(1024,512);for(let i=0;i<1024;i++){const v=.5+.5*Math.sin(i/1024*Math.PI*2*17+Math.sin(i/90)*.8);x.fillStyle=`rgb(${60+v*120|0},${8+v*20|0},${26+v*34|0})`;x.fillRect(i,0,1,512);}const q=x.createLinearGradient(0,0,0,512);q.addColorStop(0,'rgba(0,0,0,.45)');q.addColorStop(.3,'rgba(0,0,0,0)');q.addColorStop(1,'rgba(0,0,0,.35)');x.fillStyle=q;x.fillRect(0,0,1024,512);
  plane(sw,2.75,new THREE.MeshStandardMaterial({map:tx(c),roughness:.95,side:THREE.DoubleSide}),sx,sh+1.37,sz-sd/2+.05);}
 for(const k of [-1,1]){box(.12,3.5,.12,iron,sx+k*(sw/2),1.75,sz-sd/2+.05);box(.12,3.5,.12,iron,sx+k*(sw/2),1.75,front-.1);box(.12,.12,sd,iron,sx+k*(sw/2),3.45,sz);
  box(.55,1.15,.5,black,sx+k*(sw/2+.33),.575,front-.7);many(new THREE.CylinderGeometry(1,1,.02,20).rotateX(Math.PI/2),M('#3a3640',{roughness:.4}),[[sx+k*(sw/2+.33),.38,front-.44,.2,.2,1],[sx+k*(sw/2+.33),.86,front-.44,.13,.13,1]]);}
 box(sw,.12,.12,iron,sx,3.45,front-.1);box(sw,.12,.12,iron,sx,3.45,sz-sd/2+.05);
 const beamGeo=new THREE.ConeGeometry(.55,2.9,20,1,true);out.beams=[-1.6,-.55,.55,1.6].map((dx,i)=>{const col=['#ffb45c','#ff6f8c','#7fd8e0','#ffb45c'][i];box(.2,.26,.24,black,sx+dx,3.26,front-.1);add(new THREE.CircleGeometry(.085,16),L(col),sx+dx,3.12,front+.03);
  const b=add(beamGeo,new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.1,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}),sx+dx*.72,1.72,sz+.35);b.rotation.set(.28,0,-dx*.09);return b;});
 box(.03,1.3,.03,brass,sx,sh+.65,sz+.35);add(new THREE.CylinderGeometry(.19,.21,.03,20),black,sx,sh+.02,sz+.35);{const m=add(new THREE.CapsuleGeometry(.04,.1,4,10),M('#c9c4bb',{metalness:.7,roughness:.3}),sx,sh+1.36,sz+.39);m.rotation.x=1.1;}
 for(const k of [-1,1]){const w=box(.52,.26,.36,black,sx+k*1.15,sh+.12,front-.3);w.rotation.x=-.45;}
 add(new THREE.CylinderGeometry(.19,.19,.05,18),teak,sx+.95,sh+.62,sz-.2);many(unit,iron,[[-.12,-.12],[.12,-.12],[-.12,.12],[.12,.12]].map(([a,b])=>[sx+.95+a,sh+.3,sz-.2+b,.03,.6,.03]));
 const neon=(text,col,w,h,px)=>{const [c,x]=cv(1024,Math.round(1024*h/w));x.textAlign='center';x.textBaseline='middle';x.font=`700 ${px}px "Archivo Black",Inter,sans-serif`;const cy=c.height/2;x.shadowColor=col;x.fillStyle=col;x.shadowBlur=46;x.fillText(text,512,cy);x.shadowBlur=18;x.fillText(text,512,cy);x.shadowBlur=0;x.fillStyle='#fff6e6';x.lineWidth=0;x.globalAlpha=.82;x.fillText(text,512,cy);
  return new THREE.MeshBasicMaterial({map:tx(c),transparent:true,depthWrite:false,toneMapped:false,side:THREE.DoubleSide});};
 out.sign=plane(4.5,.72,neon('THE SANCTUARY','#ff7a3c',4.5,.72,104),sx,3.92,front-.08);
 // who's on next: easel at the front of the stage
 {const [c,x]=cv(512,640),t=tx(c);out.setBill=(top,mid,low)=>{x.fillStyle='#141016';x.fillRect(0,0,512,640);x.strokeStyle='#ffb35a';x.lineWidth=10;x.strokeRect(18,18,476,604);x.textAlign='center';x.fillStyle='#ffb35a';x.font='700 44px Inter,sans-serif';x.fillText(top,256,110);x.fillStyle='#fff6e6';x.font='700 62px "Archivo Black",Inter,sans-serif';
   const ws=String(mid).split(' '),ls=[''];ws.forEach(w=>{const n=(ls.at(-1)+' '+w).trim();if(x.measureText(n).width>430&&ls.at(-1))ls.push(w);else ls[ls.length-1]=n;});ls.slice(0,4).forEach((l,i)=>x.fillText(l,256,230+i*74,440));x.fillStyle='#ff7a8c';x.font='600 38px Inter,sans-serif';x.fillText(low,256,570,440);t.needsUpdate=true;};
  out.setBill('ON THIS STAGE','YOUR NAME HERE','Tap to perform');const b=plane(.78,.97,new THREE.MeshBasicMaterial({map:t,toneMapped:false}),-.05,.92,front+.62,-.12);box(.84,1.03,.04,teak,-.053,.92,front+.59,-.12);box(.05,.9,.05,teak,-.32,.42,front+.5);box(.05,.9,.05,teak,.22,.42,front+.44);b.userData.sancKey='#stage';out.tap.push(b);}
 {const h=box(sw,2.6,.3,new THREE.MeshBasicMaterial({visible:false}),sx,1.7,sz-sd/2+.2);h.userData.sancKey='#stage';out.tap.push(h);}

 // the booth
 const bx=BOOTH.x,bz=BOOTH.z;
 {const [c,x]=cv(1024,640);x.fillStyle='#3a1420';x.fillRect(0,0,1024,640);['#5e1f2c','#a8322e','#e0562c','#f58a2e','#ffc04d','#fff0c8'].forEach((col,i)=>{x.fillStyle=col;x.beginPath();x.arc(512,660,620-i*88,Math.PI,0);x.fill();});
  plane(4.3,2.7,new THREE.MeshStandardMaterial({map:tx(c),roughness:.8,emissive:'#ffffff',emissiveMap:tx(c),emissiveIntensity:.22,side:THREE.DoubleSide}),bx,1.45,-5.42);for(const k of [-1,1])box(.1,2.9,.1,brass,bx+k*2.18,1.45,-5.42);}
 {const [c,x]=cv(1024,440);x.fillStyle='#1b0f14';x.fillRect(0,0,1024,440);['#e0562c','#f58a2e','#ffc04d'].forEach((col,i)=>{x.fillStyle=col;x.fillRect(0,330+i*34,1024,22);});x.textAlign='center';x.fillStyle='#ff8a2e';x.shadowColor='#ff6a1e';x.shadowBlur=34;x.font='700 128px "Archivo Black",Inter,sans-serif';x.fillText('ORANGE',512,150,900);x.fillStyle='#fff0c8';x.shadowBlur=16;x.fillText('BLIND',512,285,900);
  const ft=tx(c),[c2,x2]=cv(1024,440);x2.drawImage(c,0,0);out.setBooth=()=>{x.shadowBlur=0;x.drawImage(c2,0,0);ft.needsUpdate=true;};out.setGuest=(name,top='GUEST DJ')=>{x.shadowBlur=0;x.fillStyle='#1b0f14';x.fillRect(0,0,1024,320);x.textAlign='center';x.fillStyle='#fff0c8';x.font='600 58px Inter,sans-serif';x.fillText(top,512,100);x.fillStyle='#ff8a2e';x.font='700 136px "Archivo Black",Inter,sans-serif';x.fillText(String(name).toUpperCase().slice(0,16),512,250,900);ft.needsUpdate=true;};
  box(2.5,1.05,.72,black,bx,.525,bz);const f=plane(2.44,1.0,new THREE.MeshBasicMaterial({map:ft,toneMapped:false}),bx,.53,bz+.365);f.userData.sancKey='#dj';out.tap.push(f);}
 box(2.6,.05,.8,teak,bx,1.07,bz);out.platters=[-.72,.72].map(k=>{box(.62,.07,.5,M('#cfc8ba',{metalness:.4,roughness:.4}),bx+k,1.125,bz);const [c,x]=cv(128,128);x.fillStyle='#0c0a0c';x.beginPath();x.arc(64,64,64,0,7);x.fill();x.strokeStyle='#2c262c';[56,48,40,32].forEach(r=>{x.beginPath();x.arc(64,64,r,0,7);x.stroke();});x.fillStyle='#f58a2e';x.beginPath();x.arc(64,64,20,0,7);x.fill();x.fillStyle='#fff0c8';x.fillRect(62,46,4,12);
  const p=add(new THREE.CircleGeometry(.21,28),new THREE.MeshBasicMaterial({map:tx(c),transparent:true}),bx+k,1.166,bz);p.rotation.x=-Math.PI/2;return p;});
 box(.44,.09,.46,black,bx,1.135,bz);many(unit,L('#ff8a2e'),Array.from({length:8},(_,i)=>[bx-.15+(i%4)*.1,1.187,bz-.1+(i>3?.16:0),.03,.012,.03]));
 for(const k of [-1,1]){box(.72,1.7,.6,black,bx+k*1.75,.85,bz-.1);many(new THREE.CylinderGeometry(1,1,.03,24).rotateX(Math.PI/2),M('#4a3a34',{roughness:.45}),[[bx+k*1.75,.5,bz+.21,.27,.27,1],[bx+k*1.75,1.15,bz+.21,.2,.2,1]]);}
 out.cones=[-1,1].map(k=>add(new THREE.CircleGeometry(.12,20),L('#f58a2e'),bx+k*1.75,.5,bz+.24));
 {const p=plane(1.5,1.875,new THREE.MeshBasicMaterial({map:tx(drawBlind(cv)),transparent:true,alphaTest:.05,toneMapped:false}),bx,1.72,bz-.55);out.dj=p;const h=box(1.3,1.9,.3,new THREE.MeshBasicMaterial({visible:false}),bx,1.7,bz-.5);h.userData.sancKey='#dj';out.tap.push(h);}
 // mirror ball throwing colour on the floor
 out.ball=add(new THREE.IcosahedronGeometry(.27,2),new THREE.MeshStandardMaterial({color:'#e8e2ee',metalness:.9,roughness:.2,flatShading:true,emissive:'#6a4a5a',emissiveIntensity:.5}),bx-1.3,3.35,-2.6);box(.012,.6,.012,iron,bx-1.3,3.9,-2.6);
 {const f=new THREE.Group();f.position.set(bx-1.3,.03,-2.0);const geo=new THREE.CircleGeometry(.13,12);const cols=['#ffb35a','#ff6f8c','#7fd8e0','#fff0c8'].map(c=>new THREE.MeshBasicMaterial({color:c,map:glowC,transparent:true,opacity:.5,depthWrite:false,blending:THREE.AdditiveBlending}));
  for(let i=0;i<26;i++){const a=i*2.4,r=.7+(i*.37)%3.4,m=new THREE.Mesh(geo,cols[i%4]);m.rotation.x=-Math.PI/2;m.position.set(Math.cos(a)*r,0,Math.sin(a)*r);f.add(m);}g.add(f);out.flecks=f;}

 // tables and chairs
 const legs=[],seats=[],backs=[];
 TABLES.forEach(([x,z])=>{add(new THREE.CylinderGeometry(.48,.48,.05,28),teak,x,.74,z);add(new THREE.CylinderGeometry(.035,.035,.72,10),iron,x,.36,z);add(new THREE.CylinderGeometry(.25,.27,.03,20),iron,x,.035,z);add(new THREE.CylinderGeometry(.055,.045,.12,12),new THREE.MeshBasicMaterial({color:'#ff9a4a',transparent:true,opacity:.85,toneMapped:false}),x,.83,z);glow('#ff9a4a',.9,x,.88,z,.5);});
 const cush=new THREE.CylinderGeometry(.21,.21,.07,18);SEATS.forEach((s,i)=>{seats.push([s.x,.45,s.z]);const ox=-Math.sin(s.a),oz=-Math.cos(s.a);backs.push([s.x+ox*.2,.74,s.z+oz*.2,.36,.3,.04,s.a]);for(const a of [.7,2.27,3.84,5.41])legs.push([s.x+Math.cos(a)*.17,.22,s.z+Math.sin(a)*.17,.025,.44,.025]);legs.push([s.x+ox*.2,.54,s.z+oz*.2,.03,.26,.03]);
  const h=add(new THREE.CylinderGeometry(.27,.27,.95,8),new THREE.MeshBasicMaterial({visible:false}),s.x,.48,s.z);h.userData.sancKey='#seat:'+i;out.tap.push(h);});
 many(cush,M('#c8502e',{roughness:.9}),seats);many(unit,teak,backs);many(unit,iron,legs);

 // mural on the left wall
 {const [c,x]=cv(1536,640);const q=x.createLinearGradient(0,0,0,640);q.addColorStop(0,'#2a1650');q.addColorStop(.55,'#c23a68');q.addColorStop(1,'#ff9440');x.fillStyle=q;x.fillRect(0,0,1536,640);x.fillStyle='#ffd37a';x.beginPath();x.arc(768,330,190,0,7);x.fill();
  [['#1f6f78',430,42,.006],['#e8503a',480,36,.008],['#f2b04a',535,28,.007],['#2a1650',585,22,.01]].forEach(([col,y,a,f],k)=>{x.fillStyle=col;x.beginPath();x.moveTo(0,640);for(let i=0;i<=1536;i+=12)x.lineTo(i,y+Math.sin(i*f+k*1.7)*a);x.lineTo(1536,640);x.fill();});
  const eye=(cx,cy,r,col)=>{x.fillStyle='#fff4dc';x.beginPath();x.moveTo(cx-r*1.7,cy);x.quadraticCurveTo(cx,cy-r*1.5,cx+r*1.7,cy);x.quadraticCurveTo(cx,cy+r*1.5,cx-r*1.7,cy);x.fill();x.strokeStyle='#160c22';x.lineWidth=11;x.stroke();x.fillStyle=col;x.beginPath();x.arc(cx,cy,r*.66,0,7);x.fill();x.fillStyle='#160c22';x.beginPath();x.arc(cx,cy,r*.32,0,7);x.fill();for(let i=-3;i<=3;i++){x.beginPath();x.moveTo(cx+i*r*.42,cy-r*(.95-Math.abs(i)*.13));x.lineTo(cx+i*r*.62,cy-r*(1.5-Math.abs(i)*.14));x.stroke();}};
  eye(768,320,112,'#1f8f92');eye(285,235,60,'#e8503a');eye(1250,235,60,'#7a3aa8');
  const hand=(cx,dir,col)=>{x.fillStyle=col;x.save();x.translate(cx,640);x.scale(dir,1);x.beginPath();x.roundRect(-46,-190,92,200,30);x.fill();[[-38,-292,22],[-13,-322,22],[13,-314,22],[37,-280,20]].forEach(([a,b,w])=>{x.beginPath();x.roundRect(a-w/2,b,w,140,11);x.fill();});x.rotate(.55);x.beginPath();x.roundRect(-52,-226,24,120,12);x.fill();x.restore();};
  hand(500,1,'#5b2a1c');hand(1036,-1,'#c98a5a');
  x.fillStyle='#fff4dc';x.textAlign='center';x.font='700 62px "Archivo Black",Inter,sans-serif';x.fillText('EVERYBODY EATS',768,86);
  box(.12,2.5,5.7,M('#3a2630'),-7.62,1.4,.45);plane(5.5,2.29,new THREE.MeshStandardMaterial({map:tx(c),roughness:.85,emissive:'#fff',emissiveMap:tx(c),emissiveIntensity:.25}),-7.55,1.42,.45,Math.PI/2);for(const k of [-1.7,0,1.7]){box(.3,.05,.12,brass,-7.45,2.78,.45+k);glow('#ffd9a0',1.3,-7.4,2.55,.45+k,.28);}}

 // the classroom: lit posters on the right wall, and a sandwich board by the booth that everybody walks past
 const wrap=(x,t,w)=>{const o=[''];String(t).split(' ').forEach(k=>{const n=(o.at(-1)+' '+k).trim();if(x.measureText(n).width>w&&o.at(-1))o.push(k);else o[o.length-1]=n;});return o;};
 {const C=(opts.courses||[]).slice(0,4),n=C.length;C.forEach((c0,i)=>{const [c,x]=cv(512,720),col=c0.color||'#ffb35a';x.fillStyle='#160f1c';x.fillRect(0,0,512,720);x.fillStyle=col;x.beginPath();x.arc(256,210,150,0,7);x.fill();x.fillStyle='#160f1c';x.textAlign='center';x.textBaseline='middle';
   x.lineWidth=16;x.lineCap=x.lineJoin='round';x.strokeStyle='#160f1c';x.beginPath();
   if(c0.id==='web'){x.roundRect(166,140,180,130,14);x.moveTo(166,176);x.lineTo(346,176);x.moveTo(222,204);x.lineTo(200,226);x.lineTo(222,248);x.moveTo(290,204);x.lineTo(312,226);x.lineTo(290,248);}
   else if(c0.id==='mix'){[[196,240],[256,180],[316,220]].forEach(([a,b])=>{x.moveTo(a,130);x.lineTo(a,290);x.moveTo(a-24,b);x.lineTo(a+24,b);});}
   else{x.moveTo(256,122);x.lineTo(256,298);x.moveTo(306,166);x.bezierCurveTo(286,136,200,136,204,178);x.bezierCurveTo(208,216,308,204,308,246);x.bezierCurveTo(308,290,216,286,202,256);}
   x.stroke();x.fillStyle='#fff6e6';x.font='700 54px "Archivo Black",Inter,sans-serif';const ls=wrap(x,c0.title.toUpperCase(),440).slice(0,4);ls.forEach((l,k)=>x.fillText(l,256,420+k*58,452));x.fillStyle=col;x.font='600 34px Inter,sans-serif';x.fillText(c0.buy?(c0.price||'Out now'):'COMING SOON',256,676);
   const z=.15+(i-(n-1)/2)*1.32,t=tx(c),b=plane(1.12,1.575,new THREE.MeshBasicMaterial({map:t,toneMapped:false}),7.5,1.42,z,-Math.PI/2);box(.06,1.67,1.21,teak,7.56,1.42,z);b.userData.sancKey='#course:'+i;out.tap.push(b);glow(col,1.5,7.35,2.35,z,.28);});
  if(n){const s=plane(2.6,.5,neon('LEARN','#3fc1b4',2.6,.5,118),7.45,2.62,.15,-Math.PI/2);s.userData.sancKey='#course:-1';out.tap.push(s);
   const [c,x]=cv(512,640);x.fillStyle='#123a3a';x.fillRect(0,0,512,640);x.strokeStyle='#fff0c8';x.lineWidth=10;x.strokeRect(18,18,476,604);x.textAlign='center';x.fillStyle='#ffc04d';x.font='700 104px "Archivo Black",Inter,sans-serif';x.fillText('LEARN',256,150,440);x.fillStyle='#fff6e6';x.font='600 37px Inter,sans-serif';let y=232;C.forEach(k=>{wrap(x,k.title,410).slice(0,2).forEach(l=>{x.fillText(l,256,y,430);y+=42;});y+=18;});x.fillStyle='#ff9a6a';x.font='700 36px Inter,sans-serif';x.fillText('Tap to see them',256,588);
   const b=plane(.78,.97,new THREE.MeshBasicMaterial({map:tx(c),toneMapped:false}),1.0,.92,front+.62,.1);box(.84,1.03,.04,teak,1.0,.92,front+.59,.1);box(.05,.9,.05,teak,.74,.42,front+.46);box(.05,.9,.05,teak,1.28,.42,front+.44);b.userData.sancKey='#course:-1';out.tap.push(b);}}

 // strings of lights over everything
 const bulbs=[],wire=[],posts=[];for(const z of [-2.55,-.2,2.2,4.3])for(const [a,b] of [[-7.35,7.35]]){let last=null;for(let i=0;i<=30;i++){const t=i/30,x=a+(b-a)*t,y=4.15-.62*Math.sin(Math.PI*t);if(last)wire.push(...last,x,y,z);last=[x,y,z];if(i%2)bulbs.push([x,y-.07,z]);}}
 for(const z of [-2.55,-.2,2.2,4.3])for(const x of [-7.35,7.35])posts.push([x,2.1,z,.07,4.2,.07]);many(unit,iron,posts);
 const wg=new THREE.BufferGeometry();wg.setAttribute('position',new THREE.Float32BufferAttribute(wire,3));g.add(new THREE.LineSegments(wg,new THREE.LineBasicMaterial({color:'#2a2028'})));many(new THREE.SphereGeometry(.05,8,8),L('#ffd592'),bulbs);
 {const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.Float32BufferAttribute(bulbs.flat(),3));g.add(new THREE.Points(pg,new THREE.PointsMaterial({map:glowC,color:'#ffb45c',size:.42,transparent:true,opacity:.55,depthWrite:false,blending:THREE.AdditiveBlending})));}
 const pl=(c,i,d,x,y,z)=>{const l=new THREE.PointLight(c,i,d,2);l.position.set(x,y,z);g.add(l);return l;};
 pl('#ffb878',14,8,sx,2.9,front+.5);out.djLight=pl('#ff7a2e',13,7,bx,2.6,bz+1.4);pl('#ffc890',12,9,0,2.9,2.2);
 glow('#ff7a3c',3.4,sx,3.9,front-.3,.22);
 return out;}

// Orange Blind himself: afro, orange window-blind shades, gold, a shirt that gave up on buttons
function drawBlind(cv){const [c,x]=cv(640,800);const E=(col,a,b,r,s=r,rot=0)=>{x.fillStyle=col;x.beginPath();x.ellipse(a,b,r,s,rot,0,7);x.fill();},P=(col,...p)=>{x.fillStyle=col;x.beginPath();x.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)x.lineTo(p[i],p[i+1]);x.closePath();x.fill();};
 const skin='#8a5232',shade='#6d3d24',hi='#a86a42';
 for(let i=0;i<46;i++){const a=i/46*Math.PI*2;E('#2a1410',320+Math.cos(a)*142,200+Math.sin(a)*128,46+(i%3)*7);}E('#2a1410',320,200,160,146);for(let i=0;i<60;i++){const a=i*2.4,r=60+(i*37)%92;E('rgba(214,96,34,.30)',320+Math.cos(a)*r,190+Math.sin(a)*r*.85,9);}
 // jacket
 x.fillStyle='#d9551f';x.beginPath();x.moveTo(60,800);x.quadraticCurveTo(72,500,215,452);x.lineTo(425,452);x.quadraticCurveTo(568,500,580,800);x.fill();x.fillStyle='rgba(80,16,10,.35)';x.beginPath();x.moveTo(60,800);x.quadraticCurveTo(72,560,150,490);x.lineTo(165,800);x.fill();x.beginPath();x.moveTo(580,800);x.quadraticCurveTo(568,560,490,490);x.lineTo(475,800);x.fill();
 P(skin,262,440,378,440,356,690,320,742,284,690);P(shade,262,440,378,440,366,500,320,520,274,500);
 for(let i=0;i<9;i++){x.strokeStyle='rgba(30,12,8,.45)';x.lineWidth=3;x.beginPath();x.arc(296+(i%3)*24,560+Math.floor(i/3)*26,7,0,4);x.stroke();}
 P('#fff0c8',214,448,268,430,300,560,196,610,150,520);P('#fff0c8',426,448,372,430,340,560,444,610,490,520);P('#f58a2e',226,470,262,454,284,548,214,580);P('#f58a2e',414,470,378,454,356,548,426,580);
 x.strokeStyle='#ffc83d';x.lineWidth=10;x.beginPath();x.moveTo(276,468);x.quadraticCurveTo(320,660,364,468);x.stroke();E('#ffc83d',320,586,27);E('#b9781a',320,586,17);x.fillStyle='#fff0c8';x.font='700 26px sans-serif';x.textAlign='center';x.fillText('OB',320,595);
 // head
 E(shade,232,292,18,30);E(shade,408,292,18,30);x.fillStyle=skin;x.beginPath();x.moveTo(232,220);x.quadraticCurveTo(228,356,284,410);x.quadraticCurveTo(320,436,356,410);x.quadraticCurveTo(412,356,408,220);x.quadraticCurveTo(320,150,232,220);x.fill();E(hi,320,222,56,22);
 x.fillStyle='#2a1410';x.beginPath();x.moveTo(228,250);x.quadraticCurveTo(250,166,320,172);x.quadraticCurveTo(390,166,412,250);x.quadraticCurveTo(380,204,320,206);x.quadraticCurveTo(260,204,228,250);x.fill();P('#2a1410',232,300,248,300,254,356,240,346);P('#2a1410',408,300,392,300,386,356,400,346);
 // shades: orange blinds
 x.strokeStyle='#ff7a1e';x.lineWidth=7;x.beginPath();x.moveTo(224,270);x.lineTo(416,270);x.stroke();[[270,284],[370,284]].forEach(([a,b])=>{x.save();x.beginPath();x.ellipse(a,b,47,38,0,0,7);x.fillStyle='#2b0f08';x.fill();x.clip();for(let k=-3;k<=3;k++){x.fillStyle=k%2?'#ff8a2e':'#ffb04d';x.fillRect(a-50,b+k*12-4,100,8);}x.restore();x.lineWidth=8;x.strokeStyle='#ff6a14';x.beginPath();x.ellipse(a,b,47,38,0,0,7);x.stroke();});
 x.strokeStyle='#2a1410';x.lineWidth=11;x.lineCap='round';x.beginPath();x.moveTo(228,236);x.lineTo(300,250);x.moveTo(414,226);x.quadraticCurveTo(376,216,344,240);x.stroke();
 x.fillStyle=shade;x.beginPath();x.moveTo(308,300);x.quadraticCurveTo(298,342,320,346);x.quadraticCurveTo(342,342,332,300);x.fill();
 E('rgba(255,255,255,.92)',334,344,4,3);
 x.fillStyle='#2a1410';x.beginPath();x.moveTo(320,352);x.quadraticCurveTo(276,346,262,392);x.quadraticCurveTo(290,366,320,370);x.quadraticCurveTo(350,366,378,392);x.quadraticCurveTo(364,346,320,352);x.fill();
 x.fillStyle='#4a1614';x.beginPath();x.moveTo(290,378);x.quadraticCurveTo(326,372,360,372);x.quadraticCurveTo(346,402,318,400);x.quadraticCurveTo(298,398,290,378);x.fill();x.fillStyle='#fff6e6';x.beginPath();x.moveTo(296,379);x.quadraticCurveTo(326,374,354,374);x.lineTo(348,384);x.quadraticCurveTo(320,388,300,386);x.fill();P('#ffc83d',330,375,340,375,339,386,331,387);
 // headphones round one ear, raised hand with three stolen watches
 x.strokeStyle='#17151a';x.lineWidth=15;x.beginPath();x.arc(320,236,122,Math.PI*1.04,Math.PI*1.78);x.stroke();E('#17151a',214,292,26,38);E('#ff7a1e',208,292,12,20);
 x.strokeStyle='#d9551f';x.lineWidth=74;x.lineCap='butt';x.beginPath();x.moveTo(524,620);x.lineTo(566,452);x.stroke();x.strokeStyle=skin;x.lineWidth=46;x.beginPath();x.moveTo(565,458);x.lineTo(574,354);x.stroke();['#ffc83d','#cfd4da','#ffc83d'].forEach((col,i)=>{x.strokeStyle=col;x.lineWidth=11;x.beginPath();x.moveTo(546,440-i*22);x.lineTo(594,444-i*22);x.stroke();E('#fff6e6',570,441-i*22,9);});
 E(skin,576,330,34,36);x.strokeStyle=skin;x.lineWidth=17;x.lineCap='round';[[560,306,546,250],[580,300,582,238],[600,312,622,276]].forEach(([a,b,d,e])=>{x.beginPath();x.moveTo(a,b);x.lineTo(d,e);x.stroke();});E('#ffc83d',581,268,10,7);
 return c;}
