// JON SWAII — the inside of his head. A loft gallery in real 3D.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { installExpansion } from './expansion.js?v=resident3';

const $ = (s) => document.querySelector(s);
const SITE = window.SITE || {};
const rnd = mulberry(7);
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const R = (a,b)=>a+(b-a)*rnd();
const PAL = {orange:'#d9541e',gold:'#c9a227',purple:'#5b3a7a',pink:'#e58aa6',blue:'#2a3fb8',black:'#151311',red:'#b8231c',green:'#6f8f5a'};

// his words, scrawled around the room
const LINES = ['the words are the paintbrush','nobody was here','know yourself. get free.',
  'earned freedom over comfortable captivity','remarkable nobody','who taught you to be quiet?','still here'];

/* ---------------------------------------------------------- textures */
const PX = innerWidth<700?150:200; // pixels per metre on walls (lighter on phones)
function cnv(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function plaster(ctx,w,h){
  ctx.fillStyle='#f3f1ec';ctx.fillRect(0,0,w,h);
  for(let i=0;i<w*h/900;i++){const g=R(200,250)|0;ctx.fillStyle=`rgba(${g},${g-3},${g-8},${R(.05,.25)})`;ctx.fillRect(R(0,w),R(0,h),R(1,3),R(1,3));}
  for(let i=0;i<14;i++){const x=R(0,w),y=R(0,h),r=R(80,320);const g=ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,`rgba(150,130,100,${R(.02,.06)})`);g.addColorStop(1,'rgba(150,130,100,0)');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);}
  // grime at the top and the skirting
  let g=ctx.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(60,50,40,.10)');g.addColorStop(.08,'rgba(60,50,40,0)');g.addColorStop(.94,'rgba(60,50,40,0)');g.addColorStop(1,'rgba(60,50,40,.12)');
  ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
}
function crack(ctx,x,y,len,ang){
  ctx.strokeStyle='rgba(90,84,76,.55)';ctx.lineCap='round';
  const go=(x,y,len,ang,wd)=>{ctx.lineWidth=wd;ctx.beginPath();ctx.moveTo(x,y);
    for(let s=0;s<len;s+=8){ang+=R(-.45,.45);x+=Math.cos(ang)*8;y+=Math.sin(ang)*8;ctx.lineTo(x,y);
      if(rnd()<.05&&wd>.8){ctx.stroke();go(x,y,len*.4,ang+R(-1,1),wd*.6);ctx.beginPath();ctx.moveTo(x,y);}}
    ctx.stroke();};
  go(x,y,len,ang,1.6);
}
function drip(ctx,x,y,col,len,wid){
  ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(x,y,wid*R(1.2,2.4),wid*R(.6,1),R(-.3,.3),0,7);ctx.fill();
  const n=2+(rnd()*4|0);
  for(let i=0;i<n;i++){const dx=x+R(-wid*1.6,wid*1.6),l=len*R(.25,1),w=wid*R(.18,.5);
    ctx.beginPath();ctx.moveTo(dx-w,y);ctx.lineTo(dx-w*.8,y+l);ctx.arc(dx,y+l,w*.95,Math.PI,0,true);ctx.lineTo(dx+w,y);ctx.fill();}
}
function brush(ctx,x,y,len,wid,ang,col,alpha=.85){
  ctx.save();ctx.translate(x,y);ctx.rotate(ang);ctx.strokeStyle=col;ctx.lineCap='round';
  for(let i=0;i<wid/1.6;i++){const off=-wid/2+i*1.6+R(-1,1);ctx.globalAlpha=alpha*R(.25,1);ctx.lineWidth=R(1,3.4);
    ctx.beginPath();let s=R(0,len*.12),e=len-R(0,len*.18);ctx.moveTo(s,off);
    for(let t=s;t<e;t+=30)ctx.lineTo(t,off+R(-1.2,1.2));ctx.stroke();}
  ctx.restore();ctx.globalAlpha=1;
}
function scrawl(ctx,text,x,y,size,ang,col,font='Permanent Marker',alpha=.9){
  ctx.save();ctx.translate(x,y);ctx.rotate(ang);ctx.fillStyle=col;ctx.globalAlpha=alpha;ctx.font=`${size}px "${font}"`;
  let cx=0;for(const ch of text){ctx.save();ctx.translate(cx,R(-size*.05,size*.05));ctx.rotate(R(-.06,.06));ctx.fillText(ch,0,0);ctx.restore();cx+=ctx.measureText(ch).width*R(.95,1.05);}
  ctx.restore();ctx.globalAlpha=1;
}
function rough(ctx,draw,wd,col,passes=3,alpha=.8){ // charcoal: same path a few times, jittered
  ctx.strokeStyle=col;ctx.lineCap='round';ctx.lineJoin='round';
  for(let p=0;p<passes;p++){ctx.globalAlpha=alpha*R(.4,1);ctx.lineWidth=wd*R(.5,1.1);ctx.beginPath();draw(()=>R(-wd*.6,wd*.6));ctx.stroke();}
  ctx.globalAlpha=1;
}
function eye(ctx,x,y,s,j,iris='#6f8f5a'){
  ctx.fillStyle='rgba(245,240,230,.9)';ctx.beginPath();ctx.moveTo(x-s,y);ctx.quadraticCurveTo(x,y-s*.75,x+s,y);ctx.quadraticCurveTo(x,y+s*.6,x-s,y);ctx.fill();
  ctx.fillStyle=iris;ctx.beginPath();ctx.arc(x+s*.1,y,s*.33,0,7);ctx.fill();ctx.fillStyle=PAL.black;ctx.beginPath();ctx.arc(x+s*.12,y,s*.14,0,7);ctx.fill();
  rough(ctx,(J)=>{ctx.moveTo(x-s+J(),y+J());ctx.quadraticCurveTo(x+J(),y-s*.8+J(),x+s+J(),y+J());ctx.quadraticCurveTo(x+J(),y+s*.62+J(),x-s+J(),y+J());},s*.09,PAL.black,3,.9);
}
// a face in his style: shield-shaped head, mismatched eyes, wide nose, lips with teeth
function face(ctx,x,y,s,o={}){
  const col=o.col||PAL.black, J=s*.012;
  if(o.fill){ctx.globalAlpha=o.fillA||.55;ctx.fillStyle=o.fill;ctx.beginPath();ctx.ellipse(x,y,s*.42,s*.55,0,0,7);ctx.fill();ctx.globalAlpha=1;
    brush(ctx,x-s*.4,y-s*.3,s*.8,s*.35,.2,o.fill2||PAL.purple,.5);}
  rough(ctx,(j)=>{ctx.moveTo(x-s*.42+j(),y-s*.45);ctx.bezierCurveTo(x-s*.5,y+s*.2,x-s*.25+j(),y+s*.6,x+j(),y+s*.6);
    ctx.bezierCurveTo(x+s*.3,y+s*.6,x+s*.5+j(),y+s*.2,x+s*.42,y-s*.45);ctx.quadraticCurveTo(x,y-s*.62+j(),x-s*.42,y-s*.45);},s*.03,col,4,.85);
  eye(ctx,x-s*.17,y-s*.12,s*.11,J,o.iris);eye(ctx,x+s*.17,y-s*.14,s*.13,J,o.iris);
  if(o.third)eye(ctx,x,y-s*.38,s*.1,J,o.iris);
  rough(ctx,(j)=>{ctx.moveTo(x-s*.02,y-s*.05);ctx.lineTo(x-s*.07+j(),y+s*.14);ctx.quadraticCurveTo(x,y+s*.2,x+s*.08+j(),y+s*.13);},s*.022,col,3,.9);
  ctx.fillStyle=o.lip||'#4a4040';ctx.beginPath();ctx.ellipse(x,y+s*.32,s*.15,s*.06,0,0,7);ctx.fill();
  ctx.fillStyle='rgba(240,230,210,.95)';ctx.fillRect(x-s*.09,y+s*.3,s*.18,s*.03);
  ctx.strokeStyle=col;ctx.lineWidth=s*.004;for(let i=-4;i<=4;i++){ctx.beginPath();ctx.moveTo(x+i*s*.02,y+s*.3);ctx.lineTo(x+i*s*.02,y+s*.33);ctx.stroke();}
  if(o.tear){ctx.fillStyle=PAL.blue;ctx.beginPath();ctx.ellipse(x+s*.17,y,s*.012,s*.03,0,0,7);ctx.fill();}
}
function tex(c,{rep=false,aniso=8}={}){const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=aniso;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;}return t;}

/* each wall: mostly clean white, chaos packed into zones */
function wallBack(){ const w=12*PX,h=5*PX,c=cnv(w,h),x=c.getContext('2d');plaster(x,w,h);
  // the gallery wall stays clean: just plaster and a couple of hairline cracks
  crack(x,PX*11.3,2,PX*.7,1.6);crack(x,PX*.5,h-2,PX*.5,-1.3);
  return tex(c);}
function wallLeft(){ const w=14*PX,h=5*PX,c=cnv(w,h),x=c.getContext('2d');plaster(x,w,h);
  // u=0 is the front of the room (z=4), u grows toward the back
  face(x,PX*2.3,PX*2.2,PX*2.6,{third:true,fill:PAL.gold,fill2:PAL.purple,fillA:.35,tear:true});
  scrawl(x,'the words are the paintbrush',PX*.6,PX*4.4,PX*.3,-.04,PAL.black);
  for(let i=0;i<5;i++)drip(x,R(PX*1.2,PX*3.4),PX*.9,PAL.purple,R(80,300),R(4,10));
  brush(x,PX*9.2,PX*.4,PX*3.6,PX*.35,.04,PAL.gold,.55);
  crack(x,PX*6.2,2,PX*1.4,1.6);crack(x,PX*12.8,h-2,PX,-1.7);
  return tex(c);}
function wallRight(){ const w=14*PX,h=5*PX,c=cnv(w,h),x=c.getContext('2d');plaster(x,w,h);
  // u=0 at the back (z=-10), u grows toward the front. Doorway: u 1.3..3.7, up to 3.2m
  const d0=PX*1.3,d1=PX*3.7,top=h-PX*3.2;
  // middle: blue ballpoint storm around the Let the Drugs piece
  for(let i=0;i<14;i++){x.strokeStyle=PAL.blue;x.globalAlpha=.55;x.lineWidth=1.2;x.beginPath();const bx=PX*R(5.6,8.4),by=PX*R(.6,1.4);
    x.moveTo(bx,by);for(let t=0;t<16;t++)x.lineTo(bx+R(-40,40)+t*6,by+R(-30,30));x.stroke();}x.globalAlpha=1;
  // front: orange explosion low, drips
  brush(x,PX*10.6,h-PX*.8,PX*3,PX*.6,-.06,PAL.orange,.75);for(let i=0;i<5;i++)drip(x,R(PX*10.8,PX*13.2),h-PX*1.1,PAL.orange,R(40,120),R(5,10));
  scrawl(x,'who taught you to be quiet?',PX*10.3,PX*1.5,PX*.24,.03,PAL.black);
  crack(x,PX*9,2,PX*1.6,1.4);crack(x,PX*4.6,h-2,PX*1.2,-1.5);
  return tex(c);}
function wallFront(){ const w=12*PX,h=5*PX,c=cnv(w,h),x=c.getContext('2d');plaster(x,w,h);

  face(x,PX*10.6,PX*1.3,PX*1.6,{col:'rgba(30,26,22,.35)'});
  for(let i=0;i<5;i++)drip(x,R(PX*.3,PX*1.6),PX*.05,PAL.gold,R(40,180),R(4,9));crack(x,PX*7.6,h-2,PX*.9,-1.5);return tex(c);}
function wallDeep(){ const w=4*PX,h=4*PX,c=cnv(w,h),x=c.getContext('2d');
  x.fillStyle='#2b2136';x.fillRect(0,0,w,h);face(x,w/2,h*.52,PX*3.2,{third:true,fill:PAL.orange,fill2:PAL.purple,fillA:.8,col:'#0d0b0a',iris:'#8fd0a0',tear:true});
  scrawl(x,'still here',PX*.4,h-PX*.3,PX*.3,-.05,'#e9e2d0');return tex(c);}
function floorTex(){ const w=2048,h=2048,c=cnv(w,h),x=c.getContext('2d');
  x.fillStyle='#bdb8b0';x.fillRect(0,0,w,h);
  for(let i=0;i<40;i++){const px=R(0,w),py=R(0,h),r=R(60,380);const g=x.createRadialGradient(px,py,0,px,py,r);const v=R(-1,1)>0?255:60;
    g.addColorStop(0,`rgba(${v},${v},${v},${R(.03,.07)})`);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(px-r,py-r,2*r,2*r);}
  for(let i=0;i<9000;i++){const g=R(140,220)|0;x.fillStyle=`rgba(${g},${g},${g-6},${R(.1,.4)})`;x.fillRect(R(0,w),R(0,h),R(1,2.5),R(1,2.5));}
  x.strokeStyle='rgba(60,55,50,.35)';x.lineWidth=2;for(let i=1;i<4;i++){x.beginPath();x.moveTo(i*w/4,0);x.lineTo(i*w/4,h);x.stroke();x.beginPath();x.moveTo(0,i*h/4);x.lineTo(w,i*h/4);x.stroke();}
  return tex(c,{rep:true});}
function floorPaint(){ // a decal layer: splatters near the paint corner, footprints of colour
  const w=1024,h=1024,c=cnv(w,h),x=c.getContext('2d');
  const cols=[PAL.orange,PAL.purple,PAL.gold,PAL.pink,PAL.black];
  for(let i=0;i<120;i++){x.fillStyle=cols[i%5];x.globalAlpha=R(.5,.95);const px=R(100,w-100),py=R(100,h-100),r=R(2,18);
    x.beginPath();x.arc(px,py,r,0,7);x.fill();for(let k=0;k<4;k++){x.beginPath();x.arc(px+R(-r*3,r*3),py+R(-r*3,r*3),r*R(.1,.35),0,7);x.fill();}}
  x.globalAlpha=1;return tex(c);}
function clothTex(){ const w=1024,h=1024,c=cnv(w,h),x=c.getContext('2d');x.fillStyle='#e6e0d3';x.fillRect(0,0,w,h);
  for(let i=0;i<w;i+=3){x.fillStyle=`rgba(120,110,90,${R(.02,.07)})`;x.fillRect(i,0,1,h);x.fillRect(0,i,w,1);}
  const cols=[PAL.orange,PAL.purple,PAL.gold,PAL.pink,PAL.blue,PAL.black];
  for(let i=0;i<60;i++){x.fillStyle=cols[i%6];x.globalAlpha=R(.4,.9);x.beginPath();x.arc(R(0,w),R(0,h),R(3,30),0,7);x.fill();}
  for(let i=0;i<6;i++)brush(x,R(0,w),R(0,h),R(150,400),R(20,60),R(0,6),cols[i%6],.7);return tex(c);}
function columnTex(i){ const w=4*120,h=5*PX,c=cnv(w,h),x=c.getContext('2d');plaster(x,w,h);
  if(i===0){for(let k=0;k<4;k++)eye(x,60+k*120,PX*1.6,40,0);scrawl(x,'remarkable',10,PX*3.2,46,-1.4,PAL.black);}
  if(i===1){brush(x,0,PX*3.8,w,PX*.4,.02,PAL.purple,.6);for(let k=0;k<4;k++)drip(x,30+k*120,PX*3.7,PAL.purple,R(60,200),7);scrawl(x,'still here',40+120,PX*2,40,0,PAL.blue,'Reenie Beanie');}
  crack(x,R(0,w),2,PX*.8,1.6);return tex(c);}
// raw stretcher-bar back of a canvas
function canvasBack(){const w=512,h=680,c=cnv(w,h),x=c.getContext('2d');x.fillStyle='#e4dccb';x.fillRect(0,0,w,h);
  x.fillStyle='#b98f5e';const b=42;x.fillRect(0,0,w,b);x.fillRect(0,h-b,w,b);x.fillRect(0,0,b,h);x.fillRect(w-b,0,b,h);x.fillRect(w/2-b/2,0,b,h);
  scrawl(x,'J.S. 2026',w/2+40,h/2,40,0,PAL.black,'Reenie Beanie');return tex(c);}

/* ---------------------------------------------------------- scene */
const canvas=$('#gl');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
// Keep dense phone displays from rendering more pixels than necessary.
const renderPixelRatio=()=>Math.min(window.devicePixelRatio||1,(matchMedia('(pointer:coarse)').matches&&Math.min(innerWidth,innerHeight)<700)?1.5:1.75);
renderer.setPixelRatio(renderPixelRatio());
renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.9;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();scene.background=new THREE.Color('#e9e6e0');
const pmrem=new THREE.PMREMGenerator(renderer);const roomEnvironment=new RoomEnvironment();scene.environment=pmrem.fromScene(roomEnvironment,.04).texture;scene.environmentIntensity=.35;pmrem.dispose();roomEnvironment.dispose?.();
const camera=new THREE.PerspectiveCamera(60,1,.05,60);
const ROOF_SKY=new THREE.Color('#141d30'),ROOM_SKY=new THREE.Color('#e9e6e0');
const INROOF=k=>k==='roof';let expansion=null;
const pickables=[];

function std(o){return new THREE.MeshStandardMaterial(o);}
function box(w,h,d,mat,pos,parent=scene){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(...pos);m.castShadow=m.receiveShadow=true;parent.add(m);return m;}
function cyl(rt,rb,h,mat,pos,parent,seg=40){const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg),mat);m.position.set(...pos);m.castShadow=m.receiveShadow=true;parent.add(m);return m;}
// a wall piece carrying a slice of one big texture
function seg(texture,L,H,u0,u1,v0,v1){const g=new THREE.PlaneGeometry(u1-u0,v1-v0);const uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++){uv.setXY(i,(u0+uv.getX(i)*(u1-u0))/L,(v0+uv.getY(i)*(v1-v0))/H);}
  const m=new THREE.Mesh(g,std({map:texture,roughness:.93}));m.receiveShadow=true;return m;}

const ROOM={x0:-6,x1:6,z0:-10,z1:4,h:5};
function cleanWall(wu){const w=wu*105,h=5*105,c=cnv(w,h),x=c.getContext('2d'),r=mulberry(wu*93);
  const paint=x.createLinearGradient(0,0,0,h);paint.addColorStop(0,'#e8e4dd');paint.addColorStop(.17,'#f2eee7');paint.addColorStop(.78,'#f1ede6');paint.addColorStop(1,'#d9d4cc');x.fillStyle=paint;x.fillRect(0,0,w,h);
  for(let i=0;i<20;i++){const a=r()*w,b=r()*h,sz=60+r()*160,g=x.createRadialGradient(a,b,0,a,b,sz);g.addColorStop(0,'rgba(133,117,98,.055)');g.addColorStop(1,'rgba(133,117,98,0)');x.fillStyle=g;x.fillRect(a-sz,b-sz,sz*2,sz*2);}
  for(let i=0;i<w*h/90;i++){x.fillStyle='rgba('+(r()<.5?'57,51,43':'255,255,255')+','+(.015+r()*.04)+')';x.fillRect(r()*w,r()*h,1+r(),1+r());}
  return tex(c);}
function cleanFloor(){const w=1536,h=1536,c=cnv(w,h),x=c.getContext('2d'),r=mulberry(9552);x.fillStyle='#b8b4ad';x.fillRect(0,0,w,h);
  for(let i=0;i<65;i++){const a=r()*w,b=r()*h,sz=48+r()*340,g=x.createRadialGradient(a,b,0,a,b,sz),v=r()>.53?'255,250,241':'84,78,70';g.addColorStop(0,'rgba('+v+','+(.018+r()*.06)+')');g.addColorStop(1,'rgba('+v+',0)');x.fillStyle=g;x.fillRect(a-sz,b-sz,2*sz,2*sz);}
  for(let i=0;i<15000;i++){x.fillStyle='rgba('+(r()>.55?'255,250,235':'58,52,46')+','+(.03+r()*.075)+')';x.fillRect(r()*w,r()*h,1+r()*1.7,1+r()*1.7);}
  for(let i=1;i<4;i++){const p=i*w/4;x.fillStyle='rgba(60,54,47,.15)';x.fillRect(p,0,1.4,h);x.fillRect(0,p,w,1.4);x.fillStyle='rgba(255,255,255,.15)';x.fillRect(p+1.4,0,.8,h);x.fillRect(0,p+1.4,w,.8);}
  return tex(c,{rep:true});}
function buildRoom(){
  const tb=cleanWall(12),tl=cleanWall(14),tr=cleanWall(14),tf=cleanWall(12);
  let m=seg(tb,12,5,0,12,0,5);m.position.set(0,2.5,ROOM.z0);scene.add(m);
  m=seg(tf,12,5,0,12,0,5);m.position.set(0,2.5,ROOM.z1);m.rotation.y=Math.PI;scene.add(m);
  // left wall: u=0 at front (z=4) → u=14 at back. Plane faces +x after rotation.y=+90°, its local +x runs toward -z.
  const lw=(u0,u1,v0,v1)=>{const s_=seg(tl,14,5,u0,u1,v0,v1);s_.position.set(ROOM.x0,(v0+v1)/2,4-(u0+u1)/2);s_.rotation.y=Math.PI/2;scene.add(s_);};
  lw(0,14,0,5);
  // right wall: faces -x, local +x runs toward +z. u=0 at back. Doorway u 1.3..3.7, height 3.2
  const rw=(u0,u1,v0,v1)=>{const s=seg(tr,14,5,u0,u1,v0,v1);s.position.set(ROOM.x1,(v0+v1)/2,ROOM.z0+(u0+u1)/2);s.rotation.y=-Math.PI/2;scene.add(s);};
  rw(0,14,0,5);
  // floor + paint decals
  const ft=cleanFloor();ft.repeat.set(2,2);
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(12,14),std({map:ft,roughness:.62,metalness:0}));floor.rotation.x=-Math.PI/2;floor.position.set(0,0,-3);floor.receiveShadow=true;scene.add(floor);
  // ceiling, beams, skylights
  const ceil=new THREE.Mesh(new THREE.PlaneGeometry(12,14),std({color:'#eeebe6',roughness:.95}));ceil.rotation.x=Math.PI/2;ceil.position.set(0,5,-3);scene.add(ceil);
  const beam=std({color:'#dedad3',roughness:.9});
  for(const z of [-8.5,-5,-1.5,2])box(12,.35,.25,beam,[0,4.82,z]);
  const sky=std({color:'#ffffff',emissive:'#ffffff',emissiveIntensity:1.1});
  for(const [x,z] of [[-2.5,-6.8],[2.5,-6.8],[-2.5,-3.3],[2.5,-3.3]]){const s=new THREE.Mesh(new THREE.PlaneGeometry(2.2,2.6),sky);s.rotation.x=Math.PI/2;s.position.set(x,4.99,z);scene.add(s);}
  // skirting
  const sk=std({color:'#f6f4f0',roughness:.6});
  box(12,.12,.03,sk,[0,.06,ROOM.z0+.015]);box(.03,.12,14,sk,[ROOM.x0+.015,.06,-3]);
  box(.03,.12,14,sk,[ROOM.x1-.015,.06,-3]);
}

/* Architectural finish: instanced trim adds depth without a mesh per fixture.
   Keep original art, interactive objects, layouts and pick targets untouched. */
const FINISHED=new Set();
function finishBatch(group,mat,parts){
  if(!parts.length)return;
  const m=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),mat,parts.length),o=new THREE.Object3D();
  parts.forEach(([x,y,z,w,h,d],i)=>{o.position.set(x,y,z);o.scale.set(w,h,d);o.updateMatrix();m.setMatrixAt(i,o.matrix);});
  m.instanceMatrix.needsUpdate=true;m.receiveShadow=true;m.computeBoundingSphere();group.add(m);
}
function finishRoom(name){
  if(FINISHED.has(name))return;FINISHED.add(name);
  const g=new THREE.Group();g.name='interior-finish-'+name;
  const dark=std({color:'#211e1b',roughness:.68,metalness:.24}),brass=std({color:'#96794d',roughness:.38,metalness:.72}),cream=std({color:'#d6cec0',roughness:.88}),felt=std({color:'#352b27',roughness:1});
  const white=new THREE.MeshBasicMaterial({color:'#fff1d6'}),amber=new THREE.MeshBasicMaterial({color:'#d6a75d'});
  const A=[],B=[],C=[],D=[],E=[],F=[];
  const edge=(arr,w,d,y,h,dep)=>arr.push([0,y,-d/2+.04,w,h,dep],[0,y,d/2-.04,w,h,dep],[-w/2+.04,y,0,dep,h,d],[w/2-.04,y,0,dep,h,d]);
  const frame=(arr,w,h,y,z,t=.035)=>arr.push([-w/2,y,z,t,h,t],[w/2,y,z,t,h,t],[0,y+h/2,z,w,t,t],[0,y-h/2,z,w,t,t]);
  const trim=(w,d,h)=>edge(A,w,d,h-.15,.10,.14);
  switch(name){
    case 'gal':
      g.position.set(0,0,-3);g.userData.zone='gal';trim(11.82,13.8,4.78);
      for(const x of [-4.55,4.55]){A.push([x,4.55,0,.075,.09,11.5]);for(const z of [-4.2,-.8,2.6,5]){A.push([x,4.42,z,.17,.22,.21]);E.push([x,4.30,z,.10,.018,.13]);}}
      edge(C,11.9,13.9,.073,.12,.045);edge(A,11.92,13.92,.147,.018,.035);break;
    case 'studio': {
      const w=LR.x1-LR.x0,d=LR.z1-LR.z0,h=LR.h;g.position.set(LR.x0+w/2,0,LRM);g.userData.zone='gal';trim(w-.08,d-.08,h);
      // Felt acoustic clouds and warm ceiling strip lighting.
      for(const x of [-1.55,1.55])for(const z of [-1.75,0,1.75]){A.push([x,h-.10,z,1.48,.10,1.32]);D.push([x,h-.18,z,1.38,.09,1.22]);}
      for(const x of [-2.68,2.68]){A.push([x,h-.17,0,.09,.08,d-.65]);F.push([x,h-.22,0,.04,.018,d-.7]);}break;
    }
    case 'lobby':
      g.position.set(LB.x,0,LB.z);g.userData.zone='lb';edge(C,LB.w-.08,LB.d-.08,LB.h-.14,.10,.16);edge(A,LB.w-.05,LB.d-.05,.084,.13,.035);
      frame(B,2.20,2.74,1.37,-LB.d/2+.17,.035);
      for(const x of [-LB.w/2+.035,LB.w/2-.035])B.push([x,1.16,0,.025,.025,LB.d-.12]);break;
    case 'theater':
      g.position.set(TH.x,0,TH.z);g.userData.zone='th';
      frame(B,7.7,4.56,3,-TH.d/2+.195,.045);
      for(const x of [-4.75,4.75])for(let j=0;j<7;j++){const z=-4.9+j*1.5;A.push([x,.045,z,.15,.08,.34]);F.push([x,.09,z,.085,.012,.24]);}
      for(const x of [-TH.w/2+.1,TH.w/2-.1])A.push([x,1.1,0,.07,.11,TH.d-.5]);break;
    case 'auction':
      g.position.set(AU.x,0,AU.z);g.userData.zone='au';frame(B,3.48,3.7,1.95,-AU.d/2+.125,.045);trim(AU.w-.2,AU.d-.2,AU.h);
      for(const x of [-AU.w/2+.11,AU.w/2-.11]){B.push([x,1.05,0,.035,.03,AU.d-.3]);A.push([x,.12,0,.06,.18,AU.d-.3]);}
      for(const x of [-3.75,3.75]){A.push([x,AU.h-.12,0,.14,.10,AU.d-1.2]);F.push([x,AU.h-.18,0,.045,.015,AU.d-1.4]);}break;
    case 'store':
      g.position.set(RN.x,0,RN.z);g.userData.zone='rn';trim(RN.w-.15,RN.d-.2,RN.h);
      for(const x of [-4.15,4.15]){A.push([x,RN.h-.16,0,.13,.12,RN.d-1.1]);E.push([x,RN.h-.23,0,.052,.018,RN.d-1.35]);}break;
    case 'apartment':
      g.position.set(AP.x,0,AP.z);g.userData.zone='ap';edge(C,AP.w-.07,AP.d-.07,.068,.12,.045);edge(C,AP.w-.09,AP.d-.09,AP.h-.085,.095,.08);A.push([-1.2,AP.h-.018,-AP.d/2+1.1,.105,.035,.105]);break;
    case 'cold':
      g.position.set(CF.x,0,CF.z);g.userData.zone='cf';trim(CF.w-.12,CF.d-.12,CF.h);edge(A,CF.w-.09,CF.d-.09,.085,.15,.055);frame(B,4.92,2.46,1.85,-CF.d/2+.115,.03);
      for(const x of [-2.6,2.6])A.push([x,CF.h-.16,0,.18,.16,CF.d-.38]);break;
    default:return;
  }
  finishBatch(g,dark,A);finishBatch(g,brass,B);finishBatch(g,cream,C);finishBatch(g,felt,D);finishBatch(g,white,E);finishBatch(g,amber,F);
  scene.add(g);
}
function finishSafely(name){try{finishRoom(name);}catch(e){console.warn('Interior finish',name,e);}}

/* ------------------------------------------------ paintings & objects */
const ITEMS={};const NOPICK={};
function addItem(key,obj,info){obj.traverse(o=>{if(o.isMesh)o.userData.key=key;});pickables.push(obj);ITEMS[key]=Object.assign({obj},info);}
const loader=new THREE.TextureLoader();
function haloTex(){if(haloTex.t)return haloTex.t;const c=cnv(256,256),x=c.getContext('2d');const g=x.createRadialGradient(128,128,10,128,128,128);g.addColorStop(0,'rgba(255,255,255,.9)');g.addColorStop(.45,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,256,256);return haloTex.t=tex(c);}
function dominant(img){try{const c=cnv(40,40),x=c.getContext('2d');x.drawImage(img,0,0,40,40);const d=x.getImageData(0,0,40,40).data;let r=0,g=0,b=0,w=0;
  for(let i=0;i<d.length;i+=4){const R1=d[i],G1=d[i+1],B1=d[i+2],mx=Math.max(R1,G1,B1),mn=Math.min(R1,G1,B1),sat=mx?(mx-mn)/mx:0,wt=sat*sat*(mx/255);r+=R1*wt;g+=G1*wt;b+=B1*wt;w+=wt;}
  if(w<1)return '#bcd0ff';const col=new THREE.Color(r/w/255,g/w/255,b/w/255);const hsl={};col.getHSL(hsl);col.setHSL(hsl.h,Math.min(1,hsl.s*1.25+.15),.6);return '#'+col.getHexString();}catch(e){return '#ffe3c0';}}
function hang(key,src,wM,hM,pos,rotY,kind,info){
  const g=new THREE.Group();g.position.set(...pos);g.rotation.y=rotY;scene.add(g);
  const tint=new THREE.SpotLight('#ffffff',0,7,.75,.95,1.2);const halo=new THREE.Mesh(new THREE.PlaneGeometry(wM*2.6,hM*1.9),new THREE.MeshBasicMaterial({map:haloTex(),transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,color:'#ffffff'}));
  halo.position.set(0,0,.002);g.add(halo);
  const t=loader.load(src,(tx)=>{const col=dominant(tx.image);tint.color.set(col);tint.intensity=9;halo.material.color.set(col);halo.material.opacity=.32;});t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
  tint.position.copy(g.localToWorld(new THREE.Vector3(0,-hM/2-.2,1.4)));tint.target.position.copy(g.localToWorld(new THREE.Vector3(0,.2,0)));scene.add(tint,tint.target);
  const depth=kind==='paper'?.004:kind==='canvas'?.035:.022;
  const side=std({color:kind==='plywood'?'#b48a5a':'#efe9dd',roughness:.85});
  const front=std({map:t,roughness:.75});
  const m=new THREE.Mesh(new THREE.BoxGeometry(wM,hM,depth),[side,side,side,side,front,side]);m.position.z=depth/2+.004;m.castShadow=true;g.add(m);
  if(kind==='paper'){const tape=std({color:'#d9cf9e',roughness:.8,transparent:true,opacity:.85});
    for(const [x,y,r] of [[-wM/2,hM/2,.6],[wM/2,hM/2,-.6]]){const tp=new THREE.Mesh(new THREE.PlaneGeometry(.1,.035),tape);tp.position.set(x,y,depth+.006);tp.rotation.z=r;g.add(tp);}}
  // spot from the track
  const sp=new THREE.SpotLight('#fff3df',26,8,.45,.75,1.4);sp.position.copy(g.localToWorld(new THREE.Vector3(0,hM/2+1.6,1.9)));
  sp.target.position.copy(g.localToWorld(new THREE.Vector3(0,0,0)));scene.add(sp,sp.target);
  // picture light: brass bar over the piece, tap it to switch on/off
  const brass=std({color:'#b8955a',metalness:1,roughness:.35}),glow=new THREE.MeshBasicMaterial({color:'#fff1d0'});
  const lamp=new THREE.Group();lamp.position.set(0,hM/2+.13,0);g.add(lamp);
  box(.1,.06,.02,brass,[0,0,.01],lamp);
  const armM=new THREE.Mesh(new THREE.CylinderGeometry(.008,.008,.2,10),brass);armM.rotation.x=Math.PI/2-.35;armM.position.set(0,.03,.1);lamp.add(armM);
  const bar=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,wM*.55,20),brass);bar.rotation.z=Math.PI/2;bar.position.set(0,.06,.2);lamp.add(bar);
  const bulb=new THREE.Mesh(new THREE.BoxGeometry(wM*.5,.008,.03),glow);bulb.position.set(0,.03,.2);lamp.add(bulb);
  const hitL=new THREE.Mesh(new THREE.BoxGeometry(wM*.7,.3,.4),new THREE.MeshBasicMaterial({visible:false}));hitL.position.set(0,.04,.18);lamp.add(hitL);
  LIGHTS[key]={on:true,set(on){this.on=on;sp.intensity=on?26:0;tint.intensity=on&&halo.material.opacity>0?9:0;halo.visible=on;bulb.material.color.set(on?'#fff1d0':'#3a3226');front.color.set(on?'#ffffff':'#5c5a57');
    const b=$('#plight');if(b&&cur===key)b.textContent=on?'Light off':'Light on';}};
  // wall label, gallery style, to the left of the piece
  const a=(SITE.art||{})[key]||{};let lc=null;
  if(a.desc||a.medium){lc=new THREE.Vector3(-(wM/2+.42),-.3,0);
    const lw=.44,lh=.48,lbl=new THREE.Mesh(new THREE.BoxGeometry(lw,lh,.006),[std({color:'#f4f2ee'}),std({color:'#f4f2ee'}),std({color:'#f4f2ee'}),std({color:'#f4f2ee'}),new THREE.MeshBasicMaterial({map:labelTex(info.title,a),color:'#ecebe8',toneMapped:false}),std({color:'#f4f2ee'})]);
    lbl.position.set(lc.x,lc.y,.006);g.add(lbl);}
  const ctr=g.localToWorld(new THREE.Vector3(lc?-.3:0,0,0));
  addItem(key,g,Object.assign({w:wM+(lc?.95:0),h:hM,kind:'art',src,center:ctr,normal:new THREE.Vector3(0,0,1).applyAxisAngle(new THREE.Vector3(0,1,0),rotY)},info));
  lamp.traverse(o=>{if(o.isMesh)o.userData.lamp=key;});
}
const LIGHTS={};
function labelTex(title,a){const W=440*2,H=480*2,c=cnv(W,H),x=c.getContext('2d');x.fillStyle='#f6f4f0';x.fillRect(0,0,W,H);
  const L=64;let y=120;x.fillStyle='#1d1d1f';x.textBaseline='alphabetic';
  x.fillStyle='#111';x.font='700 60px Inter, sans-serif';x.fillText('Jon Swaii',L,y);y+=76;
  // long titles wrap instead of running off the label
  x.font='italic 500 50px Inter, sans-serif';y=wrap(x,title+(a.year?', '+a.year:''),L,y,W-L*2,62);
  x.fillStyle='#2a2a2c';x.font='500 40px Inter, sans-serif';
  y=wrap(x,a.medium||'',L,y,W-L*2,50);y=wrap(x,a.size||'',L,y,W-L*2,50);
  if(a.desc){y+=30;x.fillStyle='#d2d0cb';x.fillRect(L,y,90,4);y+=70;x.fillStyle='#1d1d1f';x.font='500 36px Inter, sans-serif';wrap(x,a.desc,L,y,W-L*2,49);}
  return tex(c);}
function wrap(x,s,X,y,maxW,lh){if(!s)return y;const words=s.split(' ');let line='';
  for(const w of words){const t=line?line+' '+w:w;if(x.measureText(t).width>maxW&&line){x.fillText(line,X,y);y+=lh;line=w;}else line=t;}
  if(line){x.fillText(line,X,y);y+=lh;}return y;}
function wood(){const c=cnv(512,512),x=c.getContext('2d');x.fillStyle='#5a3620';x.fillRect(0,0,512,512);
  for(let i=0;i<180;i++){x.strokeStyle=`rgba(${R(20,60)|0},${R(10,30)|0},0,${R(.1,.35)})`;x.lineWidth=R(1,4);x.beginPath();let y=R(0,512);x.moveTo(0,y);for(let t=0;t<=512;t+=32)x.lineTo(t,y+=R(-3,3));x.stroke();}
  return tex(c);}
function vinylTex(){const s=1024,c=cnv(s,s),x=c.getContext('2d');vinylC=c;x.fillStyle='#0b0b0c';x.fillRect(0,0,s,s);
  for(let r=s*.17;r<s*.5;r+=1.6){x.strokeStyle=`rgba(${R(30,60)|0},${R(30,60)|0},${R(30,60)|0},${R(.3,.8)})`;x.lineWidth=.8;x.beginPath();x.arc(s/2,s/2,r,0,7);x.stroke();}
  x.strokeStyle='rgba(0,0,0,.9)';x.lineWidth=5;for(const r of [s*.27,s*.36,s*.44]){x.beginPath();x.arc(s/2,s/2,r,0,7);x.stroke();}
  const g=x.createLinearGradient(0,0,s,s);g.addColorStop(.35,'rgba(255,255,255,0)');g.addColorStop(.5,'rgba(255,255,255,.08)');g.addColorStop(.65,'rgba(255,255,255,0)');x.fillStyle=g;x.beginPath();x.arc(s/2,s/2,s*.5,0,7);x.fill();
  x.fillStyle=PAL.red;x.beginPath();x.arc(s/2,s/2,s*.16,0,7);x.fill();
  x.fillStyle='#f3ead8';x.font=`${s*.035}px "Archivo Black"`;x.textAlign='center';x.fillText('JON SWAII',s/2,s/2-s*.06);
  x.font=`${s*.022}px "IBM Plex Mono"`;x.fillText('GLASS KNOT · 33⅓',s/2,s/2+s*.09);x.fillStyle='#111';x.beginPath();x.arc(s/2,s/2,s*.012,0,7);x.fill();return tex(c);}
let record,arm,armRest=-.42,armPlay=-.05,wheelKick=0,vinylC=null;const RECPOS=new THREE.Vector3(-11.55,.85,-6.5);
function turntable(px=-11.05,pz=-6.5,ry=Math.PI/2,key='rec',dark=false){
  const g=new THREE.Group();g.position.set(px,0,pz);g.rotation.y=ry;scene.add(g);
  const wd=std({map:wood(),roughness:.45,metalness:.05}),wh=std({color:dark?'#1c1b1d':'#f2efe9',roughness:dark?.4:.55}),al=std({color:'#c9cbcf',metalness:1,roughness:.3}),
        blk=std({color:'#141414',roughness:.4}),rub=std({color:'#1b1b1b',roughness:.9});
  // low credenza full of records
  box(1.5,.62,.48,wh,[0,.31,0],g);box(1.46,.02,.44,std({color:dark?'#2a2826':'#e3dfd8',roughness:.6}),[0,.62,0],g);
  const spineCols=['#d9541e','#151311','#c9a227','#5b3a7a','#e58aa6','#2a3fb8','#efe9dd','#151311'];
  for(let i=0;i<34;i++){const t=.012+rnd()*.01;box(t,.3,.3,std({color:spineCols[i%8],roughness:.6}),[-.68+i*.04,.25,.04],g);}
  for(const x of [-.68,.68])cyl(.02,.015,.08,al,[x,-.0,.18],g,12).position.y=.04;
  // the deck
  const d=new THREE.Group();d.position.set(.12,.64,0);g.add(d);
  box(.46,.075,.36,wd,[0,.04,0],d);box(.462,.008,.362,blk,[0,.082,0],d);
  for(const [x,z] of [[-.2,-.15],[.2,-.15],[-.2,.15],[.2,.15]])cyl(.022,.026,.02,rub,[x,-.008,z],d,16);
  cyl(.155,.155,.022,al,[-.05,.097,0],d,64);
  cyl(.152,.152,.004,rub,[-.05,.11,0],d,64);
  record=new THREE.Mesh(new THREE.CylinderGeometry(.149,.149,.003,96),[blk,std({map:vinylTex(),roughness:.28,metalness:.1}),blk]);
  record.position.set(-.05,.1135,0);record.castShadow=true;d.add(record);
  cyl(.0035,.0035,.03,al,[-.05,.12,0],d,12);
  // tonearm
  const base=cyl(.028,.032,.03,al,[.17,.1,-.11],d,32);
  arm=new THREE.Group();arm.position.set(.17,.13,-.11);d.add(arm);
  const tube=new THREE.Mesh(new THREE.CylinderGeometry(.0045,.0045,.24,16),al);tube.rotation.x=Math.PI/2;tube.position.set(0,0,.12);tube.castShadow=true;arm.add(tube);
  const head=box(.022,.008,.04,blk,[0,-.004,.25],arm);const cw=cyl(.016,.016,.03,blk,[0,0,-.03],arm,24);cw.rotation.x=Math.PI/2;
  arm.rotation.y=armRest;
  box(.03,.005,.01,al,[.19,.09,.06],d);// arm rest
  for(const x of [-.17,-.12])cyl(.012,.012,.012,al,[x,.09,.15],d,24);
  // a few records leaning against the credenza
  for(let i=0;i<3;i++){const s=box(.31,.31,.006,std({color:spineCols[(i*3)%8],roughness:.5}),[-.55+i*.03,.155,.27],g);s.rotation.x=-.2;}
  const nrm=new THREE.Vector3(0,0,1).applyAxisAngle(new THREE.Vector3(0,1,0),ry);
  addItem(key,g,{w:key==='rec'?.75:1.7,h:key==='rec'?.42:.9,kind:key==='rec'?'rec':'autt',center:new THREE.Vector3(px,.72,pz),normal:nrm,title:'The record player',meta:'Tap it to drop the needle.'});
}
let tvScreen,tvCtx,tvOn=false;
function tv(){
  const g=new THREE.Group();g.position.set(ROOM.x0+.45,0,-2.1);g.rotation.y=Math.PI/2;scene.add(g);
  const crate=std({color:'#7a1d18',roughness:.7});
  // milk crate: four walls of slats
  for(const [x,z,w,d] of [[0,-.2,.5,.03],[0,.2,.5,.03],[-.24,0,.03,.4],[.24,0,.03,.4]]){for(let k=0;k<4;k++)box(w,.05,d,crate,[x,.04+k*.085,z],g);}
  for(const [x,z] of [[-.24,-.2],[.24,-.2],[-.24,.2],[.24,.2]])box(.035,.32,.035,crate,[x,.16,z],g);
  const body=std({map:wood(),roughness:.5}),plas=std({color:'#1a1a1a',roughness:.4}),chrome=std({color:'#d0d0d0',metalness:1,roughness:.25});
  box(.62,.46,.44,body,[0,.56,0],g);box(.6,.44,.02,plas,[0,.56,.221],g);
  const sc=cnv(320,240);tvCtx=sc.getContext('2d');tvScreen=tex(sc);
  const scr=new THREE.Mesh(new THREE.PlaneGeometry(.4,.31),std({map:tvScreen,emissive:'#ffffff',emissiveMap:tvScreen,emissiveIntensity:.9,roughness:.15}));
  scr.position.set(-.06,.57,.233);g.add(scr);
  const glass=new THREE.Mesh(new THREE.PlaneGeometry(.41,.32),new THREE.MeshPhysicalMaterial({color:'#ffffff',transparent:true,opacity:.08,roughness:.05,metalness:0,clearcoat:1}));glass.position.set(-.06,.57,.236);g.add(glass);
  for(const y of [.68,.6])cyl(.022,.022,.02,chrome,[.22,y,.235],g,24).rotation.x=Math.PI/2;
  for(let i=0;i<6;i++)box(.07,.006,.004,plas,[.22,.5-i*.015,.233],g);
  // rabbit ears
  cyl(.03,.04,.03,plas,[0,.8,0],g,24);
  for(const s of [-1,1]){const a=cyl(.003,.003,.45,chrome,[s*.09,1.0,0],g,8);a.rotation.z=-s*.45;}
  addItem('tv',g,{w:.7,h:1.0,kind:'tv',center:new THREE.Vector3(ROOM.x0+.45,.6,-2.1),normal:new THREE.Vector3(1,0,0),title:'Latest on @jonswaii',meta:'Tap the screen to turn it on.'});
}
let dialCtx,dialTex,needleX=.15,radioOn=0;
function drawDial(){const c=dialCtx,w=512,h=128;c.fillStyle='#f0e3c0';c.fillRect(0,0,w,h);
  const g=c.createRadialGradient(w/2,h/2,10,w/2,h/2,w*.6);g.addColorStop(0,`rgba(255,190,90,${.15+radioOn*.6})`);g.addColorStop(1,'rgba(255,190,90,0)');c.fillStyle=g;c.fillRect(0,0,w,h);
  c.strokeStyle='#2b2520';c.fillStyle='#2b2520';c.lineWidth=2;c.beginPath();c.moveTo(20,70);c.lineTo(w-20,70);c.stroke();
  for(let i=0;i<=40;i++){const x=20+i*(w-40)/40;c.beginPath();c.moveTo(x,70);c.lineTo(x,i%5?60:50);c.stroke();}
  c.font='20px "IBM Plex Mono"';['3.5','7.0','10.1','14.2','21.0','28.0'].forEach((t,i)=>c.fillText(t,20+i*(w-60)/5,100));
  c.font='14px "IBM Plex Mono"';c.fillText('MHz',w-60,30);c.fillText('SWAII-R1',20,30);
  c.strokeStyle='#c41a12';c.lineWidth=4;c.beginPath();c.moveTo(20+needleX*(w-40),18);c.lineTo(20+needleX*(w-40),118);c.stroke();dialTex.needsUpdate=true;}
function radio(){
  const g=new THREE.Group();g.position.set(ROOM.x1-.4,0,-.2);g.rotation.y=-Math.PI/2;scene.add(g);
  const tbl=std({map:wood(),roughness:.55}),metal=std({color:'#3c3f43',metalness:.7,roughness:.45}),blk=std({color:'#121212',roughness:.5}),al=std({color:'#c0c2c5',metalness:1,roughness:.3});
  box(.9,.04,.5,tbl,[0,.74,0],g);for(const [x,z] of [[-.42,-.22],[.42,-.22],[-.42,.22],[.42,.22]])box(.04,.74,.04,tbl,[x,.37,z],g);
  box(.56,.24,.32,metal,[-.05,.88,0],g);box(.56,.24,.01,blk,[-.05,.88,.162],g);
  const dc=cnv(512,128);dialCtx=dc.getContext('2d');dialTex=tex(dc);drawDial();
  const dial=new THREE.Mesh(new THREE.PlaneGeometry(.3,.075),std({map:dialTex,emissive:'#ffb85c',emissiveMap:dialTex,emissiveIntensity:.35,roughness:.2}));dial.position.set(-.14,.93,.168);g.add(dial);
  for(const [x,r] of [[-.24,.03],[-.12,.022],[-.02,.018]])cyl(r,r,.03,al,[x,.82,.175],g,32).rotation.x=Math.PI/2;
  // speaker grille + meter
  const gr=cnv(128,128),gx=gr.getContext('2d');gx.fillStyle='#1a1a1a';gx.fillRect(0,0,128,128);gx.fillStyle='#333';for(let y=6;y<128;y+=10)for(let x=6;x<128;x+=10){gx.beginPath();gx.arc(x,y,3,0,7);gx.fill();}
  const grl=new THREE.Mesh(new THREE.PlaneGeometry(.13,.13),std({map:tex(gr),roughness:.6}));grl.position.set(.14,.86,.168);g.add(grl);
  const meter=new THREE.Mesh(new THREE.PlaneGeometry(.08,.05),std({color:'#f0e3c0',emissive:'#ffb85c',emissiveIntensity:.25}));meter.position.set(.14,.96,.168);g.add(meter);
  const ant=cyl(.004,.004,.9,al,[.18,1.4,-.1],g,8);ant.rotation.z=-.25;
  // mic on a cord
  cyl(.03,.04,.012,blk,[.33,.766,.08],g,24);const mic=cyl(.018,.022,.09,blk,[.33,.82,.08],g,24);
  addItem('radio',g,{w:.75,h:.5,kind:'radio',center:new THREE.Vector3(ROOM.x1-.4,.95,-.2),normal:new THREE.Vector3(-1,0,0),title:'The radio',meta:'Tap it to tune in to the podcast.'});
}
/* ---------------------------------------------------- THE AUCTION ROOM (its own space, reached by the black door) */
const AU={x:40,z:0,w:10,d:8,h:5};const AUREC=new THREE.Vector3(43.3,.85,-2.0);const INAU=k=>k==='auction'||k==='autt'||k==='ausold'||k==='aucase'||k==='aubook';
let auLot=null,auBoard=null,auBoardCtx=null,auLotMat=null,auPlac=null,auTick=null,auTickCtx=null,auSoldG=null,auBookCtx=null,auBookTex=null,auLid=null,auGavel=null,gavelT=0,shakeT=0;
function auctionDoor(){
  const g=new THREE.Group();g.position.set(5.15,0,ROOM.z1-.01);g.rotation.y=Math.PI;scene.add(g);
  const blk=std({color:'#101012',roughness:.35,metalness:.2}),brass=std({color:'#b08d57',metalness:1,roughness:.3});
  box(1.25,2.4,.06,std({color:'#1a1a1c',roughness:.5}),[0,1.2,.03],g);
  const door=box(1.05,2.25,.05,blk,[0,1.13,.07],g);door.castShadow=true;
  const kn=cyl(.03,.03,.05,brass,[.4,1.05,.11],g,20);kn.rotation.x=Math.PI/2;
  const c=cnv(512,128),x=c.getContext('2d');x.fillStyle='#0b0b0c';x.fillRect(0,0,512,128);x.fillStyle='#ff2a1f';x.font='60px "Archivo Black"';x.textAlign='center';x.fillText('AUCTION',256,88);
  const t=tex(c);const sg=box(.7,.18,.05,std({color:'#0b0b0c'}),[0,2.6,.05],g);
  const f=new THREE.Mesh(new THREE.PlaneGeometry(.66,.16),std({map:t,emissive:'#ff2a1f',emissiveMap:t,emissiveIntensity:1.3}));f.position.set(0,2.6,.08);g.add(f);
  const l=new THREE.PointLight('#ff2a1f',1.6,3);l.position.set(0,2.3,.5);g.add(l);
  addItem('audoor',g,{w:1.4,h:2.9,kind:'audoor',center:new THREE.Vector3(5.15,1.35,ROOM.z1),normal:new THREE.Vector3(0,0,-1),title:'The auction room',meta:'Live bidding on originals.'});
}
function drawBoard(){if(!auBoardCtx)return;const x=auBoardCtx,W=1024,H=300;x.fillStyle='#070707';x.fillRect(0,0,W,H);
  for(let i=0;i<W;i+=6)for(let j=0;j<H;j+=6){x.fillStyle='#120c0b';x.fillRect(i,j,4,4);}
  const s=AUC.state();x.textAlign='center';x.fillStyle='#ff3b2a';x.shadowColor='#ff3b2a';x.shadowBlur=18;
  if(s.mode==='none'){x.font='64px "Archivo Black"';x.fillText('NEXT PIECE: TBA',W/2,140);x.font='34px "IBM Plex Mono", monospace';x.fillStyle='#ffb02a';x.shadowColor='#ffb02a';x.fillText('GET ON THE NOBODY LIST TO HEAR FIRST',W/2,215);}
  else{x.font='30px "IBM Plex Mono", monospace';x.fillStyle='#ffb02a';x.shadowColor='#ffb02a';x.fillText(s.mode==='live'?'CURRENT BID':s.mode==='soon'?'OPENS IN':(s.a.current_bid?'SOLD':'CLOSED'),W/2,60);
    x.fillStyle='#ff3b2a';x.shadowColor='#ff3b2a';x.font='110px "Archivo Black"';x.fillText(s.mode==='soon'?s.clock:'$'+(s.a.current_bid||s.a.start_price).toLocaleString(),W/2,170);
    x.font='34px "IBM Plex Mono", monospace';x.fillStyle='#ffb02a';x.shadowColor='#ffb02a';
    x.fillText(s.mode==='live'?(s.a.current_tag?s.a.current_tag.toUpperCase()+'  ·  ':'NO BIDS YET  ·  ')+s.clock:s.mode==='soon'?'STARTS AT $'+s.a.start_price.toLocaleString():(s.a.current_tag?'TO '+s.a.current_tag.toUpperCase():'NO SALE'),W/2,240);}
  x.shadowBlur=0;auBoard.needsUpdate=true;}
function auctionRoom(){
  const g=new THREE.Group();g.position.set(AU.x,0,AU.z);scene.add(g);
  const wallM=std({color:'#141416',roughness:.9}),floorM=std({color:'#1b1a19',roughness:.7}),ceil=std({color:'#0c0c0d',roughness:1});
  const W=AU.w,D=AU.d,H=AU.h;
  box(W,.02,D,floorM,[0,0,0],g);box(W,.02,D,ceil,[0,H,0],g);
  box(.1,H,D,wallM,[-W/2,H/2,0],g);box(.1,H,D,wallM,[W/2,H/2,0],g);box(W,H,.1,wallM,[0,H/2,-D/2],g);box(W,H,.1,wallM,[0,H/2,D/2],g);
  printCrate('pbau',[AU.x-W/2+.5,0,AU.z+D/2-1.1],Math.PI/2,true);
  // the lot: a deep red wall section with the piece (or a placard when nothing's up)
  box(3.4,3.6,.06,std({color:'#3a0d0b',roughness:.95}),[0,1.95,-D/2+.08],g);
  auLotMat=std({color:'#ffffff',roughness:.7});
  auLot=new THREE.Mesh(new THREE.BoxGeometry(1.68,2.24,.05),[std({color:'#2a2017'}),std({color:'#2a2017'}),std({color:'#2a2017'}),std({color:'#2a2017'}),auLotMat,std({color:'#2a2017'})]);
  auLot.position.set(0,1.85,-D/2+.14);auLot.visible=false;g.add(auLot);
  const pc=cnv(512,680),px=pc.getContext('2d');px.fillStyle='#0d0d0e';px.fillRect(0,0,512,680);px.strokeStyle='#3b3b3f';px.lineWidth=4;px.strokeRect(24,24,464,632);
  px.fillStyle='#e8e4dc';px.textAlign='center';px.font='44px "Archivo Black"';px.fillText('NEXT PIECE',256,300);px.fillText('TBA',256,360);
  px.font='26px "IBM Plex Mono", monospace';px.fillStyle='#9a958c';px.fillText('reserved for Jon Swaii',256,430);
  auPlac=new THREE.Mesh(new THREE.PlaneGeometry(1.2,1.6),std({map:tex(pc),roughness:.8}));auPlac.position.set(0,1.85,-D/2+.13);g.add(auPlac);
  const sp=new THREE.SpotLight('#fff1dc',40,9,.32,.6,1.3);sp.position.set(0,4.6,-D/2+3.2);sp.target.position.set(AU.x,1.85,AU.z-D/2);scene.add(sp.target);g.add(sp);
  // the LED board above it
  const bc=cnv(1024,300);auBoardCtx=bc.getContext('2d');auBoard=tex(bc);
  box(3.3,1.0,.1,std({color:'#050505',roughness:.4}),[0,4.25,-D/2+.15],g);
  const bm=new THREE.Mesh(new THREE.PlaneGeometry(3.2,.94),new THREE.MeshBasicMaterial({map:auBoard,toneMapped:false}));bm.position.set(0,4.25,-D/2+.21);g.add(bm);
  const bl=new THREE.PointLight('#ff3b2a',2,4);bl.position.set(0,4,-D/2+1);g.add(bl);
  // velvet rope
  const brass=std({color:'#b08d57',metalness:1,roughness:.3}),vel=std({color:'#6b0f12',roughness:.9});
  [-1.4,0,1.4].forEach(x=>{cyl(.17,.2,.04,brass,[x,.02,-D/2+1.4],g,24);cyl(.025,.025,.95,brass,[x,.5,-D/2+1.4],g,12);const k=new THREE.Mesh(new THREE.SphereGeometry(.045,16,12),brass);k.position.set(x,1.0,-D/2+1.4);g.add(k);});
  [-.7,.7].forEach(x=>{const r=new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(x-.68,.95,0),new THREE.Vector3(x,.72,0),new THREE.Vector3(x+.68,.95,0)),16,.025,8),vel);r.position.z=-D/2+1.4;g.add(r);});
  // soft fill so it's moody but readable
  const amb=new THREE.PointLight('#ffe7d0',4,10,1.6);amb.position.set(0,3.6,1.5);g.add(amb);
  // the record player on a credenza by the right wall, and speakers either side of the lot
  turntable(AU.x+3.3,AU.z-2.0,-.5,'autt',true);
  {const tl=new THREE.SpotLight('#ffd9b0',14,5,.45,.7,1.4);tl.position.set(AU.x+2.9,3.8,AU.z-.6);tl.target.position.set(AU.x+3.3,.7,AU.z-2.0);scene.add(tl,tl.target);}
  const cab=std({color:'#121214',roughness:.45}),cone=std({color:'#c9a227',metalness:.6,roughness:.4}),rim=std({color:'#2a2a2d',metalness:.5,roughness:.4});
  [-2.1,2.1].forEach(x=>{const s=new THREE.Group();s.position.set(AU.x+x,0,AU.z-D/2+1.4);s.rotation.y=x<0?.2:-.2;scene.add(s);
    box(.62,1.2,.42,cab,[0,.6,0],s);box(.58,.04,.38,rim,[0,1.21,0],s);
    const w=cyl(.17,.17,.04,cone,[0,.38,.22],s,40);w.rotation.x=Math.PI/2;woofers.push(w);
    const r1=new THREE.Mesh(new THREE.TorusGeometry(.175,.014,10,40),rim);r1.position.set(0,.38,.235);s.add(r1);
    const m2=cyl(.09,.09,.04,cone,[0,.84,.22],s,32);m2.rotation.x=Math.PI/2;woofers.push(m2);
    const tw=cyl(.03,.03,.03,std({color:'#b9bcc2',metalness:1,roughness:.3}),[0,1.05,.22],s,20);tw.rotation.x=Math.PI/2;});

  // picture light over the lot you can switch off
  {const brass2=std({color:'#b8955a',metalness:1,roughness:.35});const lp=new THREE.Group();lp.position.set(AU.x,3.18,AU.z-D/2+.12);scene.add(lp);
   box(.1,.06,.03,brass2,[0,0,0],lp);const arm2=cyl(.008,.008,.22,brass2,[0,.02,.11],lp,8);arm2.rotation.x=Math.PI/2-.35;
   const bar2=cyl(.03,.03,1.0,brass2,[0,.06,.22],lp,20);bar2.rotation.z=Math.PI/2;const bulb2=box(.9,.008,.03,new THREE.MeshBasicMaterial({color:'#fff1d0'}),[0,.03,.22],lp);
   const hl=new THREE.Mesh(new THREE.BoxGeometry(1.2,.35,.45),new THREE.MeshBasicMaterial({visible:false}));hl.position.set(0,.04,.2);lp.add(hl);
   lp.traverse(o=>{if(o.isMesh){o.userData.lamp='aulot';o.userData.key='auction';}});pickables.push(lp);
   LIGHTS.aulot={on:true,set(on){this.on=on;sp.intensity=on?40:0;bulb2.material.color.set(on?'#fff1d0':'#3a3226');auLotMat.color.set(on?'#ffffff':'#5c5a57');const b=$('#aulight');if(b)b.textContent=on?'Light off':'Light on';}};}
  // bid ticker under the board
  {const tc=cnv(2048,64);auTickCtx=tc.getContext('2d');auTick=tex(tc);auTick.wrapS=THREE.RepeatWrapping;
   const tm=new THREE.Mesh(new THREE.PlaneGeometry(3.2,.12),new THREE.MeshBasicMaterial({map:auTick,toneMapped:false}));tm.position.set(AU.x,3.68,AU.z-D/2+.21);scene.add(tm);drawTicker();}
  // the SOLD wall on the left
  {const sw=new THREE.Group();sw.position.set(AU.x-W/2+.06,0,AU.z-.4);sw.rotation.y=Math.PI/2;scene.add(sw);auSoldG=sw;
   const c=cnv(1024,128),x=c.getContext('2d');x.fillStyle='#0b0b0c';x.fillRect(0,0,1024,128);x.fillStyle='#e8e4dc';x.font='72px "Archivo Black"';x.textAlign='center';x.fillText('SOLD',512,96);
   const t=new THREE.Mesh(new THREE.PlaneGeometry(1.6,.2),new THREE.MeshBasicMaterial({map:tex(c),toneMapped:false}));t.position.set(0,3.0,.01);sw.add(t);
   const sl=new THREE.SpotLight('#ffe6c8',10,6,.6,.8,1.4);sl.position.set(AU.x-W/2+2.2,4.3,AU.z-.4);sl.target.position.set(AU.x-W/2,1.8,AU.z-.4);scene.add(sl,sl.target);
   const hit=new THREE.Mesh(new THREE.PlaneGeometry(4,2.6),new THREE.MeshBasicMaterial({visible:false}));hit.position.set(0,1.9,.03);sw.add(hit);
   addItem('ausold',sw,{w:4,h:2.6,kind:'ausold',center:new THREE.Vector3(AU.x-W/2,1.9,AU.z-.4),normal:new THREE.Vector3(1,0,0),title:'Sold',meta:'Every piece that went on the block, and what it went for.'});
   drawSold([]);}
  // a gavel people can hit, on the cabinet next to the record player
  {const gg=new THREE.Group();gg.position.set(AU.x+3.3,0,AU.z-2.0);gg.rotation.y=-.5;scene.add(gg);
   const blockM=std({color:'#3a2414',roughness:.35});cyl(.07,.08,.03,blockM,[-.52,.645,.02],gg,32);
   auGavel=new THREE.Group();auGavel.position.set(-.52,.69,.02);gg.add(auGavel);const head=cyl(.035,.035,.16,blockM,[0,.03,0],auGavel,20);head.rotation.z=Math.PI/2;
   const handle=cyl(.011,.011,.24,std({color:'#5a3a20',roughness:.4}),[0,.03,.13],auGavel,10);handle.rotation.x=Math.PI/2;auGavel.rotation.y=.4;
   const hit=new THREE.Mesh(new THREE.BoxGeometry(.4,.3,.4),new THREE.MeshBasicMaterial({visible:false}));hit.position.set(-.52,.72,.05);gg.add(hit);
   addItem('augavel',gg,{w:.5,h:.4,kind:'augavel',center:new THREE.Vector3(AU.x+3.3,.7,AU.z-2.0),normal:new THREE.Vector3(-.48,0,.88),title:'Gavel',meta:''});
   // its hit box only, so the cabinet still belongs to the record player
   pickables.pop();gg.traverse(o=>{if(o.isMesh)o.userData.key='augavel';});pickables.push(hit);}
  // the locked glass case on the left
  {const cg=new THREE.Group();cg.position.set(AU.x-3.3,0,AU.z-2.0);cg.rotation.y=.5;scene.add(cg);
   box(.55,1.0,.55,std({color:'#151517',roughness:.4}),[0,.5,0],cg);box(.58,.03,.58,std({color:'#b08d57',metalness:1,roughness:.35}),[0,1.0,0],cg);
   const glass=std({color:'#bfd6e6',transparent:true,opacity:.14,roughness:.05,metalness:.1,depthWrite:false});
   [[0,1.22,.25,.5,.42,.006],[0,1.22,-.25,.5,.42,.006],[.25,1.22,0,.006,.42,.5],[-.25,1.22,0,.006,.42,.5]].forEach(([x,y,z,w,h,d])=>box(w,h,d,glass,[x,y,z],cg));
   auLid=new THREE.Group();auLid.position.set(0,1.43,-.25);cg.add(auLid);box(.5,.006,.5,glass,[0,0,.25],auLid);box(.52,.02,.02,std({color:'#b08d57',metalness:1,roughness:.35}),[0,0,.5],auLid);
   const lock=box(.05,.06,.02,std({color:'#c9a227',metalness:1,roughness:.3}),[0,1.39,.26],cg);
   const ec=cnv(256,160),ex=ec.getContext('2d');ex.fillStyle='#101010';ex.fillRect(0,0,256,160);ex.strokeStyle='#2a2a2a';ex.lineWidth=3;ex.beginPath();ex.moveTo(0,0);ex.lineTo(128,90);ex.lineTo(256,0);ex.stroke();
   ex.fillStyle='#9b1b16';ex.beginPath();ex.arc(128,92,20,0,7);ex.fill();ex.fillStyle='#c9a227';ex.font='14px "IBM Plex Mono", monospace';ex.textAlign='center';ex.fillText('FOR THE ONES WHO LOOKED',128,148);
   const env=new THREE.Mesh(new THREE.BoxGeometry(.3,.01,.19),[std({color:'#101010'}),std({color:'#101010'}),std({map:tex(ec),roughness:.8}),std({color:'#101010'}),std({color:'#101010'}),std({color:'#101010'})]);env.position.set(0,1.02,0);env.rotation.y=-.2;cg.add(env);
   const cl=new THREE.SpotLight('#ffe9c9',9,4,.4,.7,1.4);cl.position.set(AU.x-3.0,3.8,AU.z-.8);cl.target.position.set(AU.x-3.3,1.0,AU.z-2.0);scene.add(cl,cl.target);
   addItem('aucase',cg,{w:.8,h:.8,kind:'aucase',center:new THREE.Vector3(AU.x-3.3,1.15,AU.z-2.0),normal:new THREE.Vector3(.48,0,.88),title:'The case',meta:'Locked.'});}
  // TONIGHT IN THE ROOM sign-in board on the right wall
  {const bc2=cnv(700,520);auBookCtx=bc2.getContext('2d');auBookTex=tex(bc2);
   const bg=new THREE.Group();bg.position.set(AU.x+W/2-.06,0,AU.z+1.7);bg.rotation.y=-Math.PI/2;scene.add(bg);
   box(1.46,1.1,.04,std({color:'#0d0d0e',roughness:.5}),[0,1.8,0],bg);const bp=new THREE.Mesh(new THREE.PlaneGeometry(1.4,1.04),new THREE.MeshBasicMaterial({map:auBookTex,toneMapped:false}));bp.position.set(0,1.8,.025);bg.add(bp);
   const bl2=new THREE.PointLight('#ffb02a',.8,3);bl2.position.set(AU.x+W/2-.8,2,AU.z+1.7);scene.add(bl2);
   addItem('aubook',bg,{w:1.7,h:1.9,kind:'aubook',center:new THREE.Vector3(AU.x+W/2,2.15,AU.z+1.7),normal:new THREE.Vector3(-1,0,0),title:'Tonight in the room',meta:'Sign in so the room knows you were here.'});
   drawBook([]);
   }
  drawBoard();
  addItem('auction',auLot,{w:3.4,h:4.2,kind:'auction',center:new THREE.Vector3(AU.x,2.4,AU.z-D/2),normal:new THREE.Vector3(0,0,1),title:'The auction room',meta:'Live bidding. Tap the piece or the board to bid. Highest bid at zero takes it.',
    pose:{pos:new THREE.Vector3(AU.x,1.62,AU.z+2.6),look:new THREE.Vector3(AU.x,2.3,AU.z-D/2)}});
  const hit=new THREE.Mesh(new THREE.PlaneGeometry(3.4,4.4),new THREE.MeshBasicMaterial({visible:false}));hit.position.set(AU.x,2.4,AU.z-D/2+.25);scene.add(hit);hit.userData.key='auction';pickables.push(hit);bm.userData.key='auction';pickables.push(bm);
}

function drawTicker(){if(!auTickCtx)return;const x=auTickCtx,W=2048,H=64;x.fillStyle='#070707';x.fillRect(0,0,W,H);
  const a=AUC.a,r=(a&&a.recent)||[];let s=r.length?r.map(b=>String(b.tag).toUpperCase()+'  $'+Number(b.amount).toLocaleString()).join('   ◆   '):'NO BIDS YET   ◆   THE NOBODY AUCTION   ◆   JON SWAII';s='   ◆   '+s;
  x.font='34px "IBM Plex Mono", monospace';x.fillStyle='#ffb02a';x.textBaseline='middle';let w=x.measureText(s).width||1,px=0;while(px<W){x.fillText(s,px,H/2+2);px+=w;}auTick.needsUpdate=true;}
function drawSold(list){if(!auSoldG)return;auSoldG.children.filter(c=>c.userData.soldItem).forEach(c=>auSoldG.remove(c));
  const n=Math.max(3,Math.min(4,list.length||3)),gap=1.0,x0=-(n-1)*gap/2;
  for(let i=0;i<n;i++){const it=list[i],x=x0+i*gap;const fr=box(.62,.82,.03,std({color:'#1c1b1a',roughness:.5}),[x,1.95,.015],auSoldG);fr.userData.soldItem=true;
    const pm=std({color:it?'#ffffff':'#141416',roughness:.8});const p=new THREE.Mesh(new THREE.PlaneGeometry(.52,.7),pm);p.position.set(x,1.95,.035);p.userData.soldItem=true;auSoldG.add(p);
    if(it&&it.image)loader.load(it.image,t=>{t.colorSpace=THREE.SRGBColorSpace;pm.map=t;pm.needsUpdate=true;});
    const lc=cnv(256,64),lx=lc.getContext('2d');lx.fillStyle='#0b0b0c';lx.fillRect(0,0,256,64);lx.fillStyle=it?'#ff3b2a':'#4a4a4e';lx.font='30px "Archivo Black"';lx.textAlign='center';lx.fillText(it?'$'+Number(it.current_bid).toLocaleString():'—',128,44);
    const lp=new THREE.Mesh(new THREE.PlaneGeometry(.5,.125),new THREE.MeshBasicMaterial({map:tex(lc),toneMapped:false}));lp.position.set(x,1.4,.02);lp.userData.soldItem=true;auSoldG.add(lp);}}
function drawBook(names){if(!auBookCtx)return;const x=auBookCtx,W=700,H=520;x.fillStyle='#0d0d0e';x.fillRect(0,0,W,H);
  x.fillStyle='#ffb02a';x.font='40px "Archivo Black"';x.textAlign='left';x.fillText('TONIGHT IN THE ROOM',36,70);x.fillStyle='#3a3a3e';x.fillRect(36,92,628,3);
  const list=names.slice(0,24);x.font='34px "Reenie Beanie", cursive';
  if(!list.length){x.fillStyle='#6a6a70';x.fillText('nobody yet. sign in.',40,160);}
  list.forEach((n,i)=>{const col=i%2,row=Math.floor(i/2);x.fillStyle=['#f3ead8','#ff8a7a','#ffd36b','#9fd3ff'][i%4];x.fillText(n,40+col*320,150+row*30);});auBookTex.needsUpdate=true;}
const AUX={sold:[],book:[],ch:null,
  async load(){if(!NET.ready)return;
    const s=await NET.sb.from('auctions').select('title,image,current_bid,ends_at').eq('status','ended').not('current_bid','is',null).order('ends_at',{ascending:false}).limit(4);
    if(!s.error){this.sold=s.data||[];drawSold(this.sold);}
    const b=await NET.sb.from('auction_signins').select('name,created_at').order('created_at',{ascending:false}).limit(40);
    if(!b.error){this.book=(b.data||[]).map(r=>r.name);drawBook(this.book);}
    if(!this.ch){this.ch=NET.sb.channel('au-signins').on('postgres_changes',{event:'INSERT',schema:'public',table:'auction_signins'},p=>{if(p.new&&p.new.name){this.book.unshift(p.new.name);drawBook(this.book);if(cur==='aubook')this.bookUI();}}).subscribe();}},
  soldUI(){const el=$('#ausoldl');el.textContent='';if(!this.sold.length){const p=document.createElement('p');p.className='story';p.textContent='Nothing sold yet. The first one goes up here for good.';el.appendChild(p);return;}
    this.sold.forEach(r=>{const d=document.createElement('div');d.className='sold';const b=document.createElement('b');b.textContent='$'+Number(r.current_bid).toLocaleString();const i=document.createElement('i');i.textContent=r.title;d.append(b,' ',i);el.appendChild(d);});},
  bookUI(){const ol=$('#aubookl');ol.textContent='';this.book.slice(0,30).forEach(n=>{const li=document.createElement('li');li.textContent=n;ol.appendChild(li);});
    try{const v=localStorage.getItem('swaii-bidtag')||localStorage.getItem('swaii-name');if(v&&!$('#aubookn').value)$('#aubookn').value=v;}catch(_){}},
  async sign(e){e.preventDefault();const n=$('#aubookn').value.trim(),st=$('#aubookst');if(!n||!NET.ready)return;st.textContent='Signing…';
    const {error}=await NET.sb.from('auction_signins').insert({name:n.slice(0,20),visitor_id:NET.me});if(error){st.textContent='Didn’t go through. Try again.';return;}
    st.textContent='You’re on the board for tonight.';try{localStorage.setItem('swaii-name',n);}catch(_){}TRACK.add('signin','auction');},
  caseUI(){const got=FACES.got.size,tot=FACES.spots.length,open=got>=tot;const sc=SITE.secret||{};
    $('#aucasel').hidden=open;$('#aucaseo').hidden=!open;$('#aucasec').textContent=got+' of '+tot+' faces found';
    if(open){$('#aucaset').textContent=sc.title||'You looked closer than most.';$('#aucasex').textContent=sc.text||'The next piece goes to the Nobody List before anyone else sees it. Get on it and you’re on the inside.';}},
  gavel(){gavelT=1;shakeT=1;const c=SND.ctx;if(c&&SND.on){const t=c.currentTime;const o=c.createOscillator(),gn=c.createGain();o.type='sine';o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(55,t+.18);
    gn.gain.setValueAtTime(.9,t);gn.gain.exponentialRampToValueAtTime(.001,t+.35);o.connect(gn).connect(SND.out);o.start(t);o.stop(t+.4);
    const b=c.createBuffer(1,c.sampleRate*.05,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,3);
    const s=c.createBufferSource();s.buffer=b;const f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=1800;const g2=c.createGain();g2.gain.value=.7;s.connect(f).connect(g2).connect(SND.out);s.start(t);}
    TRACK.add('gavel','auction');}};
// live auction data
const AUC={a:null,ch:null,loadedImg:null,
  state(){const a=this.a,now=Date.now();if(!a||a.status==='cancelled')return{mode:'none'};
    const st=new Date(a.starts_at).getTime(),en=new Date(a.ends_at).getTime();
    const mode=a.status==='ended'||now>=en?'done':now<st?'soon':'live';const left=Math.max(0,(mode==='soon'?st:en)-now);
    const s=Math.floor(left/1000),d=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60),sec=s%60;
    const clock=(d?d+'D ':'')+String(h).padStart(2,'0')+':'+String(m).padStart(2,'0')+':'+String(sec).padStart(2,'0');
    return{mode,a,clock,left};},
  async load(){if(!NET.ready)return;const {data,error}=await NET.sb.from('auctions').select('*').neq('status','cancelled').order('created_at',{ascending:false}).limit(1);
    if(error){console.error(error);return;}const a=data&&data[0];
    this.a=a&&(a.status==='live'||Date.now()-new Date(a.ends_at).getTime()<3*86400e3)?a:null;this.apply();},
  sub(){if(!NET.ready||this.ch)return;this.ch=NET.sb.channel('auctions-live').on('postgres_changes',{event:'*',schema:'public',table:'auctions'},p=>{
      const n=p.new;if(!n||!n.id)return;const prev=this.a;if(n.status==='cancelled'){if(prev&&prev.id===n.id){this.a=null;this.apply();}return;}
      this.a=n;this.apply();if(prev&&prev.id===n.id&&n.bid_count>prev.bid_count)this.pinged(n);}).subscribe();},
  pinged(n){const el=$('#aupill');if(el){el.classList.remove('flash');void el.offsetWidth;el.classList.add('flash');}
    if(SND.ctx&&SND.on){const c=SND.ctx,o=c.createOscillator(),gn=c.createGain();o.type='triangle';o.frequency.value=180;gn.gain.setValueAtTime(.25,c.currentTime);gn.gain.exponentialRampToValueAtTime(.001,c.currentTime+.25);o.connect(gn).connect(SND.out);o.start();o.stop(c.currentTime+.3);}},
  apply(){const s=this.state();const a=this.a;
    if(a&&a.image&&this.loadedImg!==a.image){this.loadedImg=a.image;loader.load(a.image,t=>{t.colorSpace=THREE.SRGBColorSpace;auLotMat.map=t;auLotMat.needsUpdate=true;});}
    if(auLot){auLot.visible=!!(a&&a.image);auPlac.visible=!auLot.visible;}
    drawBoard();drawTicker();this.ui();},
  ui(){const s=this.state(),p=$('#aupill');
    if(p){p.hidden=s.mode!=='live'&&s.mode!=='soon';if(!p.hidden)p.textContent=(s.mode==='live'?'● LIVE AUCTION · $'+(s.a.current_bid||s.a.start_price).toLocaleString():'AUCTION OPENS · '+s.clock);}
    expansion?.updateAuction();if(cur!=='auction')return;const live=s.mode!=='none';$('#auempty').hidden=live;$('#aulive').hidden=!live;if(!live)return;const a=s.a;
    $('#autitle').textContent=a.title;
    $('#aucurl').textContent=s.mode==='done'?(a.current_bid?'Sold for':'Closed'):s.mode==='soon'?'Starting bid':'Current bid';
    $('#aucur').textContent='$'+(a.current_bid||a.start_price).toLocaleString();
    $('#autag').textContent=a.current_tag?(s.mode==='done'?'to ':'by ')+a.current_tag:(s.mode==='live'?'No bids yet':'');
    $('#auclkl').textContent=s.mode==='soon'?'Opens in':s.mode==='done'?'Ended':'Ends in';$('#auclk').textContent=s.mode==='done'?'—':s.clock;
    $('#auclk').classList.toggle('hot',s.mode==='live'&&s.left<120000);
    const watch=Object.values(GHOSTS.others).filter(o=>o.x>30&&o.x<60).length+1;
    $('#aumeta').textContent=[a.bid_count+' bid'+(a.bid_count===1?'':'s'),'Raises of $'+a.min_raise,watch+' watching','Last-minute bids add 2 minutes'].join(' · ');
    const form=$('#auform');form.hidden=s.mode!=='live';
    const need=a.current_bid?a.current_bid+a.min_raise:a.start_price;const amt=$('#auamt');amt.min=need;amt.step=a.min_raise;if(!amt.value||+amt.value<need)amt.value=need;
    const ol=$('#aurecent');ol.textContent='';(a.recent||[]).forEach(r=>{const li=document.createElement('li');const b=document.createElement('b');b.textContent='$'+Number(r.amount).toLocaleString();li.append(b,' '+r.tag);ol.appendChild(li);});},
  focusBid(){setSheet(false);const s=this.state();if(s.mode!=='live')return;const f=$('#auamt');if(f){f.scrollIntoView({block:'center',behavior:'smooth'});setTimeout(()=>f.focus({preventScroll:true}),250);}
    const fm=$('#auform');if(fm){fm.classList.remove('nudge');void fm.offsetWidth;fm.classList.add('nudge');}},
  async bid(e){e.preventDefault();const st=$('#aust'),btn=$('#aubid');const a=this.a;if(!a||!NET.ready)return;
    const amount=parseInt($('#auamt').value,10),tag=$('#autagin').value.trim(),contact=$('#aucontact').value.trim();
    const mode=this.state().mode,need=a.current_bid?a.current_bid+a.min_raise:a.start_price;
    if(mode!=='live'||!Number.isFinite(amount)||amount<need||!tag||!contact){st.textContent='Check the current minimum and your contact details.';return;}
    if(!window.confirm('Place a binding $'+amount.toLocaleString()+' bid on “'+a.title+'”? If you win, you are promising to pay.'))return;
    btn.disabled=true;st.textContent='Placing it…';
    const {data,error}=await NET.sb.rpc('place_bid',{p_auction:a.id,p_amount:amount,p_tag:tag,p_contact:contact,p_visitor:NET.me});btn.disabled=false;
    if(error||!data){st.textContent='Couldn’t place it. Try again.';console.error(error);return;}
    if(!data.ok){st.textContent=data.error;if(data.need)$('#auamt').value=data.need;return;}
    try{localStorage.setItem('swaii-bidtag',tag);localStorage.setItem('swaii-bidc',contact);}catch(_){}
    st.textContent=data.extended?'You’re on top. Clock got 2 more minutes.':'You’re on top. If someone beats you, you’ll see it here.';TRACK.add('bid',a.title,{amount});this.load();}};
setInterval(()=>{if(AUC.a){drawBoard();AUC.ui();}},1000);


/* ---------------------------------------------------- THE THEATER (its own space, through the marquee door) */
const TH={x:-40,z:0,w:12,d:14,h:6};const INTH=k=>k==='theater';
const THV={list:[],cur:0,playing:false,screenCtx:null,screenTex:null,beam:null,dust:null,reels:[],house:[],kern:[],screen:null,lightsK:1};
function ytId(s){const m=String(s||'').match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/);return m?m[1]:(/^[\w-]{11}$/.test(s||'')?s:null);}
function theaterList(){const out=[];{const d=(SITE.sanctuary||{}).documentary;const id=d&&ytId(d.link||'');if(id)out.push({id,title:d.title||'Sanctuary Sessions · documentary'});}(SITE.videos||[]).forEach(v=>{const id=ytId(v.link||v.id);if(id&&!out.find(o=>o.id===id))out.push({id,title:v.title&&v.title!=='Latest'?v.title:'Latest from @jonswaii'});});
  if(!out.length&&SITE.latestVideoId)out.push({id:SITE.latestVideoId,title:'Latest from @jonswaii'});return out;}
function drawScreen(){const x=THV.screenCtx;if(!x)return;const W=1280,H=720;x.fillStyle='#0a0a0b';x.fillRect(0,0,W,H);
  const v=THV.list[THV.cur];x.textAlign='center';
  if(THV.thumb){x.globalAlpha=.35;x.drawImage(THV.thumb,0,0,W,H);x.globalAlpha=1;}
  x.fillStyle='rgba(0,0,0,.35)';x.fillRect(0,0,W,H);
  x.fillStyle='#f3ead8';x.font='34px "IBM Plex Mono", monospace';x.fillText('NOW SHOWING',W/2,230);
  x.font='64px "Archivo Black"';x.fillText(v?v.title.toUpperCase().slice(0,30):'COMING SOON',W/2,320);
  x.beginPath();x.arc(W/2,470,70,0,7);x.fillStyle='rgba(215,0,21,.9)';x.fill();x.fillStyle='#fff';x.beginPath();x.moveTo(W/2-22,435);x.lineTo(W/2-22,505);x.lineTo(W/2+38,470);x.closePath();x.fill();
  x.font='30px "IBM Plex Mono", monospace';x.fillStyle='#f3ead8';x.fillText('CLICK TO PLAY',W/2,590);THV.screenTex.needsUpdate=true;}
function theaterDoor(){
  const g=new THREE.Group();g.position.set(-4.85,0,ROOM.z1-.01);g.rotation.y=Math.PI;scene.add(g);
  const blk=std({color:'#2a0d0e',roughness:.4}),brass=std({color:'#b08d57',metalness:1,roughness:.3});
  box(1.25,2.4,.06,std({color:'#1a0809',roughness:.5}),[0,1.2,.03],g);box(1.05,2.25,.05,blk,[0,1.13,.07],g);
  const kn=cyl(.03,.03,.05,brass,[.4,1.05,.11],g,20);kn.rotation.x=Math.PI/2;
  const c=cnv(768,256),x=c.getContext('2d');x.fillStyle='#f6f1e4';x.fillRect(0,0,768,256);
  for(let i=0;i<24;i++){x.fillStyle='#ffd36b';x.beginPath();x.arc(20+i*31.5,16,7,0,7);x.fill();x.beginPath();x.arc(20+i*31.5,240,7,0,7);x.fill();}
  x.fillStyle='#d70015';x.font='34px "IBM Plex Mono", monospace';x.textAlign='center';x.fillText('NOW SHOWING',384,92);x.fillStyle='#111';x.font='64px "Archivo Black"';x.fillText('THE THEATER',384,170);
  const t=tex(c);const mq=new THREE.Mesh(new THREE.PlaneGeometry(1.5,.5),std({map:t,emissive:'#fff3d0',emissiveMap:t,emissiveIntensity:.9}));mq.position.set(0,2.75,.08);g.add(mq);
  box(1.56,.56,.06,std({color:'#1a0809'}),[0,2.75,.04],g);
  const l=new THREE.PointLight('#ffd36b',1.8,3.2);l.position.set(0,2.4,.6);g.add(l);
  addItem('thdoor',g,{w:1.6,h:3.0,kind:'thdoor',center:new THREE.Vector3(-4.85,1.45,ROOM.z1),normal:new THREE.Vector3(0,0,-1),title:'The theater',meta:'Now showing.'});
}
function theaterRoom(){
  THV.list=theaterList();
  const W=TH.w,D=TH.d,H=TH.h,X=TH.x,Z=TH.z;const g=new THREE.Group();g.position.set(X,0,Z);scene.add(g);
  const wallM=std({color:'#1c0a0b',roughness:.95}),floorM=std({color:'#2a0f12',roughness:.95}),ceil=std({color:'#0b0606',roughness:1});
  box(W,.02,D,floorM,[0,0,0],g);box(W,.02,D,ceil,[0,H,0],g);box(.1,H,D,wallM,[-W/2,H/2,0],g);box(.1,H,D,wallM,[W/2,H/2,0],g);box(W,H,.1,wallM,[0,H/2,-D/2],g);box(W,H,.1,wallM,[0,H/2,D/2],g);
  printCrate('pbth',[X+W/2-.6,0,Z+D/2-1.4],-Math.PI/2,true);
  // the screen, framed by red curtains
  const sc=cnv(1280,720);THV.screenCtx=sc.getContext('2d');THV.screenTex=tex(sc);
  box(7.6,4.4,.08,std({color:'#050505'}),[0,3.0,-D/2+.06],g);
  THV.screen=new THREE.Mesh(new THREE.PlaneGeometry(7.2,4.05),new THREE.MeshBasicMaterial({map:THV.screenTex,toneMapped:false}));THV.screen.position.set(X,3.0,Z-D/2+.11);scene.add(THV.screen);
  const cur_=std({color:'#7a0d12',roughness:.85});
  for(const s of [-1,1])for(let i=0;i<7;i++){const f=cyl(.16,.16,5.4,cur_,[s*(4.0+i*.22),2.7,-D/2+.25+(i%2)*.06],g,10);}
  box(9.6,.7,.3,cur_,[0,5.4,-D/2+.25],g);
  // seats
  const red=std({color:'#8b1219',roughness:.8}),dk=std({color:'#140809',roughness:.6});
  for(let r=0;r<4;r++)for(let s=0;s<8;s++){const sx=-3.85+s*1.1,sz=-1.6+r*1.35,lift=r*.18;
    if(r>0)box(1.1,.02,1.35,floorM,[sx,lift,sz],g);
    box(.62,.12,.55,red,[sx,.48+lift,sz],g);box(.62,.7,.1,red,[sx,.85+lift,sz+.27],g);box(.08,.25,.55,dk,[sx-.35,.6+lift,sz],g);}
  // the projector booth high on the back wall, reels spinning
  const bb=new THREE.Group();bb.position.set(0,4.55,D/2-.45);g.add(bb);box(2.0,1.2,.8,std({color:'#0d0b0b',roughness:.6}),[0,0,0],bb);
  const win=new THREE.Mesh(new THREE.PlaneGeometry(1.7,.85),std({color:'#ffcf8a',emissive:'#ffb85c',emissiveIntensity:.5,transparent:true,opacity:.55}));win.position.set(0,0,-.41);win.rotation.y=Math.PI;bb.add(win);
  const al=std({color:'#c9cbcf',metalness:1,roughness:.3});
  for(const sx of [-.45,.45]){const rl=new THREE.Group();rl.position.set(sx,.1,-.48);bb.add(rl);const d_=cyl(.3,.3,.03,al,[0,0,0],rl,32);d_.rotation.x=Math.PI/2;
    for(let k=0;k<3;k++){const sp_=box(.04,.5,.035,std({color:'#1a1a1a'}),[0,0,-.02],rl);sp_.rotation.z=k*Math.PI/3;}THV.reels.push(rl);}
  const lens=cyl(.07,.07,.12,std({color:'#111',emissive:'#fff1d0',emissiveIntensity:1.2}),[0,-.25,-.48],bb,24);lens.rotation.x=Math.PI/2;
  // the beam
  const from=new THREE.Vector3(X,4.3,Z+D/2-.95),to=new THREE.Vector3(X,3.0,Z-D/2+.15),len=from.distanceTo(to);
  const bgeo=new THREE.CylinderGeometry(3.6,.08,len,40,1,true);bgeo.translate(0,-len/2,0);
  THV.beam=new THREE.Mesh(bgeo,new THREE.MeshBasicMaterial({color:'#fff3dc',transparent:true,opacity:.025,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));
  THV.beam.position.copy(from);THV.beam.lookAt(to);THV.beam.rotateX(-Math.PI/2);scene.add(THV.beam);
  {const n=320,pos=new Float32Array(n*3);for(let i=0;i<n;i++){const t=Math.random();const p=from.clone().lerp(to,t);const r=.1+3.0*t;pos[i*3]=p.x+(Math.random()-.5)*r*1.6;pos[i*3+1]=p.y+(Math.random()-.5)*r*.9;pos[i*3+2]=p.z;}
   const dg=new THREE.BufferGeometry();dg.setAttribute('position',new THREE.BufferAttribute(pos,3));THV.dust=new THREE.Points(dg,new THREE.PointsMaterial({color:'#fff1d8',size:.016,transparent:true,opacity:.2,depthWrite:false,blending:THREE.AdditiveBlending}));scene.add(THV.dust);}
  // house lights: sconces along the side walls
  for(const sx of [-1,1])for(let i=0;i<3;i++){const z=-4+i*4;const m=box(.06,.35,.2,std({color:'#3a1a12',emissive:'#ffb070',emissiveIntensity:1}),[sx*(W/2-.08),3.2,z],g);
    const l=new THREE.PointLight('#ffb070',3.2,7,1.6);l.position.set(X+sx*(W/2-.6),3.2,Z+z);scene.add(l);THV.house.push({l,m});}
  const fill=new THREE.PointLight('#ffd8b0',2.5,14,1.4);fill.position.set(X,4.5,Z+2);scene.add(fill);THV.house.push({l:fill,m:null,base:2.5});
  // the poster wall on the left
  const pw=new THREE.Group();pw.position.set(X-W/2+.07,0,Z-.5);pw.rotation.y=Math.PI/2;scene.add(pw);
  const slots=Math.max(3,THV.list.length);for(let i=0;i<Math.min(slots,4);i++){const v=THV.list[i];const px=-(Math.min(slots,4)-1)*.75+i*1.5;
    const pc=cnv(400,600),pxc=pc.getContext('2d');const pt=tex(pc);
    const paint=img=>{pxc.fillStyle='#111';pxc.fillRect(0,0,400,600);if(img){const s=Math.max(400/img.width,420/img.height);pxc.drawImage(img,200-img.width*s/2,40,img.width*s,img.height*s);}
      pxc.fillStyle='rgba(0,0,0,.55)';pxc.fillRect(0,440,400,160);pxc.fillStyle='#ffd36b';pxc.font='22px "IBM Plex Mono", monospace';pxc.textAlign='center';pxc.fillText(v?'NOW SHOWING':'COMING SOON',200,30);
      pxc.fillStyle='#f3ead8';pxc.font='34px "Archivo Black"';const t=(v?v.title:'Next one').toUpperCase();pxc.fillText(t.slice(0,18),200,500);if(t.length>18)pxc.fillText(t.slice(18,36),200,540);
      pxc.font='18px "IBM Plex Mono", monospace';pxc.fillStyle='#bdb7ab';pxc.fillText(v?'TAP TO PLAY':'@JONSWAII',200,580);pt.needsUpdate=true;};
    paint(null);if(v){const im=new Image();im.crossOrigin='anonymous';im.onload=()=>{paint(im);if(i===THV.cur){THV.thumb=im;drawScreen();}};im.src='https://i.ytimg.com/vi/'+v.id+'/hqdefault.jpg';}
    box(1.0,1.45,.05,std({color:'#b08d57',metalness:1,roughness:.35}),[px,2.2,0],pw);
    const pm=new THREE.Mesh(new THREE.PlaneGeometry(.9,1.35),new THREE.MeshBasicMaterial({map:pt,toneMapped:false}));pm.position.set(px,2.2,.03);pw.add(pm);
    pm.userData.key='thposter';pm.userData.vid=v?i:-1;pickables.push(pm);}
  ITEMS.thposter={obj:pw,kind:'thposter',title:'Posters'};
  const pl=new THREE.SpotLight('#ffe6c8',8,7,.7,.8,1.4);pl.position.set(X-W/2+2.5,5.3,Z-.5);pl.target.position.set(X-W/2,2.2,Z-.5);scene.add(pl,pl.target);
  // popcorn machine, front right
  {const pg=new THREE.Group();pg.position.set(X+W/2-1.0,0,Z-4.6);pg.rotation.y=-.6;scene.add(pg);
   const redM=std({color:'#c8161d',roughness:.4}),gold=std({color:'#d9a92b',metalness:.8,roughness:.3});
   box(.7,.9,.55,redM,[0,.45,0],pg);for(const sx of [-.3,.3])cyl(.05,.05,.02,std({color:'#111'}),[sx,.03,.3],pg,16);
   const gl=std({color:'#ffe9b0',transparent:true,opacity:.18,roughness:.05,depthWrite:false});box(.66,.7,.5,gl,[0,1.25,0],pg);
   box(.7,.06,.55,gold,[0,.92,0],pg);box(.7,.18,.55,redM,[0,1.69,0],pg);
   const pc2=cnv(512,128),px2=pc2.getContext('2d');px2.fillStyle='#c8161d';px2.fillRect(0,0,512,128);px2.fillStyle='#ffe08a';px2.font='72px "Archivo Black"';px2.textAlign='center';px2.fillText('POPCORN',256,95);
   const sg=new THREE.Mesh(new THREE.PlaneGeometry(.66,.16),std({map:tex(pc2),emissive:'#ffcf6b',emissiveMap:tex(pc2),emissiveIntensity:.6}));sg.position.set(0,1.69,.28);pg.add(sg);
   const pile=std({color:'#fff4d6',roughness:.9});for(let i=0;i<60;i++){const k=new THREE.Mesh(new THREE.IcosahedronGeometry(.025,0),pile);k.position.set((Math.random()-.5)*.6,.96+Math.random()*.08,(Math.random()-.5)*.44);pg.add(k);}
   const kettle=cyl(.12,.09,.12,std({color:'#c9cbcf',metalness:1,roughness:.3}),[0,1.45,0],pg,24);
   const lamp_=new THREE.PointLight('#ffcf6b',1.2,2);lamp_.position.set(0,1.4,0);pg.add(lamp_);
   const hit=new THREE.Mesh(new THREE.BoxGeometry(.8,1.8,.7),new THREE.MeshBasicMaterial({visible:false}));hit.position.set(0,.9,0);pg.add(hit);
   THV.popAt=new THREE.Vector3(X+W/2-1.0,1.5,Z-4.6);
   addItem('thpop',pg,{w:.8,h:1.8,kind:'thpop',center:THV.popAt.clone(),normal:new THREE.Vector3(-1,0,0),title:'Popcorn',meta:''});}
  // ticket booth by the entrance
  {const tb=new THREE.Group();tb.position.set(X-W/2+1.2,0,Z+D/2-1.6);tb.rotation.y=Math.PI*.75;scene.add(tb);
   const wd=std({color:'#3a1410',roughness:.5}),gold=std({color:'#d9a92b',metalness:.8,roughness:.3});
   box(1.3,1.1,.8,wd,[0,.55,0],tb);box(1.3,.05,.8,gold,[0,1.1,0],tb);box(.08,1.0,.08,gold,[-.6,1.6,.36],tb);box(.08,1.0,.08,gold,[.6,1.6,.36],tb);box(1.3,.35,.8,wd,[0,2.25,0],tb);
   const gl=std({color:'#ffe9b0',transparent:true,opacity:.12,depthWrite:false});box(1.1,.95,.02,gl,[0,1.6,.38],tb);
   const tc=cnv(512,128),tx=tc.getContext('2d');tx.fillStyle='#1a0809';tx.fillRect(0,0,512,128);tx.fillStyle='#ffd36b';tx.shadowColor='#ffd36b';tx.shadowBlur=18;tx.font='70px "Archivo Black"';tx.textAlign='center';tx.fillText('TICKETS',256,92);
   const ts=new THREE.Mesh(new THREE.PlaneGeometry(1.1,.27),new THREE.MeshBasicMaterial({map:tex(tc),toneMapped:false}));ts.position.set(0,2.25,.41);tb.add(ts);
   const roll=cyl(.09,.09,.12,std({color:'#e8d9b8',roughness:.8}),[.35,1.18,.2],tb,20);roll.rotation.z=Math.PI/2;
   const tl=new THREE.PointLight('#ffd36b',1.2,2.5);tl.position.set(0,1.8,.8);tb.add(tl);
   addItem('thtix',tb,{w:1.4,h:2.4,kind:'thtix',center:new THREE.Vector3(X-W/2+1.2,1.4,Z+D/2-1.6),normal:new THREE.Vector3(.7,0,-.7),title:'Tickets',meta:''});}
  drawScreen();
  const sh=new THREE.Mesh(new THREE.PlaneGeometry(7.4,4.2),new THREE.MeshBasicMaterial({visible:false}));sh.position.set(X,3.0,Z-D/2+.13);scene.add(sh);sh.userData.key='theater';pickables.push(sh);
  addItem('theater',THV.screen,{w:7.4,h:4.2,kind:'theater',center:new THREE.Vector3(X,3.0,Z-D/2),normal:new THREE.Vector3(0,0,1),title:'The theater',meta:'Tap the screen to play. Grab a ticket on the way in.',
    pose:{pos:new THREE.Vector3(X,2.15,Z+3.4),look:new THREE.Vector3(X,2.9,Z-D/2)}});
}
function thLights(on){THV.lightsK=on?1:.06;}
function thPlay(i){if(typeof i==='number'&&THV.list[i])THV.cur=i;const v=THV.list[THV.cur];if(!v){open(SITE.youtube||'https://www.youtube.com/@jonswaii','_blank');return;}
  if(!au.paused)au.pause();DM.stop();THV.playing=true;thLights(false);setSheet(true);
  const box_=$('#thv');box_.hidden=false;box_.innerHTML='';const f=document.createElement('iframe');f.src='https://www.youtube-nocookie.com/embed/'+v.id+'?autoplay=1&playsinline=1&rel=0&modestbranding=1';
  f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;f.title=v.title;box_.appendChild(f);
  anim=null;tweenTo(focusPose(ITEMS.theater),900);TRACK.add('video',v.id);thUI();}
function thStop(){if(!THV.playing)return;THV.playing=false;thLights(true);const b=$('#thv');b.innerHTML='';b.hidden=true;thUI();}
function thFrame(){const b=$('#thv');if(!THV.playing||!b||!THV.screen)return;const s=THV.screen,hw=3.6,hh=2.025;
  const pts=[[-hw,hh],[hw,hh],[hw,-hh],[-hw,-hh]].map(([x,y])=>new THREE.Vector3(s.position.x+x,s.position.y+y,s.position.z).project(camera));
  const xs=pts.map(p=>(p.x+1)/2*innerWidth),ys=pts.map(p=>(1-p.y)/2*innerHeight);const l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...ys),bt=Math.max(...ys);
  if(pts.some(p=>p.z>1)){b.style.opacity=0;return;}b.style.opacity=1;b.style.left=l+'px';b.style.top=t+'px';b.style.width=(r-l)+'px';b.style.height=(bt-t)+'px';}
function thUI(){if(cur!=='theater')return;const v=THV.list[THV.cur];$('#thnow').textContent=v?v.title:'Nothing showing yet';
  $('#thplay').textContent=THV.playing?'■ Stop':'▶ Play';const ol=$('#thlist');ol.textContent='';
  THV.list.forEach((x,i)=>{const b=document.createElement('button');b.type='button';b.className='thitem'+(i===THV.cur?' on':'');b.textContent=x.title;b.onclick=()=>thPlay(i);ol.appendChild(b);});}
function thPop(){const c=SND.ctx;const n=26;for(let i=0;i<n;i++){const m=new THREE.Mesh(new THREE.IcosahedronGeometry(.03,0),new THREE.MeshStandardMaterial({color:'#fff4d6',roughness:.9,transparent:true}));
    m.position.copy(THV.popAt);m.userData.v=new THREE.Vector3((Math.random()-.5)*.05,.05+Math.random()*.05,(Math.random()-.5)*.05);m.userData.life=1+Math.random()*.6;m.userData.delay=i*2;scene.add(m);THV.kern.push(m);
    if(c&&SND.on){const t=c.currentTime+i*.035+Math.random()*.03;const b=c.createBuffer(1,c.sampleRate*.02,c.sampleRate),d=b.getChannelData(0);for(let k=0;k<d.length;k++)d[k]=(Math.random()*2-1)*Math.pow(1-k/d.length,4);
      const s=c.createBufferSource();s.buffer=b;const f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=1500+Math.random()*1500;const gn=c.createGain();gn.gain.value=.5;s.connect(f).connect(gn).connect(SND.out);s.start(t);}}
  TRACK.add('popcorn','theater');}
function thTick(){THV.kern=THV.kern.filter(m=>{if(m.userData.delay>0){m.userData.delay--;m.visible=false;return true;}m.visible=true;m.userData.v.y-=.0035;m.position.add(m.userData.v);
    if(m.position.y<.03){m.position.y=.03;m.userData.v.set(0,0,0);}m.userData.life-=.008;m.material.opacity=Math.max(0,Math.min(1,m.userData.life));if(m.userData.life<=0){scene.remove(m);m.geometry.dispose();return false;}return true;});
  if(!THV.beam)return;const target=THV.playing?.07:.02;THV.beam.material.opacity+=(target-THV.beam.material.opacity)*.05;THV.dust.material.opacity=THV.beam.material.opacity*3;
  THV.dust.rotation.z+=.0002;THV.reels.forEach((r,i)=>{if(THV.playing)r.rotation.z-=.05*(i?1.3:1);});
  THV.house.forEach(h=>{const base=h.base||3.2;h.l.intensity+=(base*THV.lightsK-h.l.intensity)*.05;if(h.m)h.m.material.emissiveIntensity=THV.lightsK;});
  if(THV.screen)THV.screen.material.color.setScalar(THV.playing?.2:1);thFrame();}
function ticket(){const v=THV.list[THV.cur];const c=$('#tixc'),x=c.getContext('2d'),W=900,H=360;
  x.fillStyle='#f3e6c4';x.fillRect(0,0,W,H);x.fillStyle='#d70015';x.fillRect(0,0,W,58);x.fillRect(0,H-40,W,40);
  x.setLineDash([10,10]);x.strokeStyle='#8a6d45';x.lineWidth=3;x.beginPath();x.moveTo(680,58);x.lineTo(680,H-40);x.stroke();x.setLineDash([]);
  x.fillStyle='#fff';x.font='30px "Archivo Black"';x.textAlign='left';x.fillText('ADMIT ONE',30,40);x.textAlign='right';x.fillText('THE THEATER',W-30,40);
  x.textAlign='left';x.fillStyle='#1d1d1f';x.font='22px "IBM Plex Mono", monospace';x.fillText('JON SWAII PRESENTS',30,105);
  x.font='44px "Archivo Black"';const t=(v?v.title:'Coming soon').toUpperCase();x.fillText(t.slice(0,22),30,165);if(t.length>22)x.fillText(t.slice(22,44),30,212);
  const d=new Date();const row='ABCD'[Math.floor(Math.random()*4)],seat=1+Math.floor(Math.random()*8);
  x.font='24px "IBM Plex Mono", monospace';x.fillStyle='#48484a';x.fillText(d.toLocaleDateString([], {month:'short',day:'numeric',year:'numeric'}).toUpperCase()+'   ROW '+row+'   SEAT '+seat,30,270);
  x.textAlign='center';x.fillStyle='#1d1d1f';x.font='26px "Archivo Black"';x.fillText('No.',790,140);x.font='40px "Archivo Black"';x.fillText(String(Math.abs(NET.me.split('').reduce((a,ch)=>a*31+ch.charCodeAt(0)|0,7))%100000).padStart(5,'0'),790,195);
  x.font='18px "IBM Plex Mono", monospace';x.fillText('KEEP THIS',790,250);x.fillStyle='#fff';x.font='18px "IBM Plex Mono", monospace';x.fillText('jonswaii · nobody is watching',W/2,H-14);
  $('#tixd').showModal();TRACK.add('ticket',v?v.id:'');}

/* ---------------------------------------------------- CRUSH DEPTH: the room through the mouth */
const CD={x0:ROOM.x1,x1:ROOM.x1+5,z0:-9.6,z1:-5.4,h:4,zc:-7.5};
let portCtx,portTex,gaugeCtx,gaugeTex,depth=212;
function hull(w,h,txt){const c=cnv(w,h),x=c.getContext('2d');
  const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#1b1830');g.addColorStop(1,'#2c1f3d');x.fillStyle=g;x.fillRect(0,0,w,h);
  for(let i=0;i<w*h/700;i++){x.fillStyle=`rgba(${R(120,200)|0},${R(90,160)|0},${R(150,220)|0},${R(.02,.06)})`;x.fillRect(R(0,w),R(0,h),R(1,3),R(1,3));}
  x.strokeStyle='rgba(0,0,0,.55)';x.lineWidth=3;for(let px=0;px<w;px+=PX*1.2){x.beginPath();x.moveTo(px,0);x.lineTo(px,h);x.stroke();}
  for(let py=PX*.9;py<h;py+=PX*1.1){x.beginPath();x.moveTo(0,py);x.lineTo(w,py);x.stroke();}
  x.fillStyle='rgba(200,190,230,.25)';for(let px=PX*.1;px<w;px+=PX*.2)for(let py=PX*.95;py<h;py+=PX*1.1){x.beginPath();x.arc(px,py,3,0,7);x.fill();}
  for(let i=0;i<8;i++){const rx=R(0,w),ry=R(0,h*.6);const rg=x.createLinearGradient(rx,ry,rx,ry+R(80,260));rg.addColorStop(0,'rgba(150,70,30,.35)');rg.addColorStop(1,'rgba(150,70,30,0)');x.fillStyle=rg;x.fillRect(rx,ry,R(3,10),R(80,260));}
  (txt||[]).forEach(([t,tx,ty,sz,col,f])=>scrawl(x,t,tx,ty,sz,R(-.04,.04),col,f||'Permanent Marker',.85));
  return tex(c);}
function drawPort(t){const c=portCtx,s=256;const g=c.createRadialGradient(s/2,s*.2,10,s/2,s/2,s*.75);g.addColorStop(0,'#1d5d6e');g.addColorStop(.6,'#0b2233');g.addColorStop(1,'#040b12');c.fillStyle=g;c.fillRect(0,0,s,s);
  c.globalAlpha=.12;c.fillStyle='#bff';for(let i=0;i<4;i++){c.beginPath();const x0=s*.2+i*45+Math.sin(t*.0004+i)*20;c.moveTo(x0,0);c.lineTo(x0+30,0);c.lineTo(x0+70,s);c.lineTo(x0+40,s);c.fill();}
  c.globalAlpha=.7;c.fillStyle='#cfffff';for(let i=0;i<22;i++){const bx=(i*53+Math.sin(t*.001+i)*8)%s,by=s-((t*.03+i*37)%(s+20));c.beginPath();c.arc(bx,by,1.5+(i%3),0,7);c.fill();}
  c.globalAlpha=1;portTex.needsUpdate=true;}
function drawGauge(t){const c=gaugeCtx,s=256;c.fillStyle='#efe6cf';c.beginPath();c.arc(s/2,s/2,s/2,0,7);c.fill();
  c.strokeStyle='#2b2520';c.lineWidth=2;c.fillStyle='#2b2520';c.font='16px "IBM Plex Mono"';c.textAlign='center';
  for(let i=0;i<=10;i++){const a=Math.PI*.75+i*Math.PI*1.5/10;c.beginPath();c.moveTo(s/2+Math.cos(a)*100,s/2+Math.sin(a)*100);c.lineTo(s/2+Math.cos(a)*(i%5?90:82),s/2+Math.sin(a)*(i%5?90:82));c.stroke();
    if(i%2===0)c.fillText(String(i*50),s/2+Math.cos(a)*68,s/2+Math.sin(a)*68+6);}
  c.strokeStyle='#c41a12';c.lineWidth=8;c.beginPath();c.arc(s/2,s/2,104,Math.PI*.75+Math.PI*1.5*.8,Math.PI*2.25);c.stroke();
  c.font='13px "IBM Plex Mono"';c.fillText('DEPTH  m',s/2,s*.72);c.font='bold 18px "IBM Plex Mono"';c.fillText('-'+Math.round(depth),s/2,s*.82);
  const v=Math.min(.97,depth/500)+Math.sin(t*.02)*.006;const a=Math.PI*.75+v*Math.PI*1.5;
  c.strokeStyle='#111';c.lineWidth=4;c.beginPath();c.moveTo(s/2,s/2);c.lineTo(s/2+Math.cos(a)*92,s/2+Math.sin(a)*92);c.stroke();c.beginPath();c.arc(s/2,s/2,8,0,7);c.fillStyle='#111';c.fill();
  gaugeTex.needsUpdate=true;}
function floorStuff(){
  // blank canvases leaning on the right wall near the front, backs out
  const back=std({map:canvasBack(),roughness:.9}),edge=std({color:'#efe9dd',roughness:.9});
  [[1.0,1.3,3.35],[.8,1.0,3.55],[1.1,1.4,3.2]].forEach(([w,h,z],i)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,.035),[edge,edge,edge,edge,edge,back]);
    m.position.set(ROOM.x1-.18-i*.05,h/2*.98,z);m.rotation.y=-Math.PI/2;m.rotation.x=0;m.rotateX(-.13);m.castShadow=m.receiveShadow=true;scene.add(m);});
}

/* ---------------------------------------------------- covers: one per song, simple for now */
const COVERS=[];
function coverFor(i,title){i=0;for(const ch of String(title))i=(i*31+ch.charCodeAt(0))>>>0;i%=997;const s=512,c=cnv(s,s),x=c.getContext('2d');const r=mulberry(101+i*7);const Rr=(a,b)=>a+(b-a)*r();
  const cols=[PAL.orange,PAL.gold,PAL.purple,PAL.pink,PAL.blue,PAL.red,'#1d3b2f','#e9e2d0','#151311'];
  const bg=cols[(i*4+1)%cols.length];x.fillStyle=bg;x.fillRect(0,0,s,s);
  for(let k=0;k<1500;k++){x.fillStyle=`rgba(255,255,255,${Rr(0,.05)})`;x.fillRect(Rr(0,s),Rr(0,s),2,2);}
  const ink=(bg==='#e9e2d0')?PAL.black:'#f3ead8';
  const mode=i%3;
  if(mode===0){ // a face
    face(x,s*.5,s*.46,s*.85,{col:ink,fill:cols[(i*2+3)%cols.length],fillA:.6,fill2:cols[(i+5)%cols.length],third:i%2===0});}
  else if(mode===1){ // brushed bars
    for(let k=0;k<4;k++)brush(x,Rr(-40,60),Rr(60,380),Rr(300,520),Rr(30,90),Rr(-.3,.3),cols[(i+k*2+2)%cols.length],.85);
    eye(x,s*.5,s*.42,s*.16,0);}
  else{ // one big circle and drips
    x.fillStyle=cols[(i*3+2)%cols.length];x.beginPath();x.arc(s*.5,s*.42,s*.27,0,7);x.fill();
    for(let k=0;k<7;k++)drip(x,s*.32+k*s*.06,s*.6,cols[(i*3+2)%cols.length],Rr(20,110),Rr(5,10));}
  x.font=`${s*.05}px "Archivo Black"`;x.fillStyle=ink;x.fillText('JON SWAII',s*.06,s*.1);
  x.save();x.translate(s*.06,s*.9);x.rotate(-.03);x.font=`${Math.min(s*.11,s*1.2/Math.max(6,title.length))}px "Permanent Marker"`;x.fillStyle=ink;x.fillText(title,0,0);x.restore();
  x.strokeStyle='rgba(0,0,0,.25)';x.lineWidth=6;x.strokeRect(3,3,s-6,s-6);
  return c;}
function setLabel(i){if(!vinylC||!COVERS[i])return;const x=vinylC.getContext('2d'),s=1024;x.save();x.beginPath();x.arc(s/2,s/2,s*.16,0,7);x.clip();x.drawImage(COVERS[i],s/2-s*.16,s/2-s*.16,s*.32,s*.32);x.restore();
  x.fillStyle='#111';x.beginPath();x.arc(s/2,s/2,s*.012,0,7);x.fill();record.material[1].map.needsUpdate=true;}

/* ---------------------------------------------------- the listening room (through the left wall) */
const LR={x0:-12.2,x1:ROOM.x0,z0:-9.8,z1:1.2,h:4};const LRC=-6.5,LRM=(LR.z0+LR.z1)/2,BTZ=-1.35; // LRC: middle of the recording side. LRM: middle of the whole room. BTZ: the beat wall
const sleeves=[];let woofers=[],padMeshes=[],padGlow=new Array(16).fill(0);
function lrWall(w,h,fn){const c=cnv(w*PX,h*PX),x=c.getContext('2d');
  x.fillStyle='#3b2c26';x.fillRect(0,0,c.width,c.height);
  for(let i=0;i<c.width*c.height/500;i++){x.fillStyle=`rgba(${R(150,220)|0},${R(110,160)|0},${R(90,130)|0},${R(.02,.07)})`;x.fillRect(R(0,c.width),R(0,c.height),R(1,3),R(1,3));}
  const g=x.createLinearGradient(0,0,0,c.height);g.addColorStop(0,'rgba(0,0,0,.35)');g.addColorStop(.3,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.25)');x.fillStyle=g;x.fillRect(0,0,c.width,c.height);
  fn&&fn(x,c.width,c.height);return tex(c);}
function woodFloor(){const c=cnv(1024,1024),x=c.getContext('2d');
  for(let i=0;i<16;i++){const y=i*64;x.fillStyle=`hsl(${R(20,30)},${R(35,45)}%,${R(18,26)}%)`;x.fillRect(0,y,1024,64);
    for(let k=0;k<40;k++){x.strokeStyle=`rgba(0,0,0,${R(.05,.2)})`;x.beginPath();const yy=y+R(4,60);x.moveTo(0,yy);x.bezierCurveTo(300,yy+R(-4,4),700,yy+R(-4,4),1024,yy);x.stroke();}
    x.fillStyle='rgba(0,0,0,.5)';x.fillRect(0,y,1024,2);const off=R(0,1024);x.fillRect(off,y,2,64);}
  const t=tex(c,{rep:true});t.repeat.set(2,2);return t;}
function rugTex(){const s=1024,c=cnv(s,s*.66),x=c.getContext('2d'),h=c.height;x.fillStyle='#6b2420';x.fillRect(0,0,s,h);
  x.strokeStyle='#d9b26a';x.lineWidth=18;x.strokeRect(30,30,s-60,h-60);x.strokeStyle='#1d2a44';x.lineWidth=10;x.strokeRect(70,70,s-140,h-140);
  x.fillStyle='#d9b26a';for(let i=0;i<9;i++){x.save();x.translate(s/2,h/2);x.rotate(i*Math.PI/4.5);x.beginPath();x.ellipse(0,-90,30,90,0,0,7);x.fill();x.restore();}
  x.fillStyle='#1d2a44';x.beginPath();x.arc(s/2,h/2,48,0,7);x.fill();
  for(let i=0;i<20000;i++){x.fillStyle=`rgba(0,0,0,${R(.03,.12)})`;x.fillRect(R(0,s),R(0,h),2,2);}
  return tex(c);}
function neon(text,col){const c=cnv(1024,200),x=c.getContext('2d');x.font='120px "Permanent Marker"';x.textAlign='center';
  x.shadowColor=col;x.shadowBlur=30;x.fillStyle=col;x.fillText(text,512,140);x.shadowBlur=0;x.fillStyle='#fff3fb';x.fillText(text,512,140);return tex(c);}
function listeningRoom(){
  const W=LR.x1-LR.x0,D=LR.z1-LR.z0,g=new THREE.Group();scene.add(g);
  const mat=(t)=>std({map:t,roughness:.9});
  // far wall: the record wall
  const far=new THREE.Mesh(new THREE.PlaneGeometry(D,LR.h),mat(lrWall(D,LR.h,(x,w,h)=>{scrawl(x,'the words are the paintbrush',w*.08,h*.93,PX*.2,-.02,'#e9dccb','Reenie Beanie',.7);})));
  far.position.set(LR.x0,LR.h/2,LRM);far.rotation.y=Math.PI/2;g.add(far);
  const sA=new THREE.Mesh(new THREE.PlaneGeometry(W,LR.h),mat(lrWall(W,LR.h,(x,w,h)=>{face(x,w*.55,h*.42,PX*2.2,{col:'rgba(240,220,200,.35)'});})));sA.position.set(LR.x0+W/2,LR.h/2,LR.z0);g.add(sA);
  const sB=new THREE.Mesh(new THREE.PlaneGeometry(W,LR.h),mat(lrWall(W,LR.h,(x,w,h)=>{scrawl(x,'turn it up.',w*.5,h*.3,PX*.32,.03,PAL.pink,'Permanent Marker',.8);})));sB.position.set(LR.x0+W/2,LR.h/2,LR.z1);sB.rotation.y=Math.PI;g.add(sB);
  const nt=lrWall(D,LR.h);const nw=(z0,z1,y0,y1)=>{const m=seg(nt,D,LR.h,z0-LR.z0,z1-LR.z0,y0,y1);m.position.set(LR.x1-.02,(y0+y1)/2,(z0+z1)/2);m.rotation.y=-Math.PI/2;g.add(m);};
  nw(LR.z0,-7.7,0,LR.h);nw(-5.3,LR.z1,0,LR.h);nw(-7.7,-5.3,3.2,LR.h);
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(W,D),std({map:woodFloor(),roughness:.45}));fl.rotation.x=-Math.PI/2;fl.position.set(LR.x0+W/2,.003,LRM);fl.receiveShadow=true;g.add(fl);
  const ce=new THREE.Mesh(new THREE.PlaneGeometry(W,D),std({color:'#1f1714',roughness:.95}));ce.rotation.x=Math.PI/2;ce.position.set(LR.x0+W/2,LR.h,LRM);g.add(ce);
  const rug=new THREE.Mesh(new THREE.PlaneGeometry(3.4,2.3),std({map:rugTex(),roughness:1}));rug.rotation.x=-Math.PI/2;rug.rotation.z=Math.PI/2;rug.position.set(-9.2,.006,LRC);rug.receiveShadow=true;g.add(rug);
  // neon over the shelves
  const ne=new THREE.Mesh(new THREE.PlaneGeometry(2.6,.5),(onAir.mat=new THREE.MeshBasicMaterial({map:neon('ON AIR','#ff2a1f'),transparent:true,opacity:.35})));ne.position.set(LR.x0+.03,3.4,LRC);ne.rotation.y=Math.PI/2;g.add(ne);
  const nl=onAir.light=new THREE.PointLight('#ff2a1f',1,5,1.6);nl.position.set(LR.x0+.7,3.3,LRC);g.add(nl);
  tracks.forEach((t,i)=>{COVERS[i]=coverFor(i,t.title);});
  btns.forEach((b_,i)=>{const cv=b_.querySelector('.cv');if(cv&&COVERS[i])cv.style.backgroundImage=`url(${COVERS[i].toDataURL('image/jpeg',.7)})`;});
  // speakers either side of the console
  const cab=std({map:wood(),roughness:.5}),grille=std({color:'#141414',roughness:.9}),cone=std({color:'#0e0e0e',roughness:.6}),rim=std({color:'#8a8d91',metalness:1,roughness:.35});
  for(const z of [LRC-1.45,LRC+1.45]){const sp=new THREE.Group();sp.position.set(-11.75,0,z);sp.rotation.y=Math.PI/2;g.add(sp);
    box(.48,1.1,.42,cab,[0,.55,0],sp);box(.42,1.0,.01,grille,[0,.57,.212],sp);
    const w=cyl(.15,.15,.04,cone,[0,.38,.22],sp,40);w.rotation.x=Math.PI/2;const r1=new THREE.Mesh(new THREE.TorusGeometry(.155,.012,10,40),rim);r1.position.set(0,.38,.235);sp.add(r1);woofers.push(w);
    const m2=cyl(.09,.09,.04,cone,[0,.72,.22],sp,32);m2.rotation.x=Math.PI/2;woofers.push(m2);
    const tw=cyl(.03,.03,.03,rim,[0,.95,.22],sp,24);tw.rotation.x=Math.PI/2;}
  // couch on the side wall + floor lamp
  const fab=std({color:'#2f4a3a',roughness:.95});const C=new THREE.Group();C.position.set(-9.0,0,LR.z1-.5);C.rotation.y=0;g.add(C);
  box(2.1,.42,.85,fab,[0,.21,0],C);box(2.1,.5,.2,fab,[0,.62,.33],C);box(.2,.62,.85,fab,[-1.0,.31,0],C);box(.2,.62,.85,fab,[1.0,.31,0],C);
  for(const x of [-.5,.5])box(.95,.12,.7,std({color:'#36553f',roughness:.95}),[x,.47,-.04],C);
  const brass=std({color:'#b08d57',metalness:1,roughness:.35});
  cyl(.02,.02,1.55,brass,[-7.6,.78,LR.z1-.45],g,12);cyl(.15,.15,.02,brass,[-7.6,.01,LR.z1-.45],g,24);
  const shade=new THREE.Mesh(new THREE.CylinderGeometry(.16,.24,.28,32,1,true),std({color:'#f0d9a8',emissive:'#ffcf8a',emissiveIntensity:.8,side:THREE.DoubleSide,roughness:.8}));shade.position.set(-7.6,1.62,LR.z1-.45);g.add(shade);
  const lamp=new THREE.PointLight('#ffc27a',5,6,1.5);lamp.position.set(-7.6,1.55,LR.z1-.6);lamp.castShadow=false;g.add(lamp);
  const wash=new THREE.SpotLight('#ffe2b8',14,6,.65,.8,1.3);wash.position.set(-8.2,3.8,LRC);wash.target.position.set(LR.x0,1.9,LRC);g.add(wash,wash.target);
  const fillL=new THREE.PointLight('#ffb27a',2.2,8,1.4);fillL.position.set(-9,3.2,LRC);g.add(fillL);
  // the studio: desk, board, screen, booth, prints
  studio(g);
  beatWall(g);
  phonesTable(g);
  spDeck();
  // the room itself is a stop on the tour
  addItem('listen',new THREE.Group(),{kind:'listen',w:3,h:2,title:'The studio',meta:'Unreleased music, the booth, the SP and the beat store. Drag to look around.',
    pose:{pos:new THREE.Vector3(-7.35,1.62,LRC+.22),look:new THREE.Vector3(LR.x0,1.2,LRC+.1)}});
  // a sign by the door in the main room
  const sc=cnv(512,96),sx=sc.getContext('2d');sx.font='54px "Permanent Marker"';sx.fillStyle=PAL.black;sx.fillText('← THE STUDIO',10,66);
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(1.4,.26),std({map:tex(sc),transparent:true,roughness:.9}));sign.position.set(ROOM.x0+.03,3.5,-6.5);sign.rotation.y=Math.PI/2;scene.add(sign);
}
// the beat store wall: modeled and lit in Blender, light baked into one texture, so it costs the phone almost nothing
function beatWall(g){
  const w=new THREE.Group();w.position.set(LR.x0+.03,0,BTZ);w.rotation.y=Math.PI/2;g.add(w);
  import('three/addons/loaders/GLTFLoader.js').then(({GLTFLoader})=>new GLTFLoader().load('models/beatwall.glb?v=1',m=>{const t=loader.load('models/beatwall.jpg?v=1');t.colorSpace=THREE.SRGBColorSpace;t.flipY=false;t.anisotropy=4;
    m.scene.traverse(o=>{if(o.isMesh){o.material=new THREE.MeshBasicMaterial({map:t,toneMapped:false});o.userData.key='beats';o.castShadow=false;}});w.add(m.scene);})).catch(e=>console.error('beat wall',e));
  const hit=new THREE.Mesh(new THREE.BoxGeometry(3.3,3.1,.5),new THREE.MeshBasicMaterial({visible:false}));hit.position.set(0,1.55,.25);w.add(hit);
  addItem('beats',w,{w:3.2,h:2.6,kind:'beats',center:new THREE.Vector3(LR.x0+.3,1.6,BTZ),normal:new THREE.Vector3(1,0,0),title:'Beat store',meta:'Hear it, lease it or own it. Files hit you right after you pay.',
    pose:{pos:new THREE.Vector3(-8.1,1.62,BTZ),look:new THREE.Vector3(LR.x0,1.5,BTZ)}});
  const glow=new THREE.PointLight('#ff9a4e',7,5.5,1.5);glow.position.set(LR.x0+1.3,2.5,BTZ);g.add(glow);
  const fill=new THREE.PointLight('#ffdcb4',6,9,1.3);fill.position.set(-8.6,3.4,-2.4);g.add(fill);
  const key=new THREE.PointLight('#ffe3bd',7,7,1.3);key.position.set(-9.4,3.5,LRC);g.add(key);
  const r=new THREE.Mesh(new THREE.PlaneGeometry(3,2),std({map:rugTex(),roughness:1}));r.rotation.x=-Math.PI/2;r.rotation.z=Math.PI/2;r.position.set(-10.1,.006,BTZ);r.receiveShadow=true;g.add(r);
}
// the headphones: the fastest way into the beats, so they sit right where you walk in. Baked in Blender like the wall
const HPT=[-9.55,-5.95];
function phonesTable(g){
  const w=new THREE.Group();w.position.set(HPT[0],0,HPT[1]);w.rotation.y=Math.PI/2;g.add(w);
  import('three/addons/loaders/GLTFLoader.js').then(({GLTFLoader})=>new GLTFLoader().load('models/phones.glb?v=1',m=>{const t=loader.load('models/phones.jpg?v=1');t.colorSpace=THREE.SRGBColorSpace;t.flipY=false;t.anisotropy=4;
    m.scene.traverse(o=>{if(o.isMesh){o.material=new THREE.MeshBasicMaterial({map:t,toneMapped:false});o.userData.key='phones';o.castShadow=false;}});w.add(m.scene);})).catch(e=>console.error('headphones',e));
  const hit=new THREE.Mesh(new THREE.BoxGeometry(.85,1.3,.85),new THREE.MeshBasicMaterial({visible:false}));hit.position.set(0,.65,0);w.add(hit);
  const sh=new THREE.Mesh(new THREE.CircleGeometry(.5,40),new THREE.MeshBasicMaterial({color:'#000',transparent:true,opacity:.38,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.y=.008;w.add(sh);
  addItem('phones',w,{w:.9,h:1.2,kind:'phones',center:new THREE.Vector3(HPT[0],1,HPT[1]),normal:new THREE.Vector3(1,0,0),title:'The headphones',meta:'Put them on and swipe through the beats.',
    pose:{pos:new THREE.Vector3(HPT[0]+1.5,1.5,HPT[1]),look:new THREE.Vector3(HPT[0],.98,HPT[1])}});
}
function spDeck(){
  const g=new THREE.Group();g.position.set(-11.3,.785,-5.6);g.rotation.y=Math.PI/2;scene.add(g);
  const body=std({color:'#2d2f33',roughness:.55,metalness:.2}),panel_=std({color:'#1b1c1f',roughness:.5}),knob=std({color:'#111',roughness:.4});
  box(.2,.05,.27,body,[0,.025,0],g);box(.19,.004,.26,panel_,[0,.052,0],g);
  const scr=new THREE.Mesh(new THREE.PlaneGeometry(.06,.025),std({color:'#ff6a2b',emissive:'#ff6a2b',emissiveIntensity:.9}));scr.rotation.x=-Math.PI/2;scr.position.set(-.04,.055,-.1);g.add(scr);
  for(let k=0;k<4;k++){const kn=cyl(.008,.008,.012,knob,[-.06+k*.04,.06,-.06],g,16);}
  for(let r=0;r<4;r++)for(let c=0;c<4;c++){const i=r*4+c;const pm=std({color:'#4a4b52',emissive:'#ff6a2b',emissiveIntensity:0,roughness:.8});
    const pad=box(.034,.008,.034,pm,[-.06+c*.04,.058,-.01+r*.04],g);pad.userData.pad=i;padMeshes[i]=pad;}
  addItem('sp',g,{w:.42,h:.28,kind:'sp',center:new THREE.Vector3(-11.3,.84,-5.6),normal:new THREE.Vector3(1,0,0),title:'SP-404',meta:'Top rows are drums. Bottom rows chop up the record that’s on.'});
}

const onAir={mat:null,light:null};let dawCtx=null,dawTex=null,meters=[];
function foam(x,y,z,w,h,rotY,parent){const fm=std({color:'#2b2b2e',roughness:1});const gg=new THREE.Group();gg.position.set(x,y,z);gg.rotation.y=rotY;parent.add(gg);
  const n=Math.round(w/.3),m=Math.round(h/.3);for(let i=0;i<n;i++)for(let j=0;j<m;j++){const p=box(.28,.28,.05,fm,[-w/2+.15+i*.3,-h/2+.15+j*.3,.025],gg);p.rotation.z=(i+j)%2?0:Math.PI/2;
    for(let k=0;k<3;k++)box(.26,.03,.03,fm,[0,-.09+k*.09,.035],p);}}
function drawDAW(t){if(!dawCtx)return;const c=dawCtx,w=1024,h=576;c.fillStyle='#16171b';c.fillRect(0,0,w,h);
  c.fillStyle='#23252b';c.fillRect(0,0,w,54);c.fillStyle='#ff6a2b';c.font='600 26px Inter, sans-serif';c.fillText('● REC',24,36);
  c.fillStyle='#e8e8ea';c.fillText(ct>=0?tracks[ct].title:'Unreleased · pick a track',140,36);
  const lanes=['VOX','VOX DBL','ADLIBS','808','DRUMS','SAMPLE'],cols=['#e58aa6','#e58aa6','#c9a227','#2a3fb8','#d9541e','#5b3a7a'];
  const dur=au.duration||200,pos=ct>=0?(au.currentTime||0)/dur:0;
  lanes.forEach((L,i)=>{const y=70+i*82;c.fillStyle='#1d1f24';c.fillRect(0,y,w,74);c.fillStyle='#8a8c93';c.font='500 18px Inter, sans-serif';c.fillText(L,14,y+42);
    let seed=(ct+3)*97+i*13;const rnd_=()=>(seed=(seed*16807)%2147483647)/2147483647;
    for(let s=0;s<6;s++){const x0=130+s*150+rnd_()*30,len=70+rnd_()*80;c.fillStyle=cols[i]+'55';c.fillRect(x0,y+8,len,58);c.fillStyle=cols[i];
      for(let k=0;k<len;k+=4){const a=(.25+rnd_()*.75)*26;c.fillRect(x0+k,y+37-a,2,a*2);}}});
  const px=130+pos*(w-150);c.fillStyle='#fff';c.fillRect(px,56,2,h-56);dawTex.needsUpdate=true;}
function studio(g){
  const C=-6.5,desk=std({color:'#1c1c1e',roughness:.6}),top=std({map:wood(),roughness:.45}),alu=std({color:'#b9bcc2',metalness:1,roughness:.3}),blk=std({color:'#121214',roughness:.5});
  // foam on the wall behind the desk
  foam(LR.x0+.03,2.0,C,3.0,1.2,Math.PI/2,g);
  // the desk
  box(.85,.05,2.5,top,[-11.65,.76,C],g);for(const z of [C-1.18,C+1.18])box(.8,.74,.05,desk,[-11.65,.37,z],g);box(.05,.5,2.3,desk,[-12.05,.45,C],g);
  // the board: a slanted mixing console
  const bd=new THREE.Group();bd.position.set(-11.5,.8,C);bd.rotation.z=.18;g.add(bd);
  box(.5,.06,1.3,std({color:'#2a2c31',roughness:.5,metalness:.3}),[0,0,0],bd);box(.48,.004,1.28,std({color:'#1a1b1f',roughness:.6}),[0,.032,0],bd);
  const capC=['#e8e6e1','#e8e6e1','#d9541e','#2a3fb8'];
  for(let i=0;i<16;i++){const z=-.6+i*.08;box(.12,.003,.008,blk,[.12,.035,z],bd);const cap=box(.03,.025,.022,std({color:capC[i%4],roughness:.4}),[.12+Math.sin(i*1.7)*.04,.048,z],bd);
    for(let k=0;k<3;k++)cyl(.009,.009,.016,blk,[-.06-k*.055,.042,z],bd,12);
    const led=box(.006,.004,.05,std({color:'#1fd65f',emissive:'#1fd65f',emissiveIntensity:.2}),[-.22,.036,z],bd);led.scale.x=1;meters.push(led);}
  // the screen with the session on it
  const sc=cnv(1024,576);dawCtx=sc.getContext('2d');dawTex=tex(sc);
  box(.06,.32,.06,alu,[-11.95,.95,C],g);box(.2,.01,.22,alu,[-11.95,.79,C],g);
  const mon=box(.04,.44,.76,blk,[-11.93,1.3,C],g);const scr=new THREE.Mesh(new THREE.PlaneGeometry(.72,.405),new THREE.MeshBasicMaterial({map:dawTex}));scr.position.set(-11.905,1.3,C);scr.rotation.y=Math.PI/2;g.add(scr);
  drawDAW(0);
  // desk monitors
  for(const z of [C-.9,C+.9]){const m=new THREE.Group();m.position.set(-11.8,.79,z);m.rotation.y=Math.PI/2+(z<C?-.25:.25);g.add(m);
    box(.22,.34,.26,std({color:'#1a1a1c',roughness:.5}),[0,.17,0],m);const w=cyl(.07,.07,.02,std({color:'#c9a227',metalness:.6,roughness:.4}),[0,.13,.135],m,32);w.rotation.x=Math.PI/2;
    const tw=cyl(.025,.025,.02,alu,[0,.27,.135],m,24);tw.rotation.x=Math.PI/2;}
  // interface + headphones on the desk
  box(.14,.05,.24,std({color:'#b8231c',roughness:.4}),[-11.4,.81,C-.62],g);
  // the chair
  const ch=new THREE.Group();ch.position.set(-10.75,0,C);g.add(ch);cyl(.3,.3,.03,blk,[0,.05,0],ch,5);cyl(.03,.03,.4,alu,[0,.25,0],ch,12);
  box(.5,.08,.5,std({color:'#2b2b2e',roughness:.9}),[0,.48,0],ch);box(.08,.55,.48,std({color:'#2b2b2e',roughness:.9}),[.24,.8,0],ch);
  addItem('rec',bd,{w:1.4,h:.8,kind:'rec',center:new THREE.Vector3(-11.55,.95,C),normal:new THREE.Vector3(1,0,0),title:'The board',meta:'Unreleased. Tap a track to run it.',
    pose:{pos:new THREE.Vector3(-9.85,1.55,C),look:new THREE.Vector3(-11.7,.95,C)}});
  // the booth: mic, pop filter, cans, lyric stand, foam behind
  const BX=-11.2,BZ=-8.95;foam(BX,1.9,LR.z0+.03,1.8,1.5,0,g);
  const rug2=new THREE.Mesh(new THREE.CircleGeometry(.75,40),std({color:'#151515',roughness:1}));rug2.rotation.x=-Math.PI/2;rug2.position.set(BX,.007,BZ+.35);g.add(rug2);
  const mic=new THREE.Group();mic.position.set(BX,0,BZ+.45);g.add(mic);
  for(let k=0;k<3;k++){const leg=cyl(.012,.012,.42,blk,[Math.cos(k*2.1)*.17,.09,Math.sin(k*2.1)*.17],mic,8);leg.rotation.set(Math.sin(k*2.1)*1.1,0,-Math.cos(k*2.1)*1.1);}
  cyl(.014,.014,1.45,blk,[0,.85,0],mic,12);
  const body_=cyl(.036,.036,.17,std({color:'#c9a227',metalness:.9,roughness:.25}),[0,1.6,0],mic,32);
  const grille=new THREE.Mesh(new THREE.SphereGeometry(.04,24,16),std({color:'#d8d4c8',metalness:.9,roughness:.45,wireframe:false}));grille.position.set(0,1.7,0);mic.add(grille);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(.065,.006,8,32),blk);ring.position.set(0,1.64,0);ring.rotation.x=Math.PI/2;mic.add(ring);
  const pop=new THREE.Mesh(new THREE.CircleGeometry(.09,32),std({color:'#111',transparent:true,opacity:.55,side:THREE.DoubleSide,roughness:1}));pop.position.set(0,1.68,.16);mic.add(pop);
  const prim=new THREE.Mesh(new THREE.TorusGeometry(.09,.006,8,32),blk);prim.position.copy(pop.position);mic.add(prim);
  const cans=new THREE.Mesh(new THREE.TorusGeometry(.08,.012,8,24,Math.PI),blk);cans.position.set(.03,1.42,.02);cans.rotation.y=Math.PI/2;mic.add(cans);
  for(const s of [-1,1])cyl(.035,.035,.03,blk,[.03,1.42,.02+s*.08],mic,20).rotation.x=Math.PI/2;
  // lyric stand
  const ls=new THREE.Group();ls.position.set(BX+.55,0,BZ+.75);ls.rotation.y=-.6;g.add(ls);cyl(.01,.01,1.1,blk,[0,.55,0],ls,8);
  const lc=cnv(512,640),lx=lc.getContext('2d');lx.fillStyle='#f3efe6';lx.fillRect(0,0,512,640);
  ['the words are','the paintbrush.','','bleed on the paper,','say it raw,','say it twice.'].forEach((s,i)=>scrawl(lx,s,40,90+i*80,40,-.02,'#1d1d1f','Reenie Beanie',.9));
  const sheet=new THREE.Mesh(new THREE.PlaneGeometry(.3,.38),std({map:tex(lc),roughness:.9}));sheet.position.set(0,1.18,.02);sheet.rotation.x=-.35;ls.add(sheet);
  box(.32,.02,.04,blk,[0,1.0,.06],ls);
  const bl=new THREE.SpotLight('#ffe9c9',10,4,.5,.7,1.4);bl.position.set(BX+.3,3.6,BZ+1.4);bl.target.position.set(BX,1.4,BZ+.4);g.add(bl,bl.target);
  addItem('mic',mic,{w:1.2,h:1.9,kind:'booth',center:new THREE.Vector3(BX,1.3,BZ+.45),normal:new THREE.Vector3(.4,0,1).normalize(),title:'The booth',meta:'Drop a part. If it fits, you’re on the song.',
    pose:{pos:new THREE.Vector3(BX+1.5,1.6,BZ+2.6),look:new THREE.Vector3(BX,1.35,BZ+.3)}});
  // the work on the wall over the couch
  const fr=std({color:'#111',roughness:.5});
  [['art/07.jpg',-9.95],['art/09.jpg',-9.0],['art/08.jpg',-8.05]].forEach(([src,x])=>{const t=loader.load(src);t.colorSpace=THREE.SRGBColorSpace;
    box(.58,.78,.03,fr,[x,1.95,LR.z1-.03],g);const p=new THREE.Mesh(new THREE.PlaneGeometry(.5,.68),std({map:t,roughness:.7}));p.position.set(x,1.95,LR.z1-.05);p.rotation.y=Math.PI;g.add(p);});
  const al2=new THREE.SpotLight('#fff1d8',9,4,.7,.8,1.4);al2.position.set(-9,3.7,LR.z1-1.2);al2.target.position.set(-9,1.95,LR.z1);g.add(al2,al2.target);
}

/* ---------------------------------------------------- print crates: one in every room, all open the print shop */
const PRINT_TEXTURES=new Map();
function printTexture(src){if(!PRINT_TEXTURES.has(src)){const t=loader.load(src);t.colorSpace=THREE.SRGBColorSpace;PRINT_TEXTURES.set(src,t);}return PRINT_TEXTURES.get(src);}
function printCrate(key,pos,rotY,dark,scl=1){
  const g=new THREE.Group();g.position.set(...pos);g.rotation.y=rotY;g.scale.setScalar(scl);scene.add(g);g.updateMatrixWorld(true);
  const wdm=std({map:wood(),roughness:.6,color:dark?'#8a6f55':'#ffffff'});
  const W=.74,D=.46,H=.42;
  for(let i=0;i<3;i++){box(W,.1,.02,wdm,[0,.07+i*.14,D/2],g);box(W,.1,.02,wdm,[0,.07+i*.14,-D/2],g);box(.02,.1,D,wdm,[-W/2,.07+i*.14,0],g);box(.02,.1,D,wdm,[W/2,.07+i*.14,0],g);}
  box(W,.02,D,wdm,[0,.02,0],g);
  const arts=['u6','u1','u3','u2','u4','u5','u8'].map(k=>(SITE.art||{})[k]).filter(a=>a&&a.print);
  const sleeve=std({color:'#f6f3ee',roughness:.35});
  arts.forEach((a,i)=>{const t=printTexture(a.img);const fm=std({map:t,roughness:.6});
    const pr=new THREE.Mesh(new THREE.BoxGeometry(.4,.53,.006),[sleeve,sleeve,sleeve,sleeve,fm,sleeve]);
    pr.position.set((i%2?.04:-.04),.3+(i===arts.length-1?.04:0),D/2-.07-i*((D-.14)/Math.max(1,arts.length-1)));pr.rotation.x=-.28+i*.03;pr.castShadow=true;g.add(pr);});
  const sc=cnv(512,200),sx=sc.getContext('2d');sx.fillStyle='#f6f3ee';sx.fillRect(0,0,512,200);sx.fillStyle='#151311';sx.font='64px "Archivo Black"';sx.fillText('PRINTS',36,92);
  const lo=Math.min(...((SITE.shop||{}).sizes||[[0,0,0,20]]).map(z=>z[3]));sx.fillStyle='#c4321e';sx.font='40px "Permanent Marker"';sx.fillText('from $'+lo+' · tap',38,160);
  const sg=new THREE.Mesh(new THREE.PlaneGeometry(.42,.164),std({map:tex(sc),roughness:.8}));sg.position.set(0,.2,D/2+.013);sg.rotation.z=-.03;g.add(sg);
  const sp=new THREE.SpotLight('#fff3df',dark?7:5,3,.6,.8,1.4);sp.position.copy(g.localToWorld(new THREE.Vector3(0,2.2,1.1)));sp.target.position.copy(g.localToWorld(new THREE.Vector3(0,.3,0)));scene.add(sp,sp.target);
  addItem(key,g,{kind:'shopbin',w:W*scl,h:.8*scl,title:'Prints',meta:''});return g;}

/* ---------------------------------------------------- the print rack */
function printRack(){
  const RX=-8.15,RZ=-9.2;const g=new THREE.Group();g.position.set(RX,0,RZ);scene.add(g);
  const wdm=std({map:wood(),roughness:.55});
  box(1.1,.04,.55,wdm,[0,.62,0],g);box(1.1,.62,.04,wdm,[0,.31,-.26],g);box(1.1,.3,.04,wdm,[0,.77,.26],g);box(.04,.9,.55,wdm,[-.55,.45,0],g);box(.04,.9,.55,wdm,[.55,.45,0],g);
  for(const x of [-.5,.5])for(const z of [-.24,.24])box(.04,.62,.04,wdm,[x,.31,z],g);
  const imgs=['art/07.jpg','art/09.jpg','art/08.jpg'];
  for(let i=0;i<7;i++){const t=i<3?loader.load(imgs[i]):null;if(t)t.colorSpace=THREE.SRGBColorSpace;
    const face_=t?std({map:t,roughness:.6}):std({color:['#efe9dd','#e3dccb','#f2eee6'][i%3],roughness:.8});const sleeve=std({color:'#f6f3ee',roughness:.3,transparent:true,opacity:.95});
    const pr=new THREE.Mesh(new THREE.BoxGeometry(.33,.45,.008),[sleeve,sleeve,sleeve,sleeve,face_,sleeve]);
    pr.position.set(i<3?-.35+i*.35:-.3+((i-3)%3)*.3,.88,.15-i*.055);pr.rotation.x=-.32;if(i>=3)pr.position.z-=.05;pr.castShadow=true;g.add(pr);}
  const sc=cnv(512,256),sx=sc.getContext('2d');sx.fillStyle='#f6f3ee';sx.fillRect(0,0,512,256);sx.fillStyle=PAL.black;sx.font='72px "Archivo Black"';sx.fillText('PRINTS',40,110);
  sx.fillStyle=PAL.red;sx.font='44px "Permanent Marker"';sx.fillText('from $20',44,190);
  const sg=new THREE.Mesh(new THREE.BoxGeometry(.5,.25,.01),std({map:tex(sc),roughness:.7}));sg.position.set(0,1.62,-.18);sg.rotation.x=-.1;g.add(sg);cyl(.008,.008,.55,std({color:'#333',metalness:.8}),[0,1.25,-.2],g,8);
  const sp=new THREE.SpotLight('#fff3df',10,4,.5,.8,1.4);sp.position.set(RX,3.6,RZ+1.3);sp.target.position.set(RX,.9,RZ);scene.add(sp,sp.target);
  addItem('prints',g,{w:1.3,h:1.0,kind:'prints',center:new THREE.Vector3(RX,1.05,RZ),normal:new THREE.Vector3(0,0,1),title:'Prints',meta:'Prints of the work, from $20.',pose:{pos:new THREE.Vector3(RX-.3,1.55,RZ+2.2),look:new THREE.Vector3(RX,.95,RZ)}});
}

/* ---------------------------------------------------- the mouth is sealed for now */
let wheel;
/* ---------------------------------------------------- the paint wall: visitors paint on it */
let stroke=[];let paintCtx,paintTex,paintMesh,brushCol=PAL.orange,brushSize=14,dripOn=true,painting=false,lastUV=null;const drips=[];
function primed(){const c=paintCtx,w=1536,h=1024;c.fillStyle='#fbfaf6';c.fillRect(0,0,w,h);
  for(let i=0;i<3000;i++){c.fillStyle=`rgba(200,195,185,${R(.05,.18)})`;c.fillRect(R(0,w),R(0,h),2,2);}
  c.globalAlpha=.25;scrawl(c,'paint something.',w*.34,h*.52,64,-.03,PAL.blue,'Reenie Beanie',1);c.globalAlpha=1;}
function dab(u,v,prev,col=brushCol,size=brushSize,drp=dripOn){const brushCol_=col,brushSize_=size;const c=paintCtx,X=u*1536,Y=(1-v)*1024;c.strokeStyle=col;c.fillStyle=col;c.lineCap='round';c.lineJoin='round';
  if(prev){const PX_=prev.u*1536,PY=(1-prev.v)*1024;const n=Math.ceil(Math.hypot(X-PX_,Y-PY)/3);
    for(let i=0;i<=n;i++){const t=i/n,x=PX_+(X-PX_)*t,y=PY+(Y-PY)*t;for(let k=0;k<5;k++){c.globalAlpha=R(.25,.6);c.beginPath();c.arc(x+R(-size*.35,size*.35),y+R(-size*.35,size*.35),size*R(.25,.5),0,7);c.fill();}}}
  else{for(let k=0;k<10;k++){c.globalAlpha=R(.3,.7);c.beginPath();c.arc(X+R(-size*.4,size*.4),Y+R(-size*.4,size*.4),size*R(.3,.55),0,7);c.fill();}}
  c.globalAlpha=1;
  if(drp&&Math.random()<.12+size/400)drips.push({x:X+R(-size*.3,size*.3),y:Y,w:Math.max(2,size*R(.12,.3)),left:R(30,160)+size*3,col});
  paintTex.needsUpdate=true;}
function runDrips(){if(!drips.length)return;const c=paintCtx;for(let i=drips.length-1;i>=0;i--){const d=drips[i];const st=Math.min(d.left,R(1.5,4));
  c.fillStyle=d.col;c.globalAlpha=.85;c.fillRect(d.x-d.w/2,d.y,d.w,st+1);d.y+=st;d.left-=st;d.w*=.997;
  if(d.left<=0||d.y>1020){c.beginPath();c.arc(d.x,d.y,d.w*.75,0,7);c.fill();drips.splice(i,1);}}c.globalAlpha=1;paintTex.needsUpdate=true;}
function saveWall(){try{localStorage.setItem('swaii-wall',paintCtx.canvas.toDataURL('image/jpeg',.85));}catch(e){}}
function paintHit(e){mouse.set(e.clientX/innerWidth*2-1,-(e.clientY/innerHeight)*2+1);ray.setFromCamera(mouse,camera);const h=ray.intersectObject(paintMesh)[0];return h?h.uv:null;}

document.querySelectorAll('[data-col]').forEach(b=>b.onclick=()=>{brushCol=b.dataset.col;document.querySelectorAll('[data-col]').forEach(o=>o.setAttribute('aria-pressed',o===b?'true':'false'));});
document.querySelectorAll('[data-size]').forEach(b=>b.onclick=()=>{brushSize=+b.dataset.size;document.querySelectorAll('[data-size]').forEach(o=>o.setAttribute('aria-pressed',o===b?'true':'false'));});
$('#drip').onclick=()=>{dripOn=!dripOn;$('#drip').textContent=dripOn?'Drips on':'Drips off';$('#drip').setAttribute('aria-pressed',dripOn?'true':'false');};
$('#wclear').onclick=()=>{drips.length=0;primed();paintTex.needsUpdate=true;try{localStorage.removeItem('swaii-wall');}catch(e){}};
$('#wsave').onclick=()=>{saveWall();const a=document.createElement('a');a.download='my-wall-jonswaii.png';a.href=paintCtx.canvas.toDataURL('image/png');a.click();};

/* ---------------------------------------------------------- lighting */
function lights(){
  scene.add(new THREE.HemisphereLight('#fffaf0','#8f877b',.45));
  const sun=new THREE.DirectionalLight('#fff6e8',1.0);sun.position.set(3,9,-1);sun.target.position.set(0,0,-4);sun.castShadow=true;
  sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-8,right:8,top:9,bottom:-9,near:1,far:20});sun.shadow.bias=-.0005;scene.add(sun,sun.target);
  const fill=new THREE.PointLight('#ffe9cc',6,10,1.5);fill.position.set(0,3.6,-8.6);scene.add(fill);
  const tvl=new THREE.PointLight('#9fc2ff',0,2.4);tvl.position.set(ROOM.x0+1,.7,-2.1);scene.add(tvl);lights.tv=tvl;
}

/* ---------------------------------------------------------- camera */
const OV={pos:new THREE.Vector3(0,1.7,.9),look:new THREE.Vector3(0,1.75,-10)};
let yaw=0,pitch=0,cur=null,anim=null;
const camPos=new THREE.Vector3(),camLook=new THREE.Vector3();
function overviewLook(){const d=13.2;return new THREE.Vector3(OV.pos.x+Math.sin(yaw)*d,OV.pos.y+Math.tan(pitch)*d+.05,OV.pos.z-Math.cos(yaw)*d);}
function focusPose(it){
  if(it.pose){const lk=it.pose.look.clone();if(innerWidth<700)lk.y-=(it.kind==='listen'?.4:it.kind==='lobby'?.2:it.kind==='roof'?.45:it.kind==='rn'&&RNS.at!=='door'?.45:ROOMK.has(it.kind)?.18:.45);return {pos:it.pose.pos.clone(),look:lk};}
  const vfov=THREE.MathUtils.degToRad(camera.fov),aspect=camera.aspect;
  const sidePanel=innerWidth>=900||(innerHeight<=580&&innerWidth>innerHeight);
  const fillH=!sidePanel?(it.kind==='art'?.42:.5):.62;
  const dH=(it.h/2)/Math.tan(vfov/2)/fillH, dW=(it.w/2)/(Math.tan(vfov/2)*aspect)/.8;
  const d=Math.max(dH,dW,.9);
  const c=it.center||it.obj.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0,0,0));
  const n=it.normal||new THREE.Vector3(0,0,1).applyQuaternion(it.obj.getWorldQuaternion(new THREE.Quaternion()));
  const drop=Math.tan(vfov/2)*d*(!sidePanel?(it.kind==='art'?.49:ROOMK.has(it.kind)?.1:.32):.18);   // look a little low so the piece sits above the panel
  const pos=c.clone().addScaledVector(n,d);pos.y=Math.max(1.1,Math.min(3.2,c.y+(it.kind==='rec'||it.kind==='radio'?.45:0)));
  const look=c.clone();look.y-=drop;
  if(sidePanel){const side=new THREE.Vector3().crossVectors(n,new THREE.Vector3(0,1,0)).normalize();const off=-Math.tan(vfov/2)*aspect*d*.36;look.addScaledVector(side,off);pos.addScaledVector(side,off);look.y+=drop*.9;}
  return {pos,look};
}
function tweenTo(pose,ms=1300,queue=[]){const p0=camPos.clone(),l0=camLook.clone(),t0=performance.now();anim={p0,l0,p1:pose.pos.clone(),l1:pose.look.clone(),t0,ms,queue};}
function tweenPath(poses,ms){tweenTo(poses[0],ms,poses.slice(1));}
function ease(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;}
function resize(){const w=canvas.clientWidth||innerWidth,h=canvas.clientHeight||innerHeight;const ratio=renderPixelRatio();if(renderer.getPixelRatio()!==ratio)renderer.setPixelRatio(ratio);renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=w<700?74:58;camera.updateProjectionMatrix();
  if(!anim){const p=cur?focusPose(ITEMS[cur]):{pos:OV.pos,look:overviewLook()};camPos.copy(p.pos);camLook.copy(p.look);}}

/* ---------------------------------------------------------- ui */
const ui={panel:$('#panel'),pt:$('#pt'),pm:$('#pm'),hint:$('#hint'),scene:$('#scene')};
const ORDER=['u1','u3','u2','u8','u4','u5','u6','u7','signup'];
const INROOM=k=>k==='listen'||k==='rec'||k==='sp'||k==='mic'||k==='prints'||k==='beats'||k==='phones'||!!(k&&k.startsWith&&k.startsWith('vin'));
const DOOR_OUT=new THREE.Vector3(-4.4,1.65,-6.5),DOOR_IN=new THREE.Vector3(-7.3,1.63,-6.5);

// zones: the auction room and theater live far away; only the room you're in is drawn and lit
let ZONE='gal';
function zoneOf(o){if(o.userData.zone)return o.userData.zone;const p=new THREE.Vector3();o.getWorldPosition(p);
  if(o.isPoints||(o.geometry&&!o.isLight&&o.position.lengthSq()===0&&o.geometry.boundingSphere===null)){o.geometry&&o.geometry.computeBoundingSphere();if(o.geometry&&o.geometry.boundingSphere)p.copy(o.geometry.boundingSphere.center).applyMatrix4(o.matrixWorld);}
  return o.userData.zone=p.x>30?'au':p.x<-30?'th':p.z>70?'cf':p.z>20?'lb':p.z<-70?'rn':p.z<-25?'ap':'gal';}
function setZone(z){ZONE=z;scene.background=z==='roof'?ROOF_SKY:ROOM_SKY;const ghosts=new Set(GHOSTS.pool);scene.children.forEach(o=>{if(o===camera||ghosts.has(o)||o.isDirectionalLight||o.isHemisphereLight||o.isAmbientLight||o.userData.always)return;
  const oz=zoneOf(o);o.visible=oz===z;});}
function zoneFor(k){return INROOF(k)?'roof':INCF(k)?'cf':INRN(k)?'rn':INAP(k)?'ap':INLB(k)?'lb':INAU(k)?'au':INTH(k)?'th':'gal';}
function fadeJump(target){const f=$('#fade');f.classList.add('on');setTimeout(()=>{anim=null;setZone(zoneFor(cur));camPos.copy(target.pos);camLook.copy(target.look);camera.position.copy(camPos);camera.lookAt(camLook);setTimeout(()=>f.classList.remove('on'),120);},380);}
function route(was,target){ // walk through the door when crossing rooms
  if(INTH(was)&&!INTH(cur))thStop();
  if(SNAP){SNAP=false;anim=null;setZone(zoneFor(cur));camPos.copy(target.pos);camLook.copy(target.look);camera.position.copy(camPos);camera.lookAt(camLook);return;}
  if(INROOF(was)!==INROOF(cur)||INAU(was)!==INAU(cur)||INTH(was)!==INTH(cur)||INCF(was)!==INCF(cur)||INLB(was)!==INLB(cur)||INAP(was)!==INAP(cur)||INROOM(was)!==INROOM(cur))return fadeJump(target);
  const a=INROOM(was),b=INROOM(cur);
  if(a===b)return tweenTo(target);
  if(b)return tweenPath([{pos:DOOR_OUT,look:new THREE.Vector3(LR.x0,1.6,-6.5)},{pos:DOOR_IN,look:new THREE.Vector3(LR.x0,1.55,-6.5)},target],950);
  tweenPath([{pos:DOOR_IN,look:new THREE.Vector3(0,1.65,-6.5)},{pos:DOOR_OUT,look:new THREE.Vector3(2,1.65,-6.5)},target],950);}

// the far rooms only get built the first time someone walks in
const BUILT={roof:false,au:false,th:false,lb:false,ap:false,rn:false,cf:false};

function roofRoom(){
 const g=new THREE.Group();g.name='rooftop';g.position.set(100,0,-100);g.userData.zone='roof';scene.add(g);
 const r=mulberry(955),basic=color=>new THREE.MeshBasicMaterial({color}),concrete=std({color:'#555252',roughness:.94}),iron=std({color:'#242328',roughness:.58,metalness:.45}),brick=std({color:'#7a4638',roughness:.97});
 const dummy=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshBasicMaterial({visible:false}));g.add(dummy);dummy.position.set(0,0,-1);
 const city=[],city2=[],windows=[],glow=[],seams=[],dots=[],distant=[],cornices=[],unlit=[],frames=[];
 // Textured materials use small, reusable canvases rather than external assets.
 const surface=cnv(512,512),pc=surface.getContext('2d'),rand=mulberry(73);pc.fillStyle='#817c77';pc.fillRect(0,0,512,512);
 for(let i=0;i<22000;i++){const v=85+Math.floor(rand()*100);pc.fillStyle='rgba('+v+','+(v-3)+','+(v-6)+',.2)';pc.fillRect(rand()*512,rand()*512,1+rand()*2,1+rand()*2);}
 for(let i=0;i<29;i++){const x=rand()*512,y=rand()*512,d=17+rand()*70,gr=pc.createRadialGradient(x,y,0,x,y,d);gr.addColorStop(0,'rgba(15,12,10,.17)');gr.addColorStop(1,'rgba(15,12,10,0)');pc.fillStyle=gr;pc.fillRect(x-d,y-d,d*2,d*2);}
 const paving=tex(surface,{rep:true});paving.repeat.set(7,6);concrete.map=paving;concrete.color.set('#98918c');concrete.needsUpdate=true;
 const sky=cnv(32,512),sk=sky.getContext('2d'),sg=sk.createLinearGradient(0,0,0,512);[[0,'#150d38'],[.14,'#2b1656'],[.27,'#6a2a78'],[.37,'#c0446e'],[.44,'#f5794a'],[.5,'#ffbe6a'],[.54,'#8a3a58'],[.64,'#2a1640'],[1,'#120a22']].forEach(([a,b])=>sg.addColorStop(a,b));sk.fillStyle=sg;sk.fillRect(0,0,32,512);
 const dome=new THREE.Mesh(new THREE.SphereGeometry(50,32,24),new THREE.MeshBasicMaterial({map:tex(sky),side:THREE.BackSide,depthWrite:false,toneMapped:false}));dome.renderOrder=-10;g.add(dome);

 function B(w,h,d,m,pos){return box(w,h,d,m,pos,g);}
 B(16,.32,13,concrete,[0,-.17,0]);
 // parapet and steel cap, weathered terrace with tiled concrete joints
 for(const z of [-6,6]){B(15.8,.85,.34,brick,[0,.43,z]);B(16,.075,.48,iron,[0,.89,z]);}
 for(const x of [-7.8,7.8]){B(.34,.85,12,brick,[x,.43,0]);B(.48,.075,12.2,iron,[x,.89,0]);}
 for(let i=-7;i<=7;i+=2)seams.push([i,.002,0,.018,.008,12]);
 for(let z=-5;z<=5;z+=2)seams.push([0,.002,z,15.5,.008,.018]);
 for(const z of [-5.77,5.77])for(let y=.12;y<.8;y+=.17){seams.push([0,y,z,15.2,.012,.012]);for(let x=-7.4+(Math.floor(y/.17)%2)*.25;x<7.6;x+=.5)seams.push([x,y+.084,z,.012,.15,.012]);}
 for(const x of [-7.61,7.61])for(let y=.12;y<.8;y+=.17){seams.push([x,y,0,.012,.012,11.8]);for(let z=-5.6+(Math.floor(y/.17)%2)*.25;z<5.8;z+=.5)seams.push([x,y+.084,z,.012,.15,.012]);}
 // Roof access housing behind the viewer, vent ducts, bench, warm lanterns.
 B(3.3,3.1,2.4,brick,[4.7,1.55,4.5]);B(1.1,2.2,.09,iron,[4.7,1.15,3.25]);B(3.55,.13,2.6,iron,[4.7,3.15,4.5]);
 const wood=std({color:'#76583e',roughness:.76,map:paving});
 for(const x of [-6.6,6.6]){B(.35,.38,.35,iron,[x,.18,-5.2]);B(.13,.72,.13,iron,[x,.66,-5.2]);B(.31,.26,.31,basic('#ffc780'),[x,1.1,-5.2]);const l=new THREE.PointLight('#ffd19a',6,4,2);l.position.set(x,1.25,-5.2);g.add(l);}

 // A quiet listening table,
 // planted parapet and low amber strings. Keep the center and the city view clear.
 const tankWood=std({color:'#635044',roughness:.95}),tankDark=std({color:'#39332e',roughness:.88}),brass=std({color:'#8b7355',roughness:.7,metalness:.33});
 function cyl(rt,rb,h,m,x,y,z,n=20){const mesh=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,n),m);mesh.position.set(x,y,z);g.add(mesh);return mesh;}

 // Planters add a lived-in, private terrace feel; leaves share a single instanced mesh.
 const leaves=[],plant=std({color:'#4b634f',roughness:1}),plant2=std({color:'#84906a',roughness:1});
 for(const [x,z] of [[-7.1,-2.6],[-7.1,3.6],[7.1,2.4],[7.1,-2.2]]){
  B(.72,.56,.72,tankDark,[x,.28,z]);B(.76,.08,.76,iron,[x,.58,z]);B(.64,.025,.64,basic('#332922'),[x,.62,z]);
  for(let i=0;i<16;i++){const a=r()*Math.PI*2,rad=.06+r()*.24,h=.14+r()*.6;leaves.push([x+Math.cos(a)*rad,.63+h*.5,z+Math.sin(a)*rad,.07+h*.075,h,.07+h*.075]);}
 }
 finishBatch(g,plant,leaves.filter((_,i)=>i%3));finishBatch(g,plant2,leaves.filter((_,i)=>i%3===0));

 // Panoramic fictional city panorama, lit window grids on three sides.
 for(let side=0;side<4;side++)for(let i=0;i<19;i++){const a=-34+i*3.9,b=34+rand()*7,w=2+rand()*3,h=8+rand()*19;let x,z;if(side===0){x=a;z=-b;}else if(side===1){x=b;z=a;}else if(side===2){x=a;z=b;}else{x=-b;z=a;}distant.push([x,-13+h/2,z,w,h,3+rand()*4]);}
 for(let side=0;side<4;side++)for(let i=0;i<13;i++){
 const a=-28+i*4.5+r()*2,b=15+r()*17,w=2.3+r()*3.9,d=2.3+r()*3.8,h=6+r()*17;
 let x,z; if(side===0){x=a;z=-b;}else if(side===1){x=b;z=a;}else if(side===2){x=a;z=b;}else{x=-b;z=a;}
 // Most buildings sit below the roof level; a few towers rise above it.
 const base=-13,top=base+h,cy=base+h/2;
 (i%3===0?city2:city).push([x,cy,z,w,h,d]);
 cornices.push([x,top-.12,z,w+.14,.16,d+.14]);
 for(let y=base+1;y<top-.4;y+=1.1)for(let v=-w/2+.32;v<w/2-.2;v+=.65){
 const col=r()>.48?(r()>.26?windows:glow):unlit;col.push([x+v,y,z+d/2+.018,.31,.46,.025],[x+v,y,z-d/2-.018,.31,.46,.025]);frames.push([x+v,y,z+d/2+.033,.025,.46,.015],[x+v,y,z-d/2-.033,.025,.46,.015]);}
 if(i%4===1){cornices.push([x,top+.22,z,w*.63,.45,d*.64]);city2.push([x,top+.72,z,w*.55,1.1,d*.55]);}

 for(let y=base+1;y<top-.2;y+=1.2)for(let v=-d/2+.4;v<d/2-.3;v+=.8)if(r()>.6)windows.push([x+w/2+.012,y,z+v,.025,.39,.29],[x-w/2-.012,y,z+v,.025,.39,.29]);
 if(i%5===0){city2.push([x,top+.6,z,.14,1.2,.14]);dots.push([x,top+1.2,z,.15,.12,.15]);}
 }
 finishBatch(g,basic('#6a2f5e'),distant);finishBatch(g,basic('#2c1a40'),city);finishBatch(g,basic('#3d2350'),city2);finishBatch(g,basic('#7a3f62'),cornices);finishBatch(g,basic('#1b0f2a'),unlit);finishBatch(g,basic('#3a2246'),frames);finishBatch(g,basic('#e0a060'),windows);finishBatch(g,basic('#ffd08a'),glow);finishBatch(g,basic('#c34234'),dots);finishBatch(g,basic('#353538'),seams);
 const moon=new THREE.Mesh(new THREE.SphereGeometry(5,32,20),new THREE.MeshBasicMaterial({color:'#ffd98c',toneMapped:false}));moon.position.set(5,6.5,-44);g.add(moon);
 // Small stars outside the terrace, retained in one buffer.
 const pts=[];for(let i=0;i<180;i++){const a=r()*Math.PI*2,y=11+r()*24,rad=42;pts.push(Math.cos(a)*rad,y,Math.sin(a)*rad);}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));g.add(new THREE.Points(geo,new THREE.PointsMaterial({color:'#b9c1cc',size:.045,transparent:true,opacity:.65})));
 const light=new THREE.HemisphereLight('#ffc0a0','#4a2a58',1.5);g.add(light);
 addItem('roof',dummy,{kind:'roof',title:'The Sanctuary',meta:'A rooftop for artists. Networking is free.',pose:{pos:new THREE.Vector3(100,1.75,-95.2),look:new THREE.Vector3(100,1.95,-104)}});
}

let SANC=null;
function loadSanctuary(){if(SANC||loadSanctuary.p)return;loadSanctuary.p=import('./sanctuary.js?v=s12').then(m=>{SANC=m.install({THREE,scene,camera,$,site:SITE,net:NET,me:NET.me,camPos,camLook,stopAnim:()=>{anim=null;},minimize:()=>setSheet(true),expand:()=>setSheet(false),soundOn:()=>SND.on,hush:()=>{if(!au.paused)au.pause();try{DM.stop();}catch(e){}},isOn:()=>INROOF(cur)&&ui.scene.classList.contains('in'),track:(a,b)=>TRACK.add(a,b)});SANC.build();scene.updateMatrixWorld(true);}).catch(e=>{console.error('sanctuary',e);const st=$('#sanctuary-status');if(st)st.textContent='The live rooftop didn’t load. Refresh to try again.';});}
function ensureRoom(k){
  if(INROOF(k)&&!BUILT.roof){roofRoom();BUILT.roof=true;scene.updateMatrixWorld(true);loadSanctuary();}
  if(INAU(k)&&!BUILT.au){BUILT.au=true;try{auctionRoom();finishSafely('auction');scene.updateMatrixWorld(true);AUC.apply();drawSold(AUX.sold||[]);drawBook(AUX.book||[]);}catch(e){console.error('auction room',e);}}
  if(INRN(k)&&!BUILT.rn){BUILT.rn=true;try{storeRoom();finishSafely('store');scene.updateMatrixWorld(true);}catch(e){console.error('store',e);}}
  if(INAP(k)&&!BUILT.ap){BUILT.ap=true;try{apartmentRoom();finishSafely('apartment');scene.updateMatrixWorld(true);}catch(e){console.error('apt',e);}}
  if(INCF(k)&&!BUILT.cf){BUILT.cf=true;try{caseRoom();finishSafely('cold');scene.updateMatrixWorld(true);}catch(e){console.error('cold case',e);}}
  if(INLB(k)&&!BUILT.lb){BUILT.lb=true;try{lobbyRoom();finishSafely('lobby');scene.updateMatrixWorld(true);}catch(e){console.error('lobby',e);}}
  if(INTH(k)&&!BUILT.th){BUILT.th=true;try{theaterRoom();finishSafely('theater');scene.updateMatrixWorld(true);}catch(e){console.error('theater',e);}}
  if((INAU(k)&&BUILT.au)||(INTH(k)&&BUILT.th)||(INLB(k)&&BUILT.lb)||(INAP(k)&&BUILT.ap)||(INRN(k)&&BUILT.rn)||(INCF(k)&&BUILT.cf))scene.children.forEach(o=>{if(!o.userData.zone)zoneOf(o);});
}
function show(k){ensureRoom(k);if(!ITEMS[k])return;const was=cur;if(k==='rn'&&was!=='rn'&&ITEMS.rn&&!show.keepRn){RNS.at='door';ITEMS.rn.pose={pos:RNSTN.door.pos.clone(),look:RNSTN.door.look.clone()};Object.values(RNS.racks).forEach(R=>R.idx=-1);}cur=k;wayfinding();expansion?.visited(k,floorOf(k));TRACK.once('view',k);ui.hint.classList.remove('on');const it=ITEMS[k];ui.scene.classList.add('focus');ui.hint.classList.remove('on');
  route(was,focusPose(it));SND.deep(k==='deep');
  ui.pt.textContent=it.title;ui.pm.textContent=it.meta;
  if(it.kind==='art'){const a=(SITE.art||{})[k]||{};const st=$('#pstory'),pr=$('#pprice'),lb=$('#plabel');
    ui.pt.textContent=it.title;ui.pm.textContent='Jon Swaii'+(a.year?' · '+a.year:'');
    lb.textContent='';[a.medium,a.size].filter(Boolean).forEach(s=>{const d=document.createElement('div');d.textContent=s;lb.appendChild(d);});lb.hidden=!lb.childElementCount;
    st.textContent=a.desc||'';st.hidden=!a.desc;
    const L=LIGHTS[k];$('#plight').hidden=!L;if(L){$('#plight').textContent=L.on?'Light off':'Light on';$('#plight').onclick=()=>L.set(!L.on);}
    const bits=[];if(a.original)bits.push('Original '+a.original);if(a.prints)bits.push('Prints '+a.prints);
    pr.textContent=bits.join(' · ');pr.hidden=!bits.length;
    {const pb=$('#pprint');if(pb){const ok=window.PSHOP&&PSHOP.has(k);pb.hidden=!ok;pb.onclick=()=>PSHOP.open(k);}}
    $('#pinq').textContent=a.original&&/sold/i.test(a.original)?'Ask about prints':'I want this piece';$('#pinq').onclick=()=>INQ.open(it.title,/sold/i.test(a.original||'')?'print':'original');const full=$('#pfull');if(full)full.onclick=()=>openArtwork(k);}
  if(it.kind==='prints')fillPrints();
  if(it.kind==='rn')setTimeout(rnUI,0);
  if(it.kind==='art')voiceBtn(k);
  if(it.kind==='guest')GB.open();
  if(it.kind==='signup')SU.open();
  if(it.kind==='ausold'){AUX.load().then(()=>AUX.soldUI());AUX.soldUI();}
  if(it.kind==='aubook')AUX.bookUI();
  if(it.kind==='aucase'){AUX.caseUI();if(FACES.got.size>=FACES.spots.length)auLid.userData.open=1;}
  if(it.kind==='autt'&&ct<0){const ok=btns.map((b,i)=>b.disabled?-1:i).filter(i=>i>=0);if(ok.length)play(ok[0]);}
  if(it.kind==='thdoor'){setTimeout(()=>show('theater'),10);return;}
  if(it.kind==='theater')setTimeout(thUI,30);
  if(it.kind==='booth')BOOTH.open();
  if(it.kind==='lbdrops'||it.kind==='lobby')LBD.panel();
  if(it.kind==='cases')CC.panel();
  if(it.kind==='case')CC.file(it.caseId);
  if(INAP(k))apUI(k);
  {const tb=$('#tobooth');if(tb)tb.hidden=INAU(k)||INAP(k);const ts=$('#tobeats');if(ts)ts.hidden=INAU(k)||INAP(k);}
  if(it.kind==='audoor'){setTimeout(()=>show('auction'),10);return;}
  if(it.kind==='auction'){const lb_=$('#aulight');if(lb_){lb_.textContent=LIGHTS.aulot.on?'Light off':'Light on';lb_.onclick=()=>LIGHTS.aulot.set(!LIGHTS.aulot.on);}AUC.load();setTimeout(()=>AUC.ui(),30);if(au.paused&&!DM.live&&was!=='auction')setTimeout(()=>{const ok=btns.map((b,i)=>b.disabled?-1:i).filter(i=>i>=0);if(ok.length&&au.paused)play(ok[Math.floor(Math.random()*ok.length)]);},900);}
  const kx=it.kind==='listen'||it.kind==='autt'||it.kind==='apcrate'?'rec':it.kind;
  ui.panel.className='panel k-'+it.kind;
  // walking into any room leaves the menu down so you see the room. It comes up for something you tapped,
  // and flipping from one piece to the next keeps it however you left it. A rack or stop in the store counts as a tap.
  const room=ROOMK.has(k)&&!(k==='rn'&&show.keepRn);ui.panel.classList.toggle('room',ROOMK.has(k));ui.panel.classList.toggle('stu',k==='listen');ui.panel.classList.remove('all');if(k==='listen')stuUI();
  setSheet(room||(!!was&&!ROOMK.has(was)&&sheetMin));
  document.querySelectorAll('.x').forEach(x=>x.hidden=x.dataset.x!==kx);
  $('.pnav').hidden=false;$('#proom').textContent=k==='lobby'?'Back outside':(k==='listen'||k==='auction'||k==='theater'||k==='apt'||k==='rn'||k==='cases'||k==='roof')?'Elevator':'Step back';{const sub=ORDER.indexOf(k)<0;$('#pprev').hidden=sub;$('#pnext').hidden=sub;}ui.panel.hidden=false;
  history.replaceState&&history.replaceState(null,'','#'+k);}
function back(){const was=cur;if(was==='lobby'){cur=null;ui.panel.hidden=true;ui.scene.classList.remove('focus','in');$('#elbtn').hidden=true;DM.stop();history.replaceState&&history.replaceState(null,'',location.pathname);return;}
  if(was==='lbdrops')return show('lobby');
  if(was==='listen'||was==='auction'||was==='theater'||was==='apt'||was==='rn'||was==='cases'||was==='roof')return ELV.open();
  if(typeof was==='string'&&was.startsWith('case_'))return show('cases');
  if(was==='apbio'||was==='apbook'||was==='apcrate'||was==='aptv'||was==='apeasel')return show('apt');
  if(was==='rec'||was==='sp'||was==='mic'||was==='prints'||was==='beats'||was==='phones')return show('listen');
  if(was==='autt'||was==='ausold'||was==='aucase'||was==='aubook')return show('auction');
  cur=null;wayfinding();ui.scene.classList.remove('focus');ui.panel.hidden=true;SND.deep(false);
  route(was,{pos:OV.pos,look:overviewLook()});history.replaceState&&history.replaceState(null,'',location.pathname);}
function step(n){let i=ORDER.indexOf(cur);if(i<0)i=0;show(ORDER[(i+n+ORDER.length)%ORDER.length]);}
// the menu is a sheet: drop it to see the room, pull it back up when you want it
let sheetMin=false;
// the Studio menu: three things, and everything else one tap further
const stuUI=()=>{try{BEATS.warm();BEATS.kit.info().then(i=>{const b=$('#tosession');if(b)b.textContent=i.in?'🔔 Jon’s in. Call Swaii':'Request a session with Jon';b.dataset.in=i.in?1:'';});}catch(e){}};
const ROOMK=new Set(['lobby','listen','auction','theater','apt','rn','cases','roof']);
function setSheet(min){sheetMin=min;ui.panel.classList.toggle('min',min);const b=$('#pmin');b.setAttribute('aria-expanded',min?'false':'true');b.setAttribute('aria-label',min?'Bring the menu back':'Drop the menu');}
$('#pmin').onclick=()=>setSheet(!sheetMin);
{let y0=null;const startDrag=e=>{y0=e.clientY;};
  [$('#pgrab'),ui.panel.querySelector('.ph')].forEach(el=>el.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;startDrag(e);el.setPointerCapture&&el.setPointerCapture(e.pointerId);}));
  addEventListener('pointerup',e=>{if(y0==null)return;const dy=e.clientY-y0;y0=null;if(dy>30)setSheet(true);else if(dy<-30)setSheet(false);else if(Math.abs(dy)<6&&sheetMin)setSheet(false);});}
$('#proom').onclick=back;$('#pprev').onclick=()=>step(-1);$('#pnext').onclick=()=>step(1);
$('#tostreet').onclick=()=>{back();ui.scene.classList.remove('in');$('#elbtn').hidden=true;};
addEventListener('keydown',e=>{if(!ui.scene.classList.contains('in')||document.querySelector('dialog[open]')||ELV.open_)return;
  if(e.target instanceof Element&&e.target.closest('input,textarea,select,[contenteditable=true]'))return;
  if(INROOF(cur)&&/^Arrow/.test(e.key))return;if(e.key==='Escape'&&cur)back();else if(e.key==='ArrowRight')cur?step(1):show(ORDER[0]);else if(e.key==='ArrowLeft')cur?step(-1):show(ORDER.at(-1));});

// look around + pick
const ray=new THREE.Raycaster(),mouse=new THREE.Vector2();let drag=null,moved=false;
canvas.addEventListener('pointerdown',e=>{
  if(cur==='paint'){const uv=paintHit(e);if(uv){painting=true;lastUV={u:uv.x,v:uv.y};stroke=[[+uv.x.toFixed(4),+uv.y.toFixed(4)]];dab(uv.x,uv.y,null);canvas.setPointerCapture(e.pointerId);return;}}
  drag={x:e.clientX,y:e.clientY,yaw,pitch};moved=false;
  if(cur==='listen'||INROOF(cur)||INLB(cur)||INAP(cur)||INAU(cur)||INRN(cur)||(INTH(cur)&&!THV.playing)){if(anim){camPos.copy(anim.p1);camLook.copy(anim.l1);anim=null;}const d=camLook.clone().sub(camPos);drag.ly=Math.atan2(d.x,-d.z);drag.lp=Math.atan2(d.y,Math.hypot(d.x,d.z));}});
addEventListener('pointermove',e=>{
  if(painting){const uv=paintHit(e);if(uv){const p={u:uv.x,v:uv.y};dab(p.u,p.v,lastUV);lastUV=p;if(stroke.length<400)stroke.push([+p.u.toFixed(4),+p.v.toFixed(4)]);}return;}
  if(drag){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)>6)moved=true;
    if(moved&&(cur==='listen'||INROOF(cur)||INLB(cur)||INAP(cur)||INAU(cur)||INTH(cur)||INRN(cur))&&drag.ly!==undefined){const y=drag.ly+dx*.004,p=THREE.MathUtils.clamp(drag.lp-dy*.0025,-.5,.45);anim=null;camLook.set(camPos.x+Math.sin(y)*4,camPos.y+Math.tan(p)*4,camPos.z-Math.cos(y)*4);}
    if(moved&&!cur){yaw=drag.yaw+dx*.004;pitch=THREE.MathUtils.clamp(drag.pitch-dy*.0025,-.28,.3);anim=null;camLook.copy(overviewLook());}}
  else if(e.pointerType==='mouse'){const k=pick(e);canvas.style.cursor=k?'pointer':(cur&&cur!=='listen'&&cur!=='auction'?'default':'grab');}
});
addEventListener('pointerup',e=>{if(painting){painting=false;lastUV=null;NET.sendStroke(stroke,brushCol,brushSize,dripOn);setTimeout(saveWall,1500);return;}if(drag&&!moved){if(SANC&&INROOF(cur)&&e.target===canvas){const rect=canvas.getBoundingClientRect();mouse.set((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);ray.setFromCamera(mouse,camera);if(SANC.tap(ray)){drag=null;return;}}const k=pick(e);onPick(k);}drag=null;});
function pick(e){const rect=canvas.getBoundingClientRect();mouse.set((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);ray.setFromCamera(mouse,camera);
  const hit=ray.intersectObjects(pickables,true)[0];pick.hit=hit;return hit?hit.object.userData.key:null;}
function openArtwork(k){const it=ITEMS[k];if(!it||it.kind!=='art')return;const lb=$('#lb'),a=(SITE.art||{})[k]||{};lb.querySelector('img').src=it.src;lb.querySelector('img').alt=it.title;lb.querySelector('.cap').textContent='Jon Swaii · '+it.title+(a.year?', '+a.year:'')+(a.medium?' · '+a.medium:'');lb.showModal();}
addEventListener('swaii-hush',()=>{if(!au.paused)au.pause();try{DM.stop();}catch(e){}});
function onPick(k){if(!k)return;const it=ITEMS[k]||{};
  if(it.kind==='phones'){BEATS.phones();show('phones');return;}
  if(it.kind==='beats'&&cur==='beats'){BEATS.open();return;}
  if((it.kind==='shopbin'||it.kind==='prints')&&window.PSHOP){PSHOP.open();return;}
  if(it.kind==='rnwear'&&window.RNSHOP){RNSHOP.open(it.prod,it.color);return;}
  if(it.kind==='rncase'&&window.RNSHOP){if(RNS.at!=='case')rnGo('case');else RNSHOP.one();return;}
  if(it.kind==='rnstop'){rnGo(it.stn);return;}
  if(it.kind==='rnbook'){apToast('The Remarkable Nobody. Chapter 1 is upstairs.');setTimeout(()=>ELV.open(['6','apbook']),900);return;}
  if(it.kind==='rnspk'){rnRadio();return;}
  if(it.kind==='rncw'){window.RNSHOP&&RNSHOP.all('tee');return;}
  if(it.kind==='rndrop'){apToast('Get on the Nobody List. You hear first.');setTimeout(()=>ELV.open(['2','signup']),900);return;}
  if(it.kind==='rnlook'){if(RNS.at!=='look')rnGo('look');else window.RNSHOP&&RNSHOP.look(it.i);return;}
  if(it.kind==='rnrack'){const R=RNS.racks[it.rack];if(RNS.at!==it.rack){rnGo(it.rack);rnRackSet(it.rack,it.i);}else if(R.idx===it.i)rnOpenCur();else rnRackSet(it.rack,it.i);return;}
  if(it.kind==='rnprint'){if(RNS.at!=='prints')rnGo('prints');else window.PSHOP&&PSHOP.open(it.art);return;}
  if(it.kind==='rnreg'){if(RNS.at!=='reg')rnGo('reg');else window.RNSHOP&&RNSHOP.all();return;}
  if(it.kind==='lbelev'||it.kind==='lbdir'){ELV.open();return;}
  if(it.kind&&it.kind.startsWith('ap')&&apAct(it.kind,it))return;
  if(it.kind==='lbart'){ELV.open(['2',it.target]);return;}
  const lk=pick.hit&&pick.hit.object.userData.lamp;if(lk&&LIGHTS[lk]){LIGHTS[lk].set(!LIGHTS[lk].on);return;}
  if(k.startsWith&&k.startsWith('hf')){FACES.found(+k.slice(2));return;}
  if(it.kind==='vinyl'){if(!INROOM(cur))show('listen');play(it.idx);return;}
  if(it.kind==='sp'&&cur==='sp'){const pd=pick.hit&&pick.hit.object.userData.pad;if(pd!=null)hitPad(pd);return;}
  if(it.kind==='rec'&&cur==='listen'){show('rec');return;}
  if(it.kind==='auction'&&cur==='auction'){AUC.focusBid();return;}
  if(it.kind==='augavel'){AUX.gavel();return;}
  if(it.kind==='thpop'){thPop();return;}
  if(it.kind==='thtix'){ticket();return;}
  if(it.kind==='thposter'){const vi=pick.hit&&pick.hit.object.userData.vid;if(vi>=0){if(!INTH(cur))show('theater');setTimeout(()=>thPlay(vi),INTH(cur)?0:900);}return;}
  if(it.kind==='theater'&&cur==='theater'){THV.playing?thStop():thPlay();return;}
  if(it.kind==='autt'&&cur==='autt'){toggleDeck();return;}
  if(cur!==k){show(k);return;}
  if(it.kind==='art'){openArtwork(k);}
  else if(it.kind==='rec')toggleDeck();else if(it.kind==='paint'){}else if(it.kind==='deep'){wheelKick=1;SND.creak&&SND.creak();}else if(it.kind==='radio')tune();else if(it.kind==='tv')tvPlay();}
$('#lbx').onclick=()=>$('#lb').close();$('#lb').addEventListener('click',e=>{if(e.target.id==='lb')e.target.close();});

/* records */
const au=$('#vinyl'),sl=$('#sleeves'),now=$('#now'),nowt=$('#nowt'),nowbtn=$('#nowbtn');
const tracks=(SITE.unreleased||[]).slice();let ct=-1;const btns=[];const vl=null;
tracks.forEach((t,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-pressed','false');
  b.innerHTML=`<span class="cv"></span><b></b><span class="st"></span>`;b.querySelector('b').textContent=t.title;b.onclick=()=>play(i);(t.vault&&vl?vl:sl).appendChild(b);btns.push(b);
  fetch(t.file,{method:'HEAD'}).then(r=>{if(!r.ok)throw 0;}).catch(()=>{b.disabled=true;b.querySelector('.st').textContent='not pressed yet';});});
function paintNow(){const on=!au.paused;if(bplay)bplay.textContent=on?'❚❚ Pause':'▶ Play';ui.scene.classList.toggle('playing',on);btns.forEach((b,i)=>b.setAttribute('aria-pressed',i===ct&&on?'true':'false'));
  now.hidden=ct<0;if(ct>=0)nowt.textContent=(on?'Now playing · ':'Paused · ')+tracks[ct].title;nowbtn.textContent=on?'❚❚':'▶';nowbtn.setAttribute('aria-label',on?'Pause':'Play');}
function play(i){TRACK.add('play',tracks[i]&&tracks[i].title);if(i!==ct){ct=i;au.src=tracks[i].file;setLabel(i);pulled=i;pullT=performance.now();chops=null;}au.play().catch(()=>{});}
let pulled=-1,pullT=0,chops=null;
function firstOk(){const i=btns.findIndex(b=>!b.disabled);return i<0?0:i;}
function toggleDeck(){if(ct<0)play(firstOk());else if(au.paused){braking=false;setRate();au.play();}else au.pause();}
// the board: play / next, no more turntable tricks
let scratching=false,pvin=null,pAng=0,braking=false;function setRate(){}
const bplay=$('#bplay'),bnext=$('#bnext');
function nextTrack(){let n=ct;for(let k=1;k<=btns.length;k++){const j=((ct<0?-1:ct)+k+btns.length)%btns.length;if(!btns[j].disabled){n=j;break;}}play(n);}
if(bplay)bplay.onclick=()=>toggleDeck();if(bnext)bnext.onclick=()=>nextTrack();
nowbtn.onclick=()=>au.paused?au.play():au.pause();
// SP-404: 0-7 drums, 8-15 chops of whatever record is on
let chopLoading=false;
async function loadChops(){if(chops||chopLoading||!SND.ctx)return;chopLoading=true;const i=ct>=0?ct:firstOk();$('#spsrc').textContent='Chopping '+tracks[i].title+'…';
  try{const ab=await (await fetch(tracks[i].file)).arrayBuffer();chops=await SND.ctx.decodeAudioData(ab);$('#spsrc').textContent='Chops from: '+tracks[i].title;}catch(e){$('#spsrc').textContent='Couldn’t chop that one.';}chopLoading=false;}
function hitPad(i){SND.start();padGlow[i]=1;const b=document.querySelector(`[data-pad="${i}"]`);if(b){b.classList.add('hit');setTimeout(()=>b.classList.remove('hit'),120);}
  if(i<8)SND.drum(i);else{if(!chops){loadChops();return;}SND.chop(chops,i-8);}}
document.querySelectorAll('[data-pad]').forEach(b=>b.addEventListener('pointerdown',e=>{e.preventDefault();hitPad(+b.dataset.pad);}));
addEventListener('keydown',e=>{if(cur!=='sp')return;const map='1234qwerasdfzxcv';const i=map.indexOf(e.key.toLowerCase());if(i>=0)hitPad(i);});
function fillPrints(){const box_=$('#plist');if(!box_||box_.dataset.done)return;box_.dataset.done=1;const P=SITE.prints||[];
  if(!P.length){box_.innerHTML='<p class="story">Prints of all three pieces are on the way. Want first dibs? DM me.</p>';return;}
  box_.innerHTML='';P.forEach(p=>{const a=document.createElement('a');a.className='note';a.href=p.link||'https://ig.me/m/jonswaii';a.target='_blank';a.rel='noopener';a.innerHTML='<b></b><span></span>';a.querySelector('b').textContent=p.title;a.querySelector('span').textContent=p.price||'';box_.appendChild(a);});}
au.addEventListener('play',()=>{paintNow();});au.addEventListener('pause',paintNow);
au.addEventListener('ended',()=>{let n=ct;for(let k=1;k<=btns.length;k++){const j=(ct+k)%btns.length;if(!btns[j].disabled){n=j;break;}}play(n);});

/* tv */
function tvPlay(){DM.stop();const id=SITE.latestVideoId;if(!id){open(SITE.youtube||'https://www.youtube.com/@jonswaii','_blank');return;}
  tvOn=true;if(!au.paused)au.pause();const m=$('#tvm');m.querySelector('.frame').innerHTML='';
  const f=document.createElement('iframe');f.src=`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1&rel=0`;f.title='Latest Jon Swaii video';
  f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;m.querySelector('.frame').appendChild(f);m.showModal();}
$('#tvx').onclick=()=>{const m=$('#tvm');m.close();};
$('#tvm').addEventListener('close',()=>{$('#tvm .frame').innerHTML='';tvOn=false;});
function drawTV(t){if(!tvCtx)return;const c=tvCtx,w=320,h=240;
  if(tvOn){const bars=['#c0c0c0','#c0c000','#00c0c0','#00c000','#c000c0','#c00000','#0000c0'];bars.forEach((b,i)=>{c.fillStyle=b;c.fillRect(i*w/7,0,w/7+1,h*.75);});c.fillStyle='#111';c.fillRect(0,h*.75,w,h*.25);c.fillStyle='#fff';c.font='22px "IBM Plex Mono"';c.fillText('▶ ON AIR',100,h*.9);}
  else{const img=c.createImageData(w,h);for(let i=0;i<img.data.length;i+=4){const v=Math.random()*150+(Math.sin(i*.0007+t*.01)*30);img.data[i]=img.data[i+1]=img.data[i+2]=v;img.data[i+3]=255;}c.putImageData(img,0,0);
    c.fillStyle='rgba(0,0,0,.45)';c.fillRect(90,98,140,40);c.fillStyle='#fff';c.font='22px "IBM Plex Mono"';c.fillText('▶ CH 3',112,126);}
  tvScreen.needsUpdate=true;lights.tv.intensity=tvOn?2.2:.9+Math.random()*.4;}

/* radio */
const out=$('#rout');let ctx,tuning=false;
function tune(){if(tuning)return;DM.stop();tuning=true;radioOn=1;out.innerHTML='<b>Tuning…</b>14.2 MHz · searching';
  try{ctx=SND.ctx||(ctx||new (window.AudioContext||window.webkitAudioContext)());const len=ctx.sampleRate*1.6,buf=ctx.createBuffer(1,len,ctx.sampleRate),d=buf.getChannelData(0);
    for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*(.35+.25*Math.sin(i/900));const n=ctx.createBufferSource();n.buffer=buf;const g=ctx.createGain();g.gain.value=.12;
    const bp=ctx.createBiquadFilter();bp.type='bandpass';bp.frequency.value=1800;n.connect(bp).connect(g).connect(SND.out||ctx.destination);n.start();}catch(e){}
  SND.duck=true;const t0=performance.now(),from=needleX,to=.62+Math.random()*.1;
  (function sweep(){const t=Math.min(1,(performance.now()-t0)/1600);needleX=from+(to-from)*ease(t)+Math.sin(t*30)*.01*(1-t);drawDial();if(t<1)requestAnimationFrame(sweep);})();
  setTimeout(()=>{tuning=false;radioOn=.4;SND.duck=false;drawDial();const link=SITE.podcast;
    out.innerHTML=link?`<b>Signal found.</b><a href="${link}" target="_blank" rel="noopener">Tune in to ${SITE.podcastName||'the podcast'} →</a>`:'<b>No signal yet.</b>The podcast is coming. Keep this frequency.';},1700);}

/* ---------------------------------------------------------- sound */
const SND={ctx:null,out:null,on:true,duck:false,
  start(){if(this.ctx){this.ctx.resume();return;}try{const C=window.AudioContext||window.webkitAudioContext;const c=this.ctx=new C();
    this.out=c.createGain();this.out.gain.value=this.on?1:0;this.out.connect(c.destination);
    const noise=(sec,fn)=>{const b=c.createBuffer(1,c.sampleRate*sec,c.sampleRate),d=b.getChannelData(0);fn(d);const s=c.createBufferSource();s.buffer=b;s.loop=true;s.start();return s;};
    let last=0;const brown=noise(4,d=>{for(let i=0;i<d.length;i++){last=(last+.02*(Math.random()*2-1))/1.02;d[i]=last*3.5;}});
    // room tone: air, a far-off hum
    const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=260;this.tone=c.createGain();this.tone.gain.value=.05;brown.connect(lp).connect(this.tone).connect(this.out);
    const hum=c.createOscillator();hum.frequency.value=58;const hg=c.createGain();hg.gain.value=.006;hum.connect(hg).connect(this.out);hum.start();
    // the deep: a heavy rumble that swells when you're in Crush Depth
    const lp2=c.createBiquadFilter();lp2.type='lowpass';lp2.frequency.value=75;this.rumble=c.createGain();this.rumble.gain.value=0;brown.connect(lp2).connect(this.rumble).connect(this.out);
    // vinyl crackle
    const cr=noise(3,d=>{for(let i=0;i<d.length;i++)d[i]=Math.random()<.0009?(Math.random()*2-1):(Math.random()*2-1)*.012;});
    const hp=c.createBiquadFilter();hp.type='highpass';hp.frequency.value=1200;this.crackle=c.createGain();this.crackle.gain.value=0;cr.connect(hp).connect(this.crackle).connect(this.out);
    // the record runs through here so it gets quieter across the room and muffled in the deep
    const src=c.createMediaElementSource(au);this.mlp=c.createBiquadFilter();this.mlp.type='lowpass';this.mlp.frequency.value=18000;this.music=c.createGain();this.music.gain.value=1;
    this.eq={low:c.createBiquadFilter(),mid:c.createBiquadFilter(),high:c.createBiquadFilter()};
    this.eq.low.type='lowshelf';this.eq.low.frequency.value=180;this.eq.mid.type='peaking';this.eq.mid.frequency.value=1000;this.eq.mid.Q.value=.8;this.eq.high.type='highshelf';this.eq.high.frequency.value=4200;
    src.connect(this.eq.low).connect(this.eq.mid).connect(this.eq.high).connect(this.mlp).connect(this.music).connect(this.out);
    this.an=c.createAnalyser();this.an.fftSize=256;this.music.connect(this.an);this.bins=new Uint8Array(this.an.frequencyBinCount);
  }catch(e){this.ctx=null;}},
  steps(dist,ms){const c=this.ctx;if(!c||dist<.3)return;const n=Math.min(14,Math.max(2,Math.round(dist/.75))),gap=ms*.85/n/1000,t0=c.currentTime+.05;
    for(let i=0;i<n;i++){const b=c.createBuffer(1,c.sampleRate*.09,c.sampleRate),d=b.getChannelData(0);for(let k=0;k<d.length;k++)d[k]=(Math.random()*2-1)*Math.pow(1-k/d.length,5);
      const s=c.createBufferSource();s.buffer=b;const f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=i%2?420:340;f.Q.value=.9;const g=c.createGain();g.gain.value=.5;
      s.connect(f).connect(g).connect(this.out);s.start(t0+i*gap+Math.random()*.03);}},
  needle(on){const c=this.ctx;if(!c)return;const g=this.crackle.gain;g.cancelScheduledValues(c.currentTime);g.setValueAtTime(g.value,c.currentTime);
    if(on){g.linearRampToValueAtTime(.08,c.currentTime+.08);g.setTargetAtTime(0,c.currentTime+.9,.35);}else g.setTargetAtTime(0,c.currentTime,.1);
    if(on){const o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(120,c.currentTime);o.frequency.exponentialRampToValueAtTime(40,c.currentTime+.15);
      g.gain.setValueAtTime(.25,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+.2);o.connect(g).connect(this.out);o.start();o.stop(c.currentTime+.25);}},
  deep(on){const c=this.ctx;if(!c)return;this.rumble.gain.setTargetAtTime(on?.55:0,c.currentTime,.8);this.tone.gain.setTargetAtTime(on?.015:.05,c.currentTime,.8);
    clearInterval(this.cT);if(on)this.cT=setInterval(()=>this.creak(),5200);},
  creak(){const c=this.ctx;if(!c)return;const o=c.createOscillator(),l=c.createOscillator(),lg=c.createGain(),g=c.createGain(),t=c.currentTime;
    o.type='sawtooth';o.frequency.setValueAtTime(95,t);o.frequency.linearRampToValueAtTime(62,t+1.6);l.frequency.value=7;lg.gain.value=6;l.connect(lg).connect(o.frequency);
    const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=500;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.05,t+.3);g.gain.linearRampToValueAtTime(0,t+1.7);
    o.connect(f).connect(g).connect(this.out);o.start();l.start();o.stop(t+1.8);l.stop(t+1.8);},
  mix(dist,inDeep){if(!this.ctx)return;const v=Math.max(.14,Math.min(1,1.25-dist/9))*(this.duck?.25:1);this.music.gain.setTargetAtTime(v,this.ctx.currentTime,.15);
    this.mlp.frequency.setTargetAtTime(inDeep?520:18000,this.ctx.currentTime,.3);},
  scratch(v){const c=this.ctx;if(!c)return;const now_=c.currentTime;if(now_-(this.sT||0)<.035)return;this.sT=now_;
    const b=c.createBuffer(1,c.sampleRate*.06,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.sin(Math.PI*i/d.length);
    const s=c.createBufferSource();s.buffer=b;const f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=Math.min(4000,300+Math.abs(v)*900);f.Q.value=2.5;
    const g=c.createGain();g.gain.value=Math.min(.35,.06+Math.abs(v)*.08);s.connect(f).connect(g).connect(this.out);s.start();},
  bass(){if(!this.an)return 0;this.an.getByteFrequencyData(this.bins);let s_=0;for(let i=1;i<6;i++)s_+=this.bins[i];return s_/5/255;},
  drum(i){const c=this.ctx;if(!c)return;const t=c.currentTime,o=this.out;
    const env=(g,a,d,peak)=>{g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(.001,t+a+d);};
    const nz=(len)=>{const b=c.createBuffer(1,c.sampleRate*len,c.sampleRate),d=b.getChannelData(0);for(let k=0;k<d.length;k++)d[k]=Math.random()*2-1;const s_=c.createBufferSource();s_.buffer=b;return s_;};
    if(i===0||i===7){const os=c.createOscillator(),g=c.createGain();os.frequency.setValueAtTime(i?60:150,t);os.frequency.exponentialRampToValueAtTime(i?38:45,t+(i?.9:.18));env(g,.003,i?1.1:.35,.9);
      if(i){const ws=c.createWaveShaper();const cv=new Float32Array(256);for(let k=0;k<256;k++){const x=k/128-1;cv[k]=Math.tanh(x*3);}ws.curve=cv;os.connect(ws).connect(g).connect(o);}else os.connect(g).connect(o);os.start(t);os.stop(t+1.3);}
    else if(i===1||i===4){const n=nz(.3),f=c.createBiquadFilter(),g=c.createGain();f.type=i===1?'bandpass':'highpass';f.frequency.value=i===1?1800:1200;env(g,.002,i===1?.2:.15,.7);n.connect(f).connect(g).connect(o);n.start(t);
      if(i===1){const os=c.createOscillator(),g2=c.createGain();os.frequency.value=190;env(g2,.002,.1,.4);os.connect(g2).connect(o);os.start(t);os.stop(t+.2);}
      if(i===4){for(const dt of [.012,.024]){const n2=nz(.1),g3=c.createGain();g3.gain.setValueAtTime(.5,t+dt);g3.gain.exponentialRampToValueAtTime(.001,t+dt+.05);n2.connect(f);n2.start(t+dt);}}}
    else if(i===2||i===3){const n=nz(.5),f=c.createBiquadFilter(),g=c.createGain();f.type='highpass';f.frequency.value=7000;env(g,.001,i===2?.05:.35,.35);n.connect(f).connect(g).connect(o);n.start(t);}
    else if(i===5){const os=c.createOscillator(),g=c.createGain();os.type='triangle';os.frequency.setValueAtTime(420,t);os.frequency.exponentialRampToValueAtTime(300,t+.08);env(g,.001,.09,.5);os.connect(g).connect(o);os.start(t);os.stop(t+.15);}
    else if(i===6){const os=c.createOscillator(),g=c.createGain();os.type='square';os.frequency.value=880;env(g,.001,.05,.12);os.connect(g).connect(o);os.start(t);os.stop(t+.08);}},
  chop(buf,i){const c=this.ctx;if(!c||!buf)return;const s_=c.createBufferSource();s_.buffer=buf;const g=c.createGain();g.gain.value=.9;s_.connect(g).connect(this.out);
    const start=buf.duration*(.12+i*.09);s_.start(0,start,.55);g.gain.setValueAtTime(.9,c.currentTime+.45);g.gain.linearRampToValueAtTime(0,c.currentTime+.55);},
  spray(){const c=this.ctx;if(!c)return;const b=c.createBuffer(1,c.sampleRate*.9,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.min(1,i/2000)*Math.min(1,(d.length-i)/6000);
    const s_=c.createBufferSource();s_.buffer=b;const f=c.createBiquadFilter();f.type='highpass';f.frequency.value=3500;const g=c.createGain();g.gain.value=.22;s_.connect(f).connect(g).connect(this.out);s_.start();},
  toggle(){this.on=!this.on;if(this.out)this.out.gain.setTargetAtTime(this.on?1:0,this.ctx.currentTime,.05);return this.on;}};
const sb=$('#snd');if(sb)sb.onclick=()=>{SND.start();const on=SND.toggle();sb.textContent=on?'Sound on':'Sound off';sb.setAttribute('aria-pressed',on?'true':'false');};

/* ====================================================== the community wall (front of the room) */
let gbCtx,gbTex;
const TAG={x0:-3.1,x1:2.45,y0:.55,y1:3.25};
function guestbook(){
  const W=TAG.x1-TAG.x0,H=TAG.y1-TAG.y0;const c=cnv(Math.round(W*260),Math.round(H*260));gbCtx=c.getContext('2d');gbTex=tex(c);GB.draw();
  const g=new THREE.Group();g.position.set((TAG.x0+TAG.x1)/2,0,ROOM.z1-.012);g.rotation.y=Math.PI;scene.add(g);
  const m=new THREE.Mesh(new THREE.PlaneGeometry(W,H),std({map:gbTex,transparent:true,roughness:.85,depthWrite:false}));m.position.set(0,(TAG.y0+TAG.y1)/2,0);g.add(m);
  const sp=new THREE.SpotLight('#fff1da',22,8,.7,.75,1.3);sp.position.set(-.3,4.5,1.6);sp.target.position.set(-.3,1.8,ROOM.z1);scene.add(sp,sp.target);
  addItem('guest',g,{w:W,h:H,kind:'guest',center:new THREE.Vector3((TAG.x0+TAG.x1)/2,(TAG.y0+TAG.y1)/2,ROOM.z1),normal:new THREE.Vector3(0,0,-1),title:'Sign the wall',meta:'Put your name up. Every name here is a nobody who showed up, and it stays forever.'});
}
function signupBoard(){
  const g=new THREE.Group();g.position.set(3.45,0,ROOM.z1-.02);g.rotation.y=Math.PI;scene.add(g);
  const c=cnv(560,800),x=c.getContext('2d');x.fillStyle='#f6f5f2';x.fillRect(0,0,560,800);
  x.fillStyle='#151311';x.font='70px "Archivo Black"';x.fillText('THE',40,110);x.fillText('NOBODY',40,185);x.fillText('LIST',40,260);
  x.fillStyle='#151311';x.fillRect(40,300,60,3);
  const perks=[['Free art, hidden around RVA.','You get the drop location first.'],['First listen of Crush Depth.','Before it\u2019s anywhere.'],['Listening party invites.','Everybody hears it at once.']];
  perks.forEach(([a_,b_],i)=>{x.fillStyle='#151311';x.font='bold 28px "Inter",sans-serif';x.fillText(a_,40,365+i*110);x.fillStyle='#6e6a64';x.font='24px "Inter",sans-serif';x.fillText(b_,40,400+i*110);});
  x.fillStyle='#151311';x.font='500 24px "IBM Plex Mono",monospace';x.fillText('TAP TO JOIN  \u2192',40,740);
  const m=new THREE.Mesh(new THREE.PlaneGeometry(1.15,1.64),std({map:tex(c),roughness:.95}));m.position.set(0,1.62,.006);g.add(m);
  const sp=new THREE.SpotLight('#fff1da',16,6,.5,.8,1.4);sp.position.set(3.45,4.2,2.4);sp.target.position.set(3.45,1.6,ROOM.z1);scene.add(sp,sp.target);
  addItem('signup',g,{w:1.4,h:1.8,kind:'signup',center:new THREE.Vector3(3.45,1.62,ROOM.z1),normal:new THREE.Vector3(0,0,-1),title:'The Nobody List',meta:'When I hide free art around Richmond, you get the location first. Plus the first listen of Crush Depth and listening party invites.'});
}
let handset,cordMesh;
/* ---------------------------------------------------- online bits (guestbook, shared wall, sign-ups, who's here) */
const NET={sb:null,ready:false,me:(()=>{try{let v=localStorage.getItem('swaii-id');if(!v){v=Math.random().toString(36).slice(2,10);localStorage.setItem('swaii-id',v);}return v;}catch(e){return Math.random().toString(36).slice(2,10);}})(),
  async connect(){const c=SITE.supabase||{};if(!c.url||!c.key){document.body.classList.add('offline');return;}
    try{const mod=await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');this.sb=mod.createClient(c.url,c.key,{auth:{persistSession:false,detectSessionInUrl:false,autoRefreshToken:false,storageKey:'swaii-gallery-guest'}});this.ready=true;
      document.body.classList.add('online');document.body.classList.remove('offline');GHOSTS.join();AUC.load();AUC.sub();AUX.load();}catch(e){console.error('network',e);document.body.classList.add('offline');}},
  sendStroke(pts,col,size,drp){if(!this.ready||!pts||!pts.length)return;this.sb.from('wall_strokes').insert({pts,color:col,size,drips:drp,by_id:this.me}).then(r=>{if(r.error)console.error(r.error);});}};
// what people do in the building, anonymously (visitor id is a random string on their device)
window.__track=(a,b)=>{try{TRACK.add(a,b);}catch(e){}};
const TRACK={q:[],t0:Date.now(),seen:new Set(),
  add(kind,target,meta){this.q.push({visitor_id:NET.me,kind,target:target?String(target).slice(0,80):null,meta:meta||null});if(this.q.length>25)this.flush();},
  once(kind,target,meta){const k=kind+'|'+target;if(this.seen.has(k))return;this.seen.add(k);this.add(kind,target,meta);},
  async flush(){if(!NET.ready||!this.q.length)return;const batch=this.q.splice(0,50);const {error}=await NET.sb.from('events').insert(batch);if(error){console.error(error);}},
  beacon(){if(!this.q.length)return;const c=SITE.supabase||{};if(!c.url)return;const batch=this.q.splice(0,50);
    try{fetch(c.url+'/rest/v1/events',{method:'POST',keepalive:true,headers:{'apikey':c.key,'Content-Type':'application/json','Prefer':'return=minimal'},body:JSON.stringify(batch)});}catch(e){}}};
{const u=new URL(location.href),utm={};['utm_source','utm_medium','utm_campaign','ref','src'].forEach(k=>{const v=u.searchParams.get(k);if(v)utm[k]=v.slice(0,40);});
  let back=false;try{back=!!localStorage.getItem('swaii-seen');localStorage.setItem('swaii-seen','1');}catch(e){}
  TRACK.add('visit',location.hash.slice(1)||null,Object.assign({ref:(document.referrer||'direct').slice(0,120),mobile:innerWidth<700,w:innerWidth,h:innerHeight,returning:back,tz:(Intl.DateTimeFormat().resolvedOptions().timeZone||'').slice(0,40)},utm));
  setInterval(()=>TRACK.flush(),6000);
  addEventListener('pagehide',()=>{TRACK.add('leave',null,{seconds:Math.round((Date.now()-TRACK.t0)/1000),faces:FACES.got.size});TRACK.beacon();});
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'){TRACK.add('away',null,{seconds:Math.round((Date.now()-TRACK.t0)/1000)});TRACK.beacon();}});}
const INQ={piece:null,open(piece,kind){this.piece=piece||null;const mus=kind==='music';if(mus)kind='other';$('#inqpiece').textContent=mus?piece:piece?'About: '+piece:'Commissions, prints, originals';
    $('#inq .kinds').hidden=mus;$('#inq h2').textContent=mus?'Want this one?':'Let’s talk.';$('#inqmsg').placeholder=mus?'Anything you want to tell me? (optional)':'Anything I should know? (size, budget, timeline)';$('#inqdone p').textContent=mus?'Got it. I’ll hit you back about how to get it.':'Got it. I’ll hit you back personally.';
    document.querySelectorAll('[data-kind]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.kind===(kind||'original')?'true':'false'));
    try{const n=localStorage.getItem('swaii-name');if(n&&!$('#inqname').value)$('#inqname').value=n;}catch(e){}
    $('#inqst').textContent='';$('#inqform').hidden=false;$('#inqdone').hidden=true;$('#inq').showModal();TRACK.add('inquire_open',piece||'general');},
  async send(){const name=$('#inqname').value.trim().slice(0,60),contact=$('#inqcontact').value.trim(),msg=$('#inqmsg').value.trim().slice(0,600),st=$('#inqst');
    const kind=document.querySelector('[data-kind][aria-pressed="true"]')?.dataset.kind||'other';
    if(!name){st.textContent='What’s your name?';return;}
    if(!(/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(contact)||/^[+\d][\d\s().-]{8,}$/.test(contact))){st.textContent='Leave a number or email so I can get back to you.';return;}
    if(!NET.ready){location.href='https://ig.me/m/jonswaii';return;}
    st.textContent='Sending…';const {error}=await NET.sb.from('inquiries').insert({name,contact,piece:this.piece,kind,message:msg||null,visitor_id:NET.me});
    if(error){st.textContent='Didn’t go through. Try again or DM me.';return;}
    TRACK.add('inquiry',this.piece||'general',{kind});try{localStorage.setItem('swaii-name',name);}catch(e){}
    $('#inqform').hidden=true;$('#inqdone').hidden=false;}};
document.querySelectorAll('[data-kind]').forEach(b=>b.onclick=()=>document.querySelectorAll('[data-kind]').forEach(o=>o.setAttribute('aria-pressed',o===b?'true':'false')));
const WALL={async load(){const {data,error}=await NET.sb.from('wall_strokes').select('pts,color,size,drips,by_id').order('created_at',{ascending:false}).limit(2500);
    if(error){console.error(error);return;}primed();(data||[]).reverse().forEach(st=>this.replay(st,false));
    $('#wclear').hidden=true;$('#wsave').textContent='Save';ITEMS.paint&&(ITEMS.paint.meta='Everyone paints on the same wall. Add yours.');
    NET.sb.channel('wall').on('postgres_changes',{event:'INSERT',schema:'public',table:'wall_strokes'},p=>{if(p.new.by_id!==NET.me)this.replay(p.new,true);}).subscribe();},
  replay(st,drp){const pts=st.pts||[];let prev=null;pts.forEach(([u,v])=>{dab(u,v,prev,st.color||PAL.black,st.size||14,drp&&st.drips);prev={u,v};});}};
const GB={notes:[],open(){const on=NET.ready;$('#gbform').hidden=!on;$('#gboff').hidden=on;$('#gbnext').hidden=true;$('#gbst').textContent='';},
  async load(){const {data}=await NET.sb.from('guestbook').select('name,msg,color,created_at').order('created_at',{ascending:false}).limit(27);this.notes=data||[];this.draw();this.list();
    NET.sb.channel('gb').on('postgres_changes',{event:'INSERT',schema:'public',table:'guestbook'},p=>{this.notes.unshift(p.new);this.notes=this.notes.slice(0,27);this.draw();this.list();}).subscribe();},
  draw(){const x=gbCtx;if(!x)return;const w=x.canvas.width,h=x.canvas.height;x.clearRect(0,0,w,h);
    // header painted on the wall
    x.save();x.font=`${h*.11}px "Archivo Black"`;x.fillStyle='rgba(21,19,17,.92)';x.fillText('THE NOBODIES',w*.03,h*.13);x.restore();
    for(let i=0;i<6;i++)drip(x,w*.03+R(0,w*.42),h*.13,'rgba(21,19,17,.85)',R(10,60),R(3,6));
    scrawl(x,'every name here is a nobody who showed up \u2192 sign the wall',w*.47,h*.11,h*.05,-.02,PAL.red,'Reenie Beanie',.9);
    const list=(this.notes.length?this.notes.slice().reverse():[]).concat([]);
    const seed=(str)=>{let a_=7;for(const ch of str)a_=(a_*31+ch.charCodeAt(0))|0;return mulberry(a_);};
    const all=[{name:'JON',msg:'first one up',color:PAL.orange,created_at:'0'}].concat(list);
    all.forEach((n,i)=>{const r=seed(String(n.name)+String(n.created_at)+i);const col=i%7,row=Math.floor(i/7)%4;
      const cx=w*(.07+col*.135+(r()-.5)*.05),cy=h*(.3+row*.19+(r()-.5)*.06);const ang=(r()-.5)*.28;
      const nm=String(n.name||'nobody').slice(0,20);const size=h*(nm.length>10?.07:.1)*(.85+r()*.35);
      const style=Math.floor(r()*3),fill=n.color||PAL.black;
      x.save();x.translate(cx,cy);x.rotate(ang);
      if(style===0){x.font=`${size}px "Permanent Marker"`;x.lineWidth=size*.12;x.strokeStyle='#151311';x.lineJoin='round';x.strokeText(nm,0,0);x.fillStyle=fill;x.fillText(nm,0,0);}
      else if(style===1){x.font=`${size*.9}px "Archivo Black"`;x.fillStyle=fill;x.fillText(nm.toUpperCase(),0,0);x.lineWidth=2;x.strokeStyle='rgba(21,19,17,.6)';x.strokeText(nm.toUpperCase(),0,0);}
      else{x.font=`${size*1.1}px "Reenie Beanie"`;x.fillStyle=fill;x.fillText(nm,0,0);}
      const tw=Math.min(x.measureText(nm).width,w*.2);
      if(r()<.6)for(let k=0;k<3;k++){x.fillStyle=fill;const dx=r()*tw,l=size*(.2+r()*.8),dw=Math.max(1.5,size*.04);x.fillRect(dx,size*.08,dw,l);x.beginPath();x.arc(dx+dw/2,size*.08+l,dw*.8,0,7);x.fill();}
      if(n.msg){x.font=`${size*.36}px "Reenie Beanie"`;x.fillStyle='rgba(21,19,17,.85)';x.fillText(String(n.msg).slice(0,60),2,size*.5);}
      x.restore();});
    gbTex.needsUpdate=true;},
  list(){const el=$('#gblist');if(!el)return;el.innerHTML='';return;el.innerHTML='';this.notes.slice(0,8).forEach(n=>{const d=document.createElement('div');d.className='gbn';d.style.background=n.color||'#fff3a8';
      const m=document.createElement('p');m.textContent=n.msg;const a=document.createElement('b');a.textContent='— '+(n.name||'nobody');d.append(m,a);el.appendChild(d);});},
  async post(){const name=$('#gbname').value.trim().slice(0,20),msg=$('#gbmsg').value.trim().slice(0,60),st=$('#gbst');
    if(name.length<1){st.textContent='Put your name in first.';return;}
    try{const last=+localStorage.getItem('gb-last')||0;if(Date.now()-last<60000){st.textContent='One tag a minute. Let it dry.';return;}}catch(e){}
    st.textContent='Shaking the can\u2026';const color=document.querySelector('[data-note][aria-pressed="true"]')?.dataset.note||PAL.orange;
    const row={name,msg:msg||null,color};const {error}=await NET.sb.from('guestbook').insert(row);if(error){st.textContent='Can ran dry. Try again.';console.error(error);return;}
    try{localStorage.setItem('gb-last',Date.now());localStorage.setItem('swaii-name',name);}catch(e){}SND.spray&&SND.spray();TRACK.add('tag',name);
    $('#gbname').value='';$('#gbmsg').value='';st.textContent='You\u2019re on the wall. Forever.';$('#gbnext').hidden=false;}};
const SU={open(){const on=NET.ready;$('#suform').hidden=!on;$('#suoff').hidden=on;$('#sust').textContent='';
    try{const n=localStorage.getItem('swaii-name');if(n&&!$('#suname').value)$('#suname').value=n;}catch(e){}},
  async go(src='list'){const ph=$('#sucontact').value.trim(),em=(($('#suemail')||{}).value||'').trim(),st=$('#sust'),name=$('#suname').value.trim().slice(0,40),ig=$('#suig').value.trim().replace(/^@/,'').slice(0,40);
    const phOk=/^[+\d][\d\s().-]{8,}$/.test(ph),emOk=/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em);
    if(!ph&&!em){st.textContent='Drop a number or an email.';return;}
    if(ph&&!phOk){st.textContent='That number looks off.';return;}if(em&&!emOk){st.textContent='That email looks off.';return;}
    const v=[phOk?ph:'',emOk?em:''].filter(Boolean).join(' · ');st.textContent='Writing you down…';
    const interests=[...document.querySelectorAll('[data-int][aria-pressed="true"]')].map(b=>b.dataset.int);
    const {error}=await NET.sb.from('signups').insert({contact:v,name:name||null,instagram:ig||null,interests:interests.length?interests:null,source:src,visitor_id:NET.me});
    st.textContent=error?'Couldn’t save it. Try again.':'You’re on the list.'+(phOk?' Watch your phone.':' Watch your inbox.');if(!error){$('#sucontact').value='';if($('#suemail'))$('#suemail').value='';TRACK.add('signup',src,{interests});try{localStorage.setItem('swaii-listed','1');}catch(e){}}}};
document.querySelectorAll('[data-int]').forEach(b=>b.onclick=()=>b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')==='true'?'false':'true'));

/* ---------------------------------------------------- who's here: other visitors as shadows */
const GHOSTS={pool:[],others:{},ch:null,
  build(){const c=cnv(128,320),x=c.getContext('2d');const g=x.createLinearGradient(0,0,0,320);g.addColorStop(0,'rgba(20,18,30,.55)');g.addColorStop(1,'rgba(20,18,30,0)');x.fillStyle=g;
    x.beginPath();x.arc(64,44,30,0,7);x.fill();x.beginPath();x.moveTo(20,320);x.quadraticCurveTo(14,100,64,86);x.quadraticCurveTo(114,100,108,320);x.fill();
    const t=tex(c);for(let i=0;i<8;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(.62,1.6),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,opacity:0}));m.position.set(0,.8,0);m.visible=false;scene.add(m);this.pool.push(m);}},
  join(){if(!NET.ready)return;this.ch=NET.sb.channel('room',{config:{presence:{key:NET.me}}});
    this.ch.on('presence',{event:'sync'},()=>{const st=this.ch.presenceState();this.others={};Object.keys(st).forEach(k=>{if(k!==NET.me&&st[k][0])this.others[k]=st[k][0];});
      const n=Object.keys(st).length;const el=$('#here');el.hidden=n<2;el.textContent=n+' in the building';})
    .subscribe(async s=>{if(s==='SUBSCRIBED'){this.live=true;this.send();setInterval(()=>this.send(),1500);}});},
  send(){if(!this.live||!ui.scene.classList.contains('in'))return;const p={x:+camera.position.x.toFixed(2),z:+camera.position.z.toFixed(2)};
    if(this.lastSent&&Math.abs(this.lastSent.x-p.x)+Math.abs(this.lastSent.z-p.z)<.05)return;this.lastSent=p;this.ch.track(p);},
  tick(){if(!this.pool.length)return;if(INROOF(cur)){this.pool.forEach(m=>m.visible=false);return;}const keys=Object.keys(this.others);this.pool.forEach((m,i)=>{const o=this.others[keys[i]];
    if(!o){m.material.opacity=Math.max(0,m.material.opacity-.03);if(m.material.opacity<=0)m.visible=false;return;}
    m.visible=true;m.material.opacity=Math.min(.9,m.material.opacity+.03);
    let tx=o.x,tz=o.z;if(o.x>30&&o.x<60){const slots=[-1.9,1.9,-.95,.95,-2.8,2.8,0,-3.6];tx=AU.x+slots[i%slots.length];tz=AU.z-AU.d/2+2.1+(i>3?.6:0);
      if(Math.abs(m.position.x-tx)>8){m.position.x=tx;m.position.z=tz;}}
    m.position.x+=(tx-m.position.x)*.05;m.position.z+=(tz-m.position.z)*.05;
    m.lookAt(camera.position.x,.8,camera.position.z);});}};

/* ---------------------------------------------------- hidden faces */
const FACES={spots:[[-9.4,.012,-4.05,0,1,0],[-4.485,.45,37.2,1,0,0],[3.6,.32,34.515,0,0,1],[-2.1,2.9,45.485,0,0,-1],[-2.0,.15,-42.47,0,0,1],[-10.8,.13,-7.05,1,0,0],[3.485,.4,-38.2,-1,0,0]],
  meshes:[],got:new Set(),pop:[],
  build(){try{(JSON.parse(localStorage.getItem('swaii-faces')||'[]')).forEach(i=>this.got.add(i));}catch(e){}
    this.spots.forEach(([x,y,z,nx,ny,nz],i)=>{const c=cnv(256,256),cx=c.getContext('2d');face(cx,128,132,220,{col:'#151311',fill:[PAL.orange,PAL.gold,PAL.pink,PAL.purple][i%4],fillA:.85,third:i%2===1});
      const m=new THREE.Mesh(new THREE.PlaneGeometry(.2,.2),std({map:tex(c),transparent:true,roughness:.8,emissive:'#ffd36b',emissiveIntensity:0}));
      const n=new THREE.Vector3(nx,ny,nz);m.position.set(x,y,z).addScaledVector(n,.004);m.lookAt(m.position.clone().add(n));scene.add(m);
      const hit=new THREE.Mesh(new THREE.PlaneGeometry(.5,.5),new THREE.MeshBasicMaterial({visible:false}));hit.position.copy(m.position);hit.quaternion.copy(m.quaternion);hit.userData.key='hf'+i;scene.add(hit);pickables.push(hit);
      this.meshes[i]=m;if(this.got.has(i))m.material.emissiveIntensity=.35;});
    this.pill();},
  found(i){const m=this.meshes[i];this.pop[i]=performance.now();if(this.got.has(i)){return;}this.got.add(i);
    try{localStorage.setItem('swaii-faces',JSON.stringify([...this.got]));}catch(e){}m.material.emissiveIntensity=.35;this.chime(this.got.size===this.spots.length);this.pill(true);
    if(this.got.size===this.spots.length)setTimeout(()=>this.unlock(),900);},
  pill(flash){const el=$('#faces');el.hidden=!this.got.size;el.textContent=`Faces ${this.got.size}/${this.spots.length}`;if(flash){el.classList.remove('flash');void el.offsetWidth;el.classList.add('flash');}},
  chime(big){const c=SND.ctx;if(!c)return;const notes=big?[523,659,784,1047]:[659,988];notes.forEach((f,k)=>{const o=c.createOscillator(),g=c.createGain(),t=c.currentTime+k*.09;o.type='triangle';o.frequency.value=f;
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.18,t+.01);g.gain.exponentialRampToValueAtTime(.001,t+.6);o.connect(g).connect(SND.out);o.start(t);o.stop(t+.7);});},
  unlock(){const v=(SITE.vault||[])[0];const d=$('#unlock');if(v){$('#unaudio').src=v.file;$('#untitle').textContent=v.title;}TRACK.add('faces_complete');
    let listed=false;try{listed=!!localStorage.getItem('swaii-listed');}catch(e){}
    const gate=NET.ready&&!listed;$('#ungate').hidden=!gate;$('#unopen').hidden=gate;d.showModal();},
  tick(t){this.meshes.forEach((m,i)=>{const p=this.pop[i];if(!p)return;const k=(t-p)/500;if(k>1){m.scale.setScalar(1);this.pop[i]=0;return;}m.scale.setScalar(1+Math.sin(k*Math.PI)*.6);});}};

/* ---------------------------------------------------- the payphone rings */
const vm=$('#vm');let vmChain=null;
const PHONE={ringing:false,next:0,armed:false,
  arm(){if(this.armed)return;this.armed=true;this.next=performance.now()+25000;},
  tick(t){if(this.armed&&!this.ringing&&t>this.next&&ui.scene.classList.contains('in')&&cur!=='phone'&&!document.querySelector('dialog[open]'))this.ring();
    if(handset)handset.rotation.z=this.ringing?Math.sin(t*.09)*.06*(Math.sin(t*.003)>0?1:0):0;},
  ring(){const c=SND.ctx;if(!c)return;this.ringing=true;$('#ringing').hidden=false;const t0=c.currentTime;this.nodes=[];
    for(let r=0;r<4;r++){const t=t0+r*4;[440,480].forEach(f=>{const o=c.createOscillator(),g=c.createGain(),lfo=c.createOscillator(),lg=c.createGain();o.frequency.value=f;lfo.frequency.value=20;lg.gain.value=.04;
      lfo.connect(lg).connect(g.gain);g.gain.setValueAtTime(0,t);g.gain.setValueAtTime(.05,t+.01);g.gain.setValueAtTime(.05,t+2);g.gain.setValueAtTime(0,t+2.01);o.connect(g).connect(SND.out);o.start(t);o.stop(t+2.05);lfo.start(t);lfo.stop(t+2.05);this.nodes.push(o,lfo);});}
    this.timer=setTimeout(()=>this.stop(),16000);},
  stop(){this.ringing=false;$('#ringing').hidden=true;clearTimeout(this.timer);(this.nodes||[]).forEach(n=>{try{n.stop();}catch(e){}});this.nodes=[];this.next=performance.now()+90000;},
  answerUI(){if(this.ringing)this.stop();$('#vmst').textContent=SITE.voicemail?'Voicemail from Jon.':'A message from Jon. Pick up.';},
  pickUp(){SND.start();const c=SND.ctx;if(!c)return;if(!vmChain){try{const src=c.createMediaElementSource(vm);const hp=c.createBiquadFilter();hp.type='highpass';hp.frequency.value=320;const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=3200;
      const g=c.createGain();g.gain.value=1.2;src.connect(hp).connect(lp).connect(g).connect(SND.out);vmChain=true;}catch(e){}}
    if(!au.paused)au.pause();
    if(SITE.voicemail){vm.src=SITE.voicemail;vm.currentTime=0;vm.play();$('#vmst').textContent='Voicemail from Jon.';}
    else{const tr=tracks[Math.floor(Math.random()*tracks.length)];vm.src=tr.file;vm.onloadedmetadata=()=>{vm.currentTime=Math.min(45,vm.duration*.3);vm.play();setTimeout(()=>vm.pause(),22000);vm.onloadedmetadata=null;};
      $('#vmst').textContent='“'+tr.title+'” — he left you a bar.';}}};

/* ---------------------------------------------------- listening parties: everyone hears it at the same time */
const PARTY={check(){const p=SITE.party||{};const el=$('#party');if(!p.start||!p.file){el.hidden=true;return;}
    const t0=Date.parse(p.start),tnow=Date.now();const dur=(p.minutes||60)*60000;
    if(tnow<t0){const d=new Date(t0);el.hidden=false;el.className='party soon';el.innerHTML='';const b=document.createElement('b');b.textContent='Listening party';const s_=document.createElement('span');
      s_.textContent=(p.title?p.title+' · ':'')+d.toLocaleString([], {weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});el.append(b,s_);}
    else if(tnow<t0+dur){el.hidden=false;el.className='party live';el.innerHTML='';const b=document.createElement('b');b.textContent='● LIVE: listening party';const btn=document.createElement('button');btn.type='button';btn.textContent='Join';
      btn.onclick=()=>{SND.start();au.src=p.file;ct=-1;au.onloadedmetadata=()=>{au.currentTime=Math.max(0,(Date.now()-t0)/1000)%(au.duration||1e9);au.play();au.onloadedmetadata=null;};nowt.textContent='Listening party · '+(p.title||'');now.hidden=false;};
      el.append(b,btn);}else el.hidden=true;
    clearTimeout(this.t);this.t=setTimeout(()=>this.check(),20000);}};

/* ---------------------------------------------------- voice notes on the paintings */
const vnote=$('#vnote');
function voiceBtn(k){const a=(SITE.art||{})[k]||{},b=$('#pvoice');b.hidden=!a.voice;if(!a.voice)return;b.textContent='▶ Hear it from Jon';
  b.onclick=()=>{if(!vnote.paused&&vnote.dataset.k===k){vnote.pause();b.textContent='▶ Hear it from Jon';return;}vnote.src=a.voice;vnote.dataset.k=k;SND.duck=true;vnote.play();b.textContent='❚❚ Jon’s talking';};
  vnote.onended=vnote.onpause=()=>{SND.duck=false;b.textContent='▶ Hear it from Jon';};}
document.querySelectorAll('[data-note]').forEach(b=>b.onclick=()=>document.querySelectorAll('[data-note]').forEach(o=>o.setAttribute('aria-pressed',o===b?'true':'false')));
$('#gbpost').onclick=()=>GB.post();$('#gbnext').onclick=()=>show('signup');$('#sugo').onclick=()=>SU.go('list');
$('#ungo').onclick=async()=>{const v=$('#uncontact').value.trim(),st=$('#unst');
  if(!(/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)||/^[+\d][\d\s().-]{8,}$/.test(v))){st.textContent='Drop a real number or email.';return;}
  st.textContent='Unlocking\u2026';let name=null;try{name=localStorage.getItem('swaii-name');}catch(e){}
  const {error}=await NET.sb.from('signups').insert({contact:v,name,interests:['music'],source:'faces',visitor_id:NET.me});
  if(error){st.textContent='Didn\u2019t go through. Try again.';return;}try{localStorage.setItem('swaii-listed','1');}catch(e){}TRACK.add('signup','faces');
  $('#ungate').hidden=true;$('#unopen').hidden=false;$('#unaudio').play().catch(()=>{});};
$('#inqsend').onclick=()=>INQ.send();$('#inqx').onclick=()=>$('#inq').close();
$('#unx').onclick=()=>{$('#unaudio').pause();$('#unlock').close();};

/* ---------------------------------------------------- 955 EVERGREEN: the lobby (its own zone, z≈40) */
const LB={x:0,z:40,w:9,d:11,h:4};const INLB=k=>k==='lobby'||k==='lbdrops';
const LBZ0=LB.z-LB.d/2,LBZ1=LB.z+LB.d/2;
const LBPOSE={pos:new THREE.Vector3(0,1.62,LBZ1-1.9),look:new THREE.Vector3(0,1.62,LBZ0)};
let lbFlick=[],lbInd=null,lbIndCtx=null;
function lbWall(wM,hM,seed){const k=Math.min(220,2048/wM),w=Math.round(wM*k),h=Math.round(hM*k),c=cnv(w,h),x=c.getContext('2d');const r=mulberry(seed);
  // pre-war lobby, freshly painted: deep green wainscot with panels, warm cream above, crown and black base
  x.fillStyle='#ece4cf';x.fillRect(0,0,w,h);
  const top=x.createLinearGradient(0,0,0,h*.5);top.addColorStop(0,'rgba(0,0,0,.07)');top.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=top;x.fillRect(0,0,w,h*.5);
  const band=h*(1-1.15/hM);x.fillStyle='#24443a';x.fillRect(0,band,w,h-band);
  const pw=k*.9,py=band+(h-band)*.14,ph=(h-band)*.6,lw=Math.max(2,k*.012);
  for(let X=k*.15;X+pw<w;X+=pw+k*.15){x.lineWidth=lw;x.strokeStyle='rgba(0,0,0,.28)';x.strokeRect(X+lw,py+lw,pw,ph);x.strokeStyle='rgba(255,255,255,.12)';x.strokeRect(X,py,pw,ph);}
  x.fillStyle='#1a332b';x.fillRect(0,band-k*.05,w,k*.05);x.fillStyle='rgba(255,255,255,.18)';x.fillRect(0,band-k*.05,w,2);
  x.fillStyle='#f6f1e4';x.fillRect(0,0,w,k*.08);x.fillStyle='rgba(0,0,0,.12)';x.fillRect(0,k*.08,w,3);
  x.fillStyle='#121212';x.fillRect(0,h-k*.14,w,k*.14);x.fillStyle='rgba(255,255,255,.08)';x.fillRect(0,h-k*.14,w,2);
  for(let i=0;i<220;i++){x.fillStyle=`rgba(0,0,0,${r()*.014})`;x.fillRect(r()*w,r()*band,4+r()*60,4+r()*60);}
  return tex(c);}
function lbFloor(){const s=2048,c=cnv(s,s),x=c.getContext('2d');const n=16,t=s/n;const r=mulberry(955);
  // polished black and white tile, clean grout
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){const v=r()*10|0;x.fillStyle=(i+j)%2?`rgb(${29+v},${28+v},${25+v})`:`rgb(${214-v},${209-v},${196-v})`;x.fillRect(i*t,j*t,t,t);
    for(let k=0;k<38;k++){const a=i*t+r()*t,b=j*t+r()*t;x.fillStyle=(i+j)%2?'rgba(211,199,178,.045)':'rgba(95,83,69,.04)';x.fillRect(a,b,1+r()*3,1+r()*2);}}
  x.fillStyle='rgba(120,115,105,.55)';for(let i=0;i<=n;i++){x.fillRect(i*t-1,0,2,s);x.fillRect(0,i*t-1,s,2);}
  const t_=tex(c,{rep:true});t_.repeat.set(1.5,1.8);return t_;}
function steelTex(w,h,seed=3){const c=cnv(w,h),x=c.getContext('2d');const r=mulberry(seed);x.fillStyle='#8d9094';x.fillRect(0,0,w,h);
  for(let i=0;i<h;i+=2){x.fillStyle=`rgba(${r()>.5?255:0},${r()>.5?255:0},${r()>.5?255:0},${r()*.05})`;x.fillRect(0,i,w,1);}
  x.strokeStyle='rgba(30,30,30,.35)';for(let i=0;i<60;i++){x.lineWidth=r()*1.5;x.beginPath();const sx=r()*w,sy=r()*h;x.moveTo(sx,sy);x.lineTo(sx+(r()-.5)*120,sy+(r()-.5)*30);x.stroke();}
  for(let i=0;i<20;i++){x.fillStyle=`rgba(40,30,20,${r()*.2})`;x.beginPath();x.arc(r()*w,h*.6+r()*h*.4,10+r()*30,0,7);x.fill();}
  return c;}
// your paintings, run through the machine: channel split, sliced, scanned, burnt, pasted up
function morph(img,seed){const W=600,H=800,c=cnv(W,H),x=c.getContext('2d');const r=mulberry(seed);
  const s=Math.max(W/img.width,H/img.height);x.drawImage(img,(W-img.width*s)/2,(H-img.height*s)/2,img.width*s,img.height*s);
  let d;try{d=x.getImageData(0,0,W,H);}catch(e){return c;}
  const src=new Uint8ClampedArray(d.data),o=d.data,sh=10+(r()*12|0);
  const post=v=>Math.min(255,Math.max(0,(Math.round(v/51)*51-128)*1.35+128));
  for(let y=0;y<H;y++)for(let X=0;X<W;X++){const i=(y*W+X)*4;const ir=(y*W+Math.min(W-1,X+sh))*4,ib=(y*W+Math.max(0,X-sh))*4;
    o[i]=post(src[ir]);o[i+1]=post(src[i+1]);o[i+2]=post(src[ib+2]);if(y%4===0){o[i]*=.72;o[i+1]*=.72;o[i+2]*=.72;}}
  x.putImageData(d,0,0);
  for(let k=0;k<12;k++){const y=r()*H|0,h=6+r()*44|0,dx=(r()-.5)*90|0;const band=x.getImageData(0,y,W,h);x.putImageData(band,dx,y);
    if(r()<.4){x.fillStyle=['rgba(217,84,30,.55)','rgba(42,63,184,.5)','rgba(255,255,255,.4)'][k%3];x.fillRect(0,y,W,2);}}
  for(let i=0;i<2500;i++){x.fillStyle=r()<.5?'rgba(0,0,0,.35)':'rgba(255,255,255,.25)';x.fillRect(r()*W,r()*H,1+r()*2,1);}
  const g=x.createRadialGradient(W/2,H/2,H*.25,W/2,H/2,H*.72);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(35,15,5,.9)');x.fillStyle=g;x.fillRect(0,0,W,H);
  // burn holes
  for(let k=0;k<3;k++){const bx=r()*W,by=r()*H,br=8+r()*22;const bg=x.createRadialGradient(bx,by,br*.3,bx,by,br*2.2);bg.addColorStop(0,'#0b0705');bg.addColorStop(.45,'rgba(40,18,6,.85)');bg.addColorStop(1,'rgba(40,18,6,0)');x.fillStyle=bg;x.beginPath();x.arc(bx,by,br*2.2,0,7);x.fill();}
  // torn paste-up edge + tape
  x.globalCompositeOperation='destination-in';x.fillStyle='#000';x.beginPath();x.moveTo(0,8);for(let X=0;X<=W;X+=20)x.lineTo(X,4+r()*14);for(let y=0;y<=H;y+=20)x.lineTo(W-4-r()*12,y);for(let X=W;X>=0;X-=20)x.lineTo(X,H-4-r()*14);for(let y=H;y>=0;y-=20)x.lineTo(4+r()*12,y);x.closePath();x.fill();
  x.globalCompositeOperation='source-over';x.fillStyle='rgba(230,220,190,.75)';[[30,20,-.5],[W-30,24,.5],[34,H-22,.4],[W-34,H-20,-.4]].forEach(([tx,ty,a])=>{x.save();x.translate(tx,ty);x.rotate(a);x.fillRect(-36,-10,72,20);x.restore();});
  return c;}
function lbFramed(img){const W=900,H=1200,c=cnv(W,H),x=c.getContext('2d');x.fillStyle='#111';x.fillRect(0,0,W,H);x.fillStyle='#f4f1ea';x.fillRect(30,30,W-60,H-60);
  const m=110,s=Math.min((W-m*2)/img.width,(H-m*2)/img.height),dw=img.width*s,dh=img.height*s,ox=(W-dw)/2,oy=(H-dh)/2;x.drawImage(img,ox,oy,dw,dh);
  x.strokeStyle='rgba(0,0,0,.25)';x.lineWidth=3;x.strokeRect(ox,oy,dw,dh);return c;}
function lbPoster(key,src,wM,pos,rotY){const g=new THREE.Group();g.position.set(...pos);g.rotation.y=rotY;scene.add(g);
  const hM=wM*4/3;const mat=std({color:'#ffffff',roughness:.9,transparent:true,alphaTest:.3,emissive:'#ffffff',emissiveIntensity:.08});
  const m=new THREE.Mesh(new THREE.PlaneGeometry(wM,hM),mat);g.add(m);mat.visible=false;
  const im=new Image();im.onload=()=>{try{const t=tex(lbFramed(im));mat.map=t;mat.emissiveMap=t;mat.visible=true;mat.needsUpdate=true;}catch(e){}};im.src=src;
  const it=(SITE.art||{})[key.slice(2)]||{};
  addItem(key,g,{kind:'lbart',target:key.slice(2),w:wM,h:hM,title:it.title||'Jon Swaii',meta:'Take it up to the gallery.'});return g;}
function drawInd(f,dir){if(!lbIndCtx)return;const x=lbIndCtx;x.fillStyle='#0a0606';x.fillRect(0,0,256,96);x.font='bold 64px "IBM Plex Mono",monospace';x.textAlign='center';x.textBaseline='middle';
  x.shadowColor='#ff3020';x.shadowBlur=18;x.fillStyle='#ff3a24';x.fillText(f,150,52);if(dir){x.font='bold 40px "IBM Plex Mono",monospace';x.fillText(dir>0?'▲':'▼',62,50);}x.shadowBlur=0;lbInd.needsUpdate=true;}
function lobbyRoom(){const {x:cx,z:cz,w,d,h}=LB,x0=cx-w/2,x1=cx+w/2;
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(w,d),std({map:lbFloor(),roughness:.32,metalness:0}));fl.rotation.x=-Math.PI/2;fl.position.set(cx,0,cz);fl.receiveShadow=true;scene.add(fl);
  const ceil=new THREE.Mesh(new THREE.PlaneGeometry(w,d),std({color:'#e9e4d8',roughness:1}));ceil.rotation.x=Math.PI/2;ceil.position.set(cx,h,cz);scene.add(ceil);
  const wall=(ww,pos,ry,seed)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(ww,h),std({map:lbWall(ww,h,seed),roughness:.95}));m.position.set(...pos);m.rotation.y=ry;m.receiveShadow=true;scene.add(m);return m;};
  wall(w,[cx,h/2,LBZ0],0,1);wall(d,[x0,h/2,cz],Math.PI/2,2);wall(d,[x1,h/2,cz],-Math.PI/2,3);wall(w,[cx,h/2,LBZ1],Math.PI,4);
  // fluorescent fixtures, one of them dying
  const tubeM=()=>std({color:'#f4f8ff',emissive:'#e8f0ff',emissiveIntensity:1.4});
  [[-1.6,37],[1.6,37],[0,41.5],[-1.6,43.6]].forEach(([fx,fz],i)=>{const m=tubeM();box(.22,.06,1.5,std({color:'#cfcac0'}),[fx,h-.04,fz]);box(.12,.04,1.4,m,[fx,h-.08,fz]);
    const L=new THREE.PointLight('#fff1dc',7,9,1.6);L.position.set(fx,h-.4,fz);scene.add(L);lbFlick.push({m,L,base:L.intensity,bad:false,t:0});});
  // the elevator: steel frame, two doors, a call plate, the floor display
  const eg=new THREE.Group();eg.position.set(cx,0,LBZ0+.02);scene.add(eg);
  const st=tex(steelTex(512,512,9));const steel=std({map:st,metalness:.55,roughness:.42,color:'#b9bdc2'});
  box(2.1,2.75,.12,std({color:'#2b2b2d',metalness:.4,roughness:.5}),[0,1.375,.04],eg);
  box(.82,2.35,.04,steel,[-.42,1.18,.12],eg);box(.82,2.35,.04,steel,[.42,1.18,.12],eg);
  box(.02,2.35,.05,std({color:'#111'}),[0,1.18,.13],eg);
  const ic=cnv(256,96);lbIndCtx=ic.getContext('2d');lbInd=tex(ic);
  const ind=new THREE.Mesh(new THREE.PlaneGeometry(.62,.24),new THREE.MeshBasicMaterial({map:lbInd}));ind.position.set(0,2.95,.07);eg.add(ind);drawInd('L',0);
  box(.16,.32,.03,steel,[1.22,1.25,.06],eg);const cb=new THREE.Mesh(new THREE.CircleGeometry(.04,24),std({color:'#ffcf7a',emissive:'#ffb347',emissiveIntensity:1.2}));cb.position.set(1.22,1.3,.08);eg.add(cb);
  const pc=cnv(512,140),px=pc.getContext('2d');px.fillStyle='#151311';px.fillRect(0,0,512,140);px.fillStyle='#e8e0cc';px.font='bold 54px Archivo Black,Inter,sans-serif';px.textAlign='center';px.fillText('ELEVATOR',256,64);px.font='26px "IBM Plex Mono",monospace';px.fillText('TAP TO RIDE',256,112);
  const plate=new THREE.Mesh(new THREE.PlaneGeometry(.9,.25),new THREE.MeshBasicMaterial({map:tex(pc)}));plate.position.set(0,3.3,.06);eg.add(plate);
  addItem('lbelev',eg,{kind:'lbelev',w:2.2,h:3.2,center:new THREE.Vector3(cx,1.6,LBZ0),normal:new THREE.Vector3(0,0,1),title:'Elevator',meta:''});
  // building directory: felt letter board
  const dc=cnv(640,820),dx=dc.getContext('2d');dx.fillStyle='#141414';dx.fillRect(0,0,640,820);for(let y=8;y<820;y+=14){dx.fillStyle='#1d1d1d';dx.fillRect(0,y,640,6);}
  dx.fillStyle='#ecece6';dx.textAlign='center';dx.font='bold 46px "IBM Plex Mono",monospace';dx.fillText('955 EVERGREEN',320,80);dx.font='26px "IBM Plex Mono",monospace';dx.fillText('— DIRECTORY —',320,124);
  dx.textAlign='left';dx.font='bold 38px "IBM Plex Mono",monospace';
  [['PH','AUCTION ROOM'],['6','JON’S APARTMENT'],['5','REMARKABLE NOBODY'],['4','MOVIE THEATER'],['3','STUDIO'],['2','GALLERY'],['L','LOBBY · ART DROPS'],['B','COLD CASE']].forEach(([f,n],i)=>{const y=190+i*74;dx.fillStyle='#ecece6';dx.fillText(f,60,y);dx.fillText(n,160,y);});
  dx.font='22px "IBM Plex Mono",monospace';dx.fillStyle='#ecece6';dx.textAlign='center';dx.fillText('NO LOITERING · MGMT',320,792);
  const dg=new THREE.Group();dg.position.set(cx+2.45,1.7,LBZ0+.03);scene.add(dg);
  box(1.12,1.42,.05,std({color:'#3a2a1c',roughness:.6}),[0,0,0],dg);const dm=new THREE.Mesh(new THREE.PlaneGeometry(1.0,1.28),std({map:tex(dc),roughness:.9,emissive:'#ffffff',emissiveIntensity:.12,emissiveMap:tex(dc)}));dm.position.z=.03;dg.add(dm);
  addItem('lbdir',dg,{kind:'lbdir',w:1.2,h:1.5,title:'Directory',meta:''});
  // the paintings, morphed and pasted up
  lbPoster('lbu1','art/07.jpg',1.2,[x1-.02,1.85,cz-.6],-Math.PI/2);
  lbDropWall(cx-2.75,LBZ0);
  lbTicker(cx,LBZ0);
  printCrate('pblb',[cx-2.75,0,LBZ0+.4],0,true);
  lbPoster('lbu3','art/09.jpg',1.5,[x0+.02,1.85,cz-1.8],Math.PI/2);
  lbPoster('lbu2','art/08.jpg',1.5,[x0+.02,1.85,cz+1.6],Math.PI/2);
  lbPoster('lbu4','art/10.jpg',1.5,[x1-.02,1.85,cz+1.2],-Math.PI/2);
  // mailboxes
  const mc=cnv(512,360),mx=mc.getContext('2d');mx.fillStyle='#6b5a33';mx.fillRect(0,0,512,360);
  for(let i=0;i<6;i++)for(let j=0;j<4;j++){const bx=12+i*83,by=12+j*86;mx.fillStyle='#a08a52';mx.fillRect(bx,by,75,78);mx.strokeStyle='#3d3320';mx.lineWidth=3;mx.strokeRect(bx,by,75,78);mx.fillStyle='#2a2418';mx.fillRect(bx+10,by+10,55,8);mx.beginPath();mx.arc(bx+60,by+50,5,0,7);mx.fill();
    mx.font='14px "IBM Plex Mono",monospace';mx.fillText(`${j+2}${'ABCDEF'[i]}`,bx+10,by+40);}
    const mb=new THREE.Mesh(new THREE.PlaneGeometry(1.5,1.05),std({map:tex(mc),metalness:.35,roughness:.5}));mb.position.set(x1-.03,1.35,cz-2.6);mb.rotation.y=-Math.PI/2;scene.add(mb);
  // radiator + a flyer
  box(1.1,.7,.16,std({color:'#9a948a',metalness:.4,roughness:.6}),[x0+.1,.4,cz-4.0]);
  const fc=cnv(300,400),fx=fc.getContext('2d');fx.fillStyle='#f2eedf';fx.fillRect(0,0,300,400);fx.fillStyle='#151311';fx.font='bold 34px Inter,sans-serif';fx.textAlign='center';fx.fillText('NOTICE',150,60);fx.font='20px Inter,sans-serif';
  ['Floor 5 is open.','Remarkable Nobody.','Clothing + 1 of 1s.','','— Management'].forEach((s,i)=>fx.fillText(s,150,120+i*34));
  const fm=new THREE.Mesh(new THREE.PlaneGeometry(.42,.56),std({map:tex(fc),roughness:1}));fm.position.set(x0+.03,1.5,cz-4.0);fm.rotation.y=Math.PI/2;fm.rotation.z=-.04;scene.add(fm);
  // the lobby itself as a view
  const lg=new THREE.Group();lg.position.set(cx,1.6,LBZ0);scene.add(lg);
  addItem('lobby',lg,{kind:'lobby',title:'955 Evergreen',meta:'Lobby. The elevator goes everywhere.',pose:LBPOSE});
}
/* ---------------------------------------------------- art drops: the map on the lobby wall, and the LED ticker */
// Live data comes from drops_public() (same as jonswaii.com/drops). Each item may carry kind:'poster' later;
// boards and posters share the map, posters draw as squares.
const LBD={items:null,ctx:null,tex:null,glow:null,tk:null,tkCtx:null,tkX:0,tkT:0,tkMsg:'',
  RVA:[37.5407,-77.4360],
  sample(){const d=n=>new Date(Date.now()-n*864e5).toISOString(),T=(a,b,c,n)=>({at:d(n),city:c,lat:a,lon:b});
    const RIC=[37.5,-77.4,'Richmond'],P={dc:[38.9,-77,'Washington'],bk:[40.7,-73.9,'Brooklyn'],pe:[37.2,-77.4,'Petersburg'],cv:[38,-78.5,'Charlottesville'],nf:[36.9,-76.3,'Norfolk'],du:[36,-78.9,'Durham']};
    const tr=(...ks)=>ks.map((k,i)=>{const q=k==='r'?RIC:P[k];return T(q[0],q[1],q[2],20-i*4);});
    return [{id:'001',taps:tr('r','dc','bk'),owners:[{n:1,ig:'dre.paints'},{n:2},{n:3,ig:'mvrcus_'}]},{id:'002',taps:tr('r','pe'),owners:[{n:1}]},
      {id:'003',taps:tr('r','cv','nf'),owners:[{n:1},{n:2,ig:'sam_draws'}]},{id:'004',taps:tr('r','du'),owners:[{n:1,ig:'toni.wav'}]},{id:'005',taps:[],owners:[],hunt:{hint:'Look low.'}},{id:'006',kind:'poster',taps:[],owners:[],hunt:{hint:'Six feet tall.'}}];},
  async load(){if(window.DROP_DEMO){this.items=this.sample();return this.paint();}
    for(let i=0;i<24&&!NET.ready;i++)await new Promise(r=>setTimeout(r,500));
    let v=[];if(NET.ready){try{const r=await NET.sb.rpc('drops_public');if(!r.error&&Array.isArray(r.data))v=r.data;}catch(e){}}
    this.items=v;this.paint();},
  miles(a,b){const R=3958.8,t=Math.PI/180,dl=(b[0]-a[0])*t,dn=(b[1]-a[1])*t;const h=Math.sin(dl/2)**2+Math.cos(a[0]*t)*Math.cos(b[0]*t)*Math.sin(dn/2)**2;return 2*R*Math.asin(Math.sqrt(h));},
  bear(a,b){const t=Math.PI/180,y=Math.sin((b[1]-a[1])*t)*Math.cos(b[0]*t),x=Math.cos(a[0]*t)*Math.sin(b[0]*t)-Math.sin(a[0]*t)*Math.cos(b[0]*t)*Math.cos((b[1]-a[1])*t);return Math.atan2(y,x);},
  stats(){const it=this.items||[],boards=it.filter(b=>b.kind!=='poster'),posters=it.filter(b=>b.kind==='poster');
    const found=it.filter(b=>(b.owners||[]).length).length,owners=it.reduce((a,b)=>a+(b.owners||[]).length,0);
    const far=it.flatMap(b=>b.taps||[]).filter(t=>t.lat!=null).reduce((m,t)=>Math.max(m,this.miles(this.RVA,[t.lat,t.lon])),0);
    return {boards:boards.length,posters:posters.length,found,owners,hidden:it.filter(b=>b.hunt).length,far:Math.round(far)};},
  paint(){const x=this.ctx;if(!x)return;const W=1400,H=980,r=mulberry(77);
    // charred plywood
    x.fillStyle='#16100b';x.fillRect(0,0,W,H);
    for(let i=0;i<260;i++){const y=r()*H;x.strokeStyle=`rgba(${70+r()*40|0},${42+r()*20|0},22,${.08+r()*.18})`;x.lineWidth=1+r()*3;x.beginPath();x.moveTo(0,y);for(let X=0;X<=W;X+=40)x.lineTo(X,y+Math.sin(X*.004+i)*6*r());x.stroke();}
    for(let i=0;i<40;i++){const g=x.createRadialGradient(r()*W,r()*H,0,r()*W,r()*H,40+r()*160);g.addColorStop(0,'rgba(0,0,0,.35)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,W,H);}
    const vg=x.createRadialGradient(W/2,H/2,H*.35,W/2,H/2,W*.75);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.85)');x.fillStyle=vg;x.fillRect(0,0,W,H);
    const st=this.stats(),A='#ece6da',E='#ff5a1f';
    // left column
    x.textAlign='left';x.textBaseline='alphabetic';x.fillStyle=A;x.font='96px "Archivo Black",Inter,sans-serif';x.fillText('ART',64,150);x.fillText('DROPS',64,246);
    x.fillStyle='#ff9a6a';x.font='64px "Reenie Beanie",cursive';x.fillText('where the boards went',66,318);
    const row=(n,l,y)=>{x.fillStyle=E;x.shadowColor=E;x.shadowBlur=24;x.font='104px "Archivo Black",Inter,sans-serif';x.fillText(String(n),64,y);x.shadowBlur=0;x.fillStyle=A;x.font='28px "IBM Plex Mono",monospace';x.fillText(l,70,y+40);};
    row(st.boards,st.posters?`boards out · ${st.posters} posters up`:'boards out',476);row(st.found,st.hidden?`found · ${st.hidden} still hidden`:'found',636);row(st.far+' mi','farthest one got',796);
    x.fillStyle=A;x.font='26px "IBM Plex Mono",monospace';x.fillText('FIND ONE. IT’S YOURS.',66,904);x.fillStyle='#b9b2a4';x.fillText('TAP FOR THE FULL MAP →',66,940);
    // ring map
    const C=[1000,500],R0=420,MAX=600,rad=d=>R0*Math.log1p(d)/Math.log1p(MAX);
    const xy=(la,lo)=>{const p=[la,lo],d=Math.min(this.miles(this.RVA,p),MAX),b=this.bear(this.RVA,p),q=rad(d);return [C[0]+q*Math.sin(b),C[1]-q*Math.cos(b)];};
    x.strokeStyle='rgba(236,230,218,.16)';x.lineWidth=2;x.fillStyle='rgba(236,230,218,.45)';x.font='20px "IBM Plex Mono",monospace';
    [1,5,25,100,500].forEach(m=>{x.beginPath();x.arc(C[0],C[1],rad(m),0,7);x.stroke();x.fillText(m+' mi',C[0]+6,C[1]-rad(m)-8);});
    x.textAlign='center';x.fillText('N',C[0],C[1]-R0-28);x.textAlign='left';
    x.fillStyle=A;x.beginPath();x.arc(C[0],C[1],6,0,7);x.fill();x.font='22px "IBM Plex Mono",monospace';x.fillText('RVA',C[0]+12,C[1]+28);
    const cities=new Map();
    (this.items||[]).forEach(b=>{const pts=(b.taps||[]).filter(t=>t.lat!=null&&t.lon!=null).map(t=>({t,p:xy(t.lat,t.lon)}));if(!pts.length)return;
      x.strokeStyle=E;x.lineWidth=5;x.shadowColor=E;x.shadowBlur=22;x.beginPath();x.moveTo(...pts[0].p);
      for(let i=1;i<pts.length;i++){const [x0,y0]=pts[i-1].p,[x1,y1]=pts[i].p;x.quadraticCurveTo((x0+x1)/2-(y1-y0)*.18,(y0+y1)/2+(x1-x0)*.18,x1,y1);}x.stroke();
      pts.forEach((q,i)=>{const last=i===pts.length-1,sz=last?11:7;x.fillStyle=i===0?A:E;x.beginPath();if(b.kind==='poster')x.rect(q.p[0]-sz,q.p[1]-sz,sz*2,sz*2);else x.arc(q.p[0],q.p[1],sz,0,7);x.fill();
        if(q.t.city&&this.miles(this.RVA,[q.t.lat,q.t.lon])>8&&!cities.has(q.t.city))cities.set(q.t.city,q.p);});
      x.shadowBlur=0;const L=pts[pts.length-1].p;x.fillStyle=A;x.font='30px "Archivo Black",Inter,sans-serif';x.fillText(b.id,L[0]+16,L[1]-14);});
    x.shadowBlur=0;x.fillStyle='rgba(236,230,218,.6)';x.font='22px "IBM Plex Mono",monospace';cities.forEach((p,n)=>x.fillText(n,p[0]+16,p[1]+30));
    if(!(this.items||[]).length){x.textAlign='center';x.fillStyle='#ff9a6a';x.font='72px "Reenie Beanie",cursive';x.fillText(this.items?'first drop soon':'…',C[0],C[1]+R0*.6);x.textAlign='left';}
    if(this.tex)this.tex.needsUpdate=true;
    const n=st.boards;this.tkMsg=['ART DROPS ARE OUT',n?`${n} HIDDEN AROUND RICHMOND`:'FIRST ONE HITS RICHMOND SOON',st.found?`${st.found} FOUND`:'NOBODY HAS FOUND ONE YET',st.hidden?`${st.hidden} STILL HIDDEN · HINTS ON THE MAP`:'',st.far>8?`FARTHEST ONE MADE IT ${st.far} MILES`:'',
      ...((SITE.lobbyTicker&&SITE.lobbyTicker.length)?SITE.lobbyTicker:['B · COLD CASE · EVERY DROP GETS A FILE','FLOOR 2 · THE GALLERY','FLOOR 5 · REMARKABLE NOBODY IS OPEN','PH · AUCTION ROOM'])].filter(Boolean).join('   ·   ')+'   ·   ';
    this.panel();},
  panel(){const el=$('#lbdst');if(!el)return;if(!this.items){el.textContent='';return;}const s=this.stats();
    el.innerHTML='';[[s.boards,'out'],[s.found,'found'],[s.far+' mi','farthest']].forEach(([n,l])=>{const d=document.createElement('div');const b=document.createElement('b');b.textContent=n;const sp=document.createElement('span');sp.textContent=l;d.append(b,sp);el.appendChild(d);});
    const lb=$('#lbdropsgo');if(lb)lb.textContent=s.boards?`See where the ${s.boards} art drops went`:'See the art drop map';},
  tick(t){if(this.glow){const k=.85+.15*Math.sin(t*.0021)+(Math.random()<.04?-.25:0);this.glow.intensity=2.2*k;}
    if(this.tkCtx&&t-this.tkT>33){this.tkT=t;const x=this.tkCtx,W=1024,H=64;x.fillStyle='#0a0606';x.fillRect(0,0,W,H);
      x.font='bold 40px "IBM Plex Mono",monospace';x.textBaseline='middle';x.shadowColor='#ff3020';x.shadowBlur=14;x.fillStyle='#ff3a24';
      const w=x.measureText(this.tkMsg||' ').width||1;this.tkX=(this.tkX+3)%w;for(let X=-this.tkX;X<W;X+=w)x.fillText(this.tkMsg,X,34);x.shadowBlur=0;
      x.fillStyle='rgba(10,6,6,.55)';for(let X=0;X<W;X+=4)x.fillRect(X,0,1,H);for(let y=0;y<H;y+=4)x.fillRect(0,y,W,1);this.tk.needsUpdate=true;}}};
function lbDropWall(px,z0){const g=new THREE.Group();g.position.set(px,1.95,z0+.04);scene.add(g);
  const c=cnv(1400,980);LBD.ctx=c.getContext('2d');LBD.tex=tex(c);
  box(2.42,1.72,.06,std({color:'#24170e',roughness:.8}),[0,0,0],g);
  const m=new THREE.Mesh(new THREE.PlaneGeometry(2.3,1.61),std({map:LBD.tex,emissive:'#ffffff',emissiveMap:LBD.tex,emissiveIntensity:.55,roughness:.85}));m.position.z=.035;g.add(m);
  // little brass picture light so it reads as the lobby's main piece
  box(.9,.04,.08,std({color:'#8a6d3b',metalness:.7,roughness:.35}),[0,.92,.12],g);
  const L=new THREE.PointLight('#ff6a2a',2.2,3.2,1.8);L.position.set(0,.2,.6);g.add(L);LBD.glow=L;
  LBD.items=null;LBD.paint();
  (document.fonts&&document.fonts.load?Promise.all(['96px "Archivo Black"','64px "Reenie Beanie"','28px "IBM Plex Mono"'].map(f=>document.fonts.load(f))):Promise.resolve()).catch(()=>{}).then(()=>LBD.load());
  addItem('lbdrops',g,{kind:'lbdrops',w:2.42,h:1.72,title:'Art drops',meta:'Free art, hidden around Richmond.'});}
function lbTicker(cx,z0){const c=cnv(1024,64);LBD.tkCtx=c.getContext('2d');LBD.tk=tex(c);
  box(3.1,.24,.06,std({color:'#151515',metalness:.4,roughness:.5}),[cx,3.66,z0+.05]);
  const m=new THREE.Mesh(new THREE.PlaneGeometry(3.0,.19),new THREE.MeshBasicMaterial({map:LBD.tk}));m.position.set(cx,3.66,z0+.085);scene.add(m);}
function lbTick(t){if(!INLB(cur))return;LBD.tick(t);lbFlick.forEach(f=>{if(!f.bad)return;if(t>f.t){f.t=t+(Math.random()<.2?60:400+Math.random()*2200);f.on=Math.random()<.18?0:1;}
  const k=f.on?1:.08;f.L.intensity=f.base*k;f.m.emissiveIntensity=1.4*k;});}

/* ---------------------------------------------------- B: COLD CASE, the detective's office for the art drop hunt */
// Every drop is a case. Open cases show the hint, the shrinking zone and the clues unlocked so far; claimed ones get stamped CLOSED.
const CF={x:0,z:90,w:8,d:7,h:3.4};const CFZ0=CF.z-CF.d/2,CFZ1=CF.z+CF.d/2,CFX0=CF.x-CF.w/2,CFX1=CF.x+CF.w/2;
const INCF=k=>k==='cases'||(typeof k==='string'&&k.startsWith('case_'));
const CFPOSE={pos:new THREE.Vector3(0,1.62,CFZ1-1.2),look:new THREE.Vector3(0,1.55,CFZ0)};
const CC={items:null,ctx:null,tex:null,cards:[],lamp:null,lampM:null,group:null,
  sample(){const d=n=>new Date(Date.now()-n*864e5).toISOString();
    return [{id:'001',title:'Grandma Taught Me (study)',kind:'board',dropped_at:d(21),owners:[{n:1,at:d(20),ig:'dre.paints'},{n:2,at:d(9)},{n:3,at:d(2),ig:'mvrcus_'}],hunt:null},
      {id:'002',title:'Small teeth',kind:'board',dropped_at:d(16),owners:[{n:1,at:d(15),hunted:false}],hunt:null},
      {id:'003',title:'The Whisper',kind:'board',dropped_at:d(12),owners:[{n:1,at:d(11),ig:'jaylen.rva'}],hunt:null},
      {id:'005',title:'Lightning tree',kind:'board',dropped_at:d(3),owners:[],hunt:{hint:'It leans on something that got hit by lightning and lived. Look low.',photo:null,
        zone:{lat:37.5381,lon:-77.4768,r:412,day:3,next_at:new Date(Date.now()+5*36e5).toISOString()},
        clues:[{day:0,type:'riddle',text:'Riddle goes here. Jon writes it in the drop log.'},{day:2,type:'audio',text:'Sound riddle goes here: a beat snippet with the clue in a bar.',audio:'https://www.instagram.com/jonswaii/'}],
        locked:[{day:4,type:'photo'},{day:6,type:'street'}],next_clue_at:new Date(Date.now()+29*36e5).toISOString()}},
      {id:'006',title:'Big face, little alley',kind:'poster',dropped_at:d(1),owners:[],hunt:{hint:'Six feet tall and staring at a dumpster. Bring a friend for the photo.',photo:null,
        zone:{lat:37.5675,lon:-77.4797,r:644,day:1,next_at:new Date(Date.now()+9*36e5).toISOString()},clues:[{day:0,type:'riddle',text:'Riddle goes here. Jon writes it in the drop log.'}],locked:[{day:2,type:'photo'},{day:4,type:'audio'},{day:6,type:'street'}],next_clue_at:new Date(Date.now()+33*36e5).toISOString()}}];},
  async load(){if(window.DROP_DEMO){this.items=this.sample();return this.paint();}
    for(let i=0;i<24&&!NET.ready;i++)await new Promise(r=>setTimeout(r,500));
    let v=[];if(NET.ready){try{const r=await NET.sb.rpc('drops_public');if(!r.error&&Array.isArray(r.data))v=r.data;}catch(e){}}
    this.items=v;this.paint();},
  open(){return (this.items||[]).filter(b=>!(b.owners||[]).length);},
  closed(){return (this.items||[]).filter(b=>(b.owners||[]).length);},
  // board canvas: cork, the map in the middle, case cards down both sides, red string from each card to its spot
  W:2400,H:1150,
  xy(lat,lon){const k=.1,c=[37.546,-77.455];return [1200+(lon-c[1])*111320*Math.cos(c[0]*Math.PI/180)*k,575-(lat-c[0])*111320*k];},
  paint(){const x=this.ctx;if(!x)return;const W=this.W,H=this.H,r=mulberry(31);
    x.fillStyle='#a77a4a';x.fillRect(0,0,W,H);
    for(let i=0;i<26000;i++){const v=r();x.fillStyle=v<.5?`rgba(70,40,15,${.12+r()*.2})`:`rgba(230,190,140,${.08+r()*.14})`;x.fillRect(r()*W,r()*H,1+r()*3,1+r()*3);}
    x.strokeStyle='#5a3a20';x.lineWidth=26;x.strokeRect(13,13,W-26,H-26);
    // the map, pinned paper
    const M=[700,110,1700,1040];x.save();x.translate(1200,575);x.rotate(-.012);x.translate(-1200,-575);
    x.shadowColor='rgba(0,0,0,.45)';x.shadowBlur=18;x.shadowOffsetY=6;x.fillStyle='#e9e1cc';x.fillRect(M[0],M[1],M[2]-M[0],M[3]-M[1]);x.shadowBlur=0;x.shadowOffsetY=0;
    x.save();x.beginPath();x.rect(M[0],M[1],M[2]-M[0],M[3]-M[1]);x.clip();
    x.strokeStyle='rgba(60,50,40,.12)';x.lineWidth=1.5;for(let X=M[0];X<M[2];X+=40){x.beginPath();x.moveTo(X,M[1]);x.lineTo(X,M[3]);x.stroke();}for(let Y=M[1];Y<M[3];Y+=40){x.beginPath();x.moveTo(M[0],Y);x.lineTo(M[2],Y);x.stroke();}
    // the James River, roughly
    const riv=[[37.565,-77.60],[37.556,-77.56],[37.545,-77.52],[37.536,-77.49],[37.530,-77.465],[37.527,-77.447],[37.525,-77.432],[37.516,-77.421],[37.502,-77.412],[37.47,-77.40]].map(p=>this.xy(...p));
    x.strokeStyle='#7a99a8';x.lineWidth=26;x.lineCap='round';x.lineJoin='round';x.beginPath();riv.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.stroke();
    x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=3;x.stroke();
    // a few streets people know
    const st=[[[37.585,-77.50],[37.5495,-77.430]],[[37.555,-77.50],[37.5445,-77.433]],[[37.585,-77.465],[37.535,-77.465]],[[37.60,-77.433],[37.50,-77.433]]];
    x.strokeStyle='rgba(60,50,40,.5)';x.lineWidth=6;st.forEach(s=>{x.beginPath();x.moveTo(...this.xy(...s[0]));x.lineTo(...this.xy(...s[1]));x.stroke();});
    x.fillStyle='#3a2e24';x.font='italic 26px Georgia,serif';x.textAlign='center';
    [['The Fan',37.553,-77.468],['Carytown',37.556,-77.489],['Scott’s Addition',37.567,-77.474],['Downtown',37.540,-77.436],['Church Hill',37.531,-77.414],['Manchester',37.519,-77.440],['Byrd Park',37.539,-77.478],['Jackson Ward',37.549,-77.437],['Northside',37.583,-77.445],['Museum District',37.561,-77.483]]
      .forEach(([n,la,lo])=>{const p=this.xy(la,lo);x.fillText(n,p[0],p[1]);});
    x.font='italic 22px Georgia,serif';x.fillText('James River',...this.xy(37.523,-77.47));
    const pins=new Map();
    this.open().forEach(b=>{const z=b.hunt&&b.hunt.zone;if(!z)return;const p=this.xy(z.lat,z.lon),rr=z.r*.1;
      x.fillStyle='rgba(196,30,20,.16)';x.strokeStyle='#b5150c';x.lineWidth=5;x.setLineDash([16,10]);x.beginPath();x.arc(p[0],p[1],rr,0,7);x.fill();x.stroke();x.setLineDash([]);
      x.fillStyle='#b5150c';x.font='bold 30px "IBM Plex Mono",monospace';x.fillText(b.id,p[0],p[1]-rr-12);pins.set(b.id,p);});
    x.restore();
    x.fillStyle='#2a221b';x.font='34px "Permanent Marker",cursive';x.textAlign='left';x.fillText('RICHMOND',M[0]+28,M[1]+54);x.font='20px "IBM Plex Mono",monospace';x.fillText('red circle = search zone. it shrinks every day.',M[0]+30,M[3]-26);
    x.restore();
    // case cards
    const all=[...this.open(),...this.closed()].slice(0,8),cw=520,ch=232;this.cards=[];
    all.forEach((b,i)=>{const left=i%2===0,row=Math.floor(i/2),cx=left?70:W-70-cw,cy=80+row*262,rot=(r()-.5)*.06;this.cards.push({id:b.id,x:cx,y:cy,w:cw,h:ch});
      const closed=(b.owners||[]).length>0,h=b.hunt||{};
      x.save();x.translate(cx+cw/2,cy+ch/2);x.rotate(rot);x.translate(-cw/2,-ch/2);
      x.shadowColor='rgba(0,0,0,.4)';x.shadowBlur=12;x.shadowOffsetY=5;x.fillStyle=closed?'#ddd5c2':'#f3eedf';x.fillRect(0,0,cw,ch);x.shadowBlur=0;x.shadowOffsetY=0;
      x.strokeStyle='rgba(200,60,60,.5)';x.lineWidth=2;x.beginPath();x.moveTo(0,52);x.lineTo(cw,52);x.stroke();x.strokeStyle='rgba(80,110,170,.28)';for(let y=88;y<ch;y+=34){x.beginPath();x.moveTo(0,y);x.lineTo(cw,y);x.stroke();}
      x.fillStyle='#1d1a17';x.font='bold 28px "IBM Plex Mono",monospace';x.textAlign='left';x.fillText('CASE No. '+b.id,22,38);
      x.font='20px "IBM Plex Mono",monospace';x.textAlign='right';x.fillText((b.kind==='poster'?'POSTER':'BOARD'),cw-22,38);x.textAlign='left';
      x.fillStyle='#1d2a6b';x.font='30px "Permanent Marker",cursive';
      const lines=[];const txt=closed?(b.title||'Untitled'):(h.hint||b.title||'No leads yet.');let ln='';txt.split(' ').forEach(w=>{const t=ln?ln+' '+w:w;if(x.measureText(t).width>cw-44&&ln){lines.push(ln);ln=w;}else ln=t;});if(ln)lines.push(ln);
      lines.slice(0,4).forEach((l,k)=>x.fillText(k===3&&lines.length>4?l+'…':l,22,82+k*34));
      if(!closed&&h.zone){x.fillStyle='#b5150c';x.font='18px "IBM Plex Mono",monospace';x.fillText(('OPEN · DAY '+h.zone.day+' · ZONE '+zoneTxt(h.zone.r)).toUpperCase(),22,ch-14);}
      else if(!closed){x.fillStyle='#b5150c';x.font='18px "IBM Plex Mono",monospace';x.fillText('OPEN',22,ch-14);}
      if(closed){const o=b.owners[0];x.save();x.translate(cw*.62,ch*.55);x.rotate(-.22);x.strokeStyle='rgba(190,20,15,.85)';x.lineWidth=7;x.strokeRect(-150,-52,300,104);
        x.fillStyle='rgba(190,20,15,.85)';x.font='900 66px "Archivo Black",Inter,sans-serif';x.textAlign='center';x.fillText('CLOSED',0,22);x.restore();
        x.fillStyle='#1d1a17';x.font='18px "IBM Plex Mono",monospace';x.fillText((o.hunted===false?'FOUND BY A STRANGER':'FOUND BY '+(o.ig?'@'+o.ig:'SOMEBODY QUIET')).toUpperCase(),22,ch-14);}
      x.restore();
      // push pin
      x.fillStyle='#c4231a';x.beginPath();x.arc(cx+cw/2,cy+12,11,0,7);x.fill();x.fillStyle='rgba(255,255,255,.5)';x.beginPath();x.arc(cx+cw/2-3,cy+9,3,0,7);x.fill();
      // red string to its zone, or to downtown for the closed ones
      const to=pins.get(b.id)||this.xy(37.540,-77.436),from=[left?cx+cw:cx,cy+ch/2];
      x.strokeStyle=closed?'rgba(150,20,15,.45)':'#c4231a';x.lineWidth=4;x.beginPath();x.moveTo(...from);x.quadraticCurveTo((from[0]+to[0])/2,Math.max(from[1],to[1])+60,...to);x.stroke();
      x.fillStyle='#c4231a';x.beginPath();x.arc(...to,7,0,7);x.fill();});
    if(!all.length){x.fillStyle='#f3eedf';x.save();x.translate(250,420);x.rotate(-.05);x.fillRect(0,0,420,220);x.fillStyle='#1d2a6b';x.font='40px "Permanent Marker",cursive';x.fillText('No open cases.',30,90);x.fillText('Yet.',30,150);x.restore();}
    if(this.tex)this.tex.needsUpdate=true;this.placeCards();this.panel();},
  placeCards(){if(!this.group)return;(this.hits||[]).forEach(m=>{this.group.remove(m);const i=pickables.indexOf(m);if(i>=0)pickables.splice(i,1);});this.hits=[];
    const bw=4.6,bh=2.2;this.cards.forEach(c=>{const u=(c.x+c.w/2)/this.W,v=(c.y+c.h/2)/this.H,lx=(u-.5)*bw,ly=(.5-v)*bh;
      const m=new THREE.Mesh(new THREE.PlaneGeometry(c.w/this.W*bw,c.h/this.H*bh),new THREE.MeshBasicMaterial({visible:false}));m.position.set(lx,ly,.03);this.group.add(m);this.hits.push(m);
      const wp=this.group.localToWorld(new THREE.Vector3(lx,ly,0));
      addItem('case_'+c.id,m,{kind:'case',caseId:c.id,title:'Case '+c.id,meta:'',pose:{pos:new THREE.Vector3(wp.x*.55,1.55,wp.z+2.1),look:new THREE.Vector3(wp.x*.8,wp.y,wp.z)}});});},
  find(id){return (this.items||[]).find(b=>b.id===id);},
  panel(){const el=$('#cclist');if(!el)return;el.innerHTML='';
    const row=(b)=>{const closed=(b.owners||[]).length>0,bt=document.createElement('button');bt.type='button';bt.className='ccrow'+(closed?' shut':'');
      const n=document.createElement('b');n.textContent=b.id;const t=document.createElement('span');t.textContent=closed?`${b.kind==='poster'?'Poster':'Board'} · closed`:`${b.kind==='poster'?'Poster':'Board'} · open${b.hunt&&b.hunt.zone?' · day '+b.hunt.zone.day:''}`;
      bt.append(n,t);bt.onclick=()=>show('case_'+b.id);el.appendChild(bt);};
    if(!this.items){el.textContent='Pulling the files…';return;}
    if(!this.items.length){const p=document.createElement('p');p.className='story';p.textContent='No open cases yet. The first drop is coming. Follow @jonswaii for the tip-off.';el.appendChild(p);return;}
    [...this.open(),...this.closed()].forEach(row);},
  file(id){const el=$('#ccbody');if(!el)return;const b=this.find(id);el.innerHTML='';if(!b){el.textContent='That file is gone.';return;}
    const add=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;el.appendChild(e);return e;};
    const closed=(b.owners||[]).length>0,h=b.hunt||{};
    $('#pt').textContent='Case '+b.id;$('#pm').textContent=(b.kind==='poster'?'Poster':'Board')+(b.title?' · '+b.title:'')+(closed?' · CLOSED':' · OPEN');
    if(closed){const o=b.owners[0];add('p','ccstamp','CLOSED');add('p','story',`Found ${new Date(o.at).toLocaleDateString('en-US',{month:'short',day:'numeric'})} by ${o.hunted===false?'a stranger who wasn’t even looking'+(o.ig?', @'+o.ig:''):o.ig?'@'+o.ig:'somebody who kept it quiet'}.${b.owners.length>1?' It’s had '+b.owners.length+' owners since.':''}`);}
    else{if(h.hint)add('p','cchint','“'+h.hint+'”');
      if(h.photo&&/^data:image\/(jpeg|png|webp);base64,/.test(h.photo)){const im=add('img','ccphoto');im.alt='Hint photo';im.src=h.photo;}
      const cl=h.clues||[],lk=Array.isArray(h.locked)?h.locked:[],TY={riddle:'Riddle',photo:'Photo',audio:'Sound riddle',street:'Cross street'};
      if(cl.length||lk.length){add('p','eyebrow','The clue ladder');const ol=add('ol','ccclues');
        cl.forEach(c=>{const li=document.createElement('li');const d=document.createElement('b');d.textContent='Day '+c.day+' · '+(TY[c.type]||'Clue')+' ';li.appendChild(d);li.appendChild(document.createTextNode(c.text||''));
          if(c.photo&&/^data:image\/(jpeg|png|webp);base64,/.test(c.photo)){const im=document.createElement('img');im.alt='Photo clue';im.src=c.photo;li.appendChild(im);}
          if(c.audio&&/^https:\/\//.test(c.audio)){if(/\.(mp3|m4a|wav|ogg)(\?|$)/i.test(c.audio)){const au_=document.createElement('audio');au_.controls=true;au_.preload='none';au_.src=c.audio;li.appendChild(au_);}
            else{const l=document.createElement('a');l.href=c.audio;l.target='_blank';l.rel='noopener';l.className='pbtn wide';l.textContent='Hear the riddle →';li.appendChild(l);}}ol.appendChild(li);});
        lk.forEach((c,i)=>{const li=document.createElement('li');li.className='lock';const d=document.createElement('b');d.textContent='Day '+c.day+' · '+(TY[c.type]||'Clue')+' ';li.appendChild(d);
          const at=new Date(new Date(b.dropped_at).getTime()+c.day*864e5);li.appendChild(document.createTextNode('Locked. Opens '+at.toLocaleDateString('en-US',{weekday:'long',month:'short',day:'numeric'})+'.'));ol.appendChild(li);});}
      if(h.zone){add('p','aumeta',`Search zone: ${zoneTxt(h.zone.r)} across. ${h.zone.next_at?'Shrinks again '+new Date(h.zone.next_at).toLocaleDateString('en-US',{weekday:'long'})+'.':'As small as it gets.'}`);
        const a=add('a','pbtn wide tagit','Open the zone in Maps');a.href='https://www.google.com/maps/search/?api=1&query='+h.zone.lat+','+h.zone.lon;a.target='_blank';a.rel='noopener';}
      else add('p','aumeta','Somewhere in Richmond. The zone shows up soon.');
      add('p','tip','Find it, tap the tag, and this case closes with your name on it.');}
    const m=add('a','pbtn wide','See every case on the live map');m.href=window.DROP_DEMO?'drops/index.html?demo':'drops/';},
  tick(t){if(this.lamp){const k=.94+.06*Math.sin(t*.003)+(Math.random()<.01?-.3:0);this.lamp.intensity=6*k;}}};
function zoneTxt(m){const d=m*2/1609.34;return d>=.2?(d<1?d.toFixed(1).replace(/^0/,''):d.toFixed(1).replace(/\.0$/,''))+' mi':Math.round(m*2*3.281/10)*10+' ft';}
function ccWall(wM,hM,seed){const k=Math.min(200,2048/wM),w=Math.round(wM*k),h=Math.round(hM*k),c=cnv(w,h),x=c.getContext('2d');const r=mulberry(seed);
  // dark wallpaper over walnut wainscot
  x.fillStyle='#2c3328';x.fillRect(0,0,w,h);for(let X=0;X<w;X+=k*.18){x.fillStyle='rgba(0,0,0,.18)';x.fillRect(X,0,k*.05,h);}
  for(let i=0;i<300;i++){x.fillStyle=`rgba(0,0,0,${r()*.05})`;x.fillRect(r()*w,r()*h,4+r()*40,4+r()*40);}
  const band=h*(1-1.0/hM);x.fillStyle='#3b2516';x.fillRect(0,band,w,h-band);
  for(let X=k*.1;X+k*.7<w;X+=k*.8){x.strokeStyle='rgba(0,0,0,.35)';x.lineWidth=3;x.strokeRect(X,band+k*.12,k*.7,(h-band)*.62);x.strokeStyle='rgba(255,220,170,.08)';x.strokeRect(X+3,band+k*.12+3,k*.7,(h-band)*.62);}
  x.fillStyle='#24160d';x.fillRect(0,band-k*.04,w,k*.05);x.fillStyle='#120b06';x.fillRect(0,h-k*.12,w,k*.12);
  return tex(c);}
function ccFloor(){const s=1024,c=cnv(s,s),x=c.getContext('2d');const r=mulberry(9);x.fillStyle='#3a2414';x.fillRect(0,0,s,s);
  // herringbone, old and waxed
  for(let i=-8;i<16;i++)for(let j=0;j<16;j++){const v=r();x.save();x.translate(i*64+(j%2)*32,j*64);x.rotate(j%2?Math.PI/4:-Math.PI/4);x.fillStyle=`rgb(${78+v*30|0},${48+v*18|0},${26+v*10|0})`;x.fillRect(0,0,90,28);x.strokeStyle='rgba(0,0,0,.4)';x.strokeRect(0,0,90,28);x.restore();}
  const t=tex(c,{rep:true});t.repeat.set(3,2.6);return t;}
function caseRoom(){const {x:cx,z:cz,w,d,h}=CF;
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(w,d),std({map:ccFloor(),roughness:.5}));fl.rotation.x=-Math.PI/2;fl.position.set(cx,0,cz);fl.receiveShadow=true;scene.add(fl);
  const ceil=new THREE.Mesh(new THREE.PlaneGeometry(w,d),std({color:'#1a1714',roughness:1}));ceil.rotation.x=Math.PI/2;ceil.position.set(cx,h,cz);scene.add(ceil);
  const wall=(ww,pos,ry,seed)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(ww,h),std({map:ccWall(ww,h,seed),roughness:.95}));m.position.set(...pos);m.rotation.y=ry;scene.add(m);return m;};
  wall(w,[cx,h/2,CFZ0],0,1);wall(d,[CFX0,h/2,cz],Math.PI/2,2);wall(d,[CFX1,h/2,cz],-Math.PI/2,3);wall(w,[cx,h/2,CFZ1],Math.PI,4);
  // the cork wall
  const g=new THREE.Group();g.position.set(cx,1.85,CFZ0+.05);scene.add(g);CC.group=g;
  const c=cnv(CC.W,CC.H);CC.ctx=c.getContext('2d');CC.tex=tex(c);
  box(4.8,2.4,.06,std({color:'#24160d',roughness:.7}),[0,0,-.01],g);
  const bm=new THREE.Mesh(new THREE.PlaneGeometry(4.6,2.2),std({map:CC.tex,roughness:.95,emissive:'#ffffff',emissiveMap:CC.tex,emissiveIntensity:.18}));bm.position.z=.025;g.add(bm);
  const lt=new THREE.SpotLight('#ffe2b0',14,7,.62,.7,1.3);lt.position.set(cx,h-.1,CFZ0+2.2);lt.target.position.set(cx,1.7,CFZ0);scene.add(lt,lt.target);
  // name on the glass of the door, left wall
  const dc=cnv(700,1100),dx=dc.getContext('2d');dx.fillStyle='#d9d4c3';dx.fillRect(0,0,700,1100);dx.fillStyle='rgba(255,255,255,.35)';dx.fillRect(40,40,620,560);
  dx.fillStyle='#14110e';dx.textAlign='center';dx.font='900 92px "Archivo Black",Inter,sans-serif';dx.fillText('COLD',350,250);dx.fillText('CASE',350,350);
  dx.font='30px "IBM Plex Mono",monospace';dx.fillText('J. SWAII · INVESTIGATIONS',350,440);dx.font='24px "IBM Plex Mono",monospace';dx.fillText('FLOOR B · KNOCK FIRST',350,500);
  dx.fillStyle='#3b2516';dx.fillRect(0,640,700,460);dx.fillStyle='#b8955a';dx.beginPath();dx.arc(600,820,24,0,7);dx.fill();
  const dm=new THREE.Mesh(new THREE.PlaneGeometry(1.0,2.2),std({map:tex(dc),roughness:.5}));dm.position.set(CFX0+.02,1.1,cz+1.6);dm.rotation.y=Math.PI/2;scene.add(dm);
  // window with blinds, right wall, a streetlight outside
  const wc=cnv(600,700),wx=wc.getContext('2d');const sky=wx.createLinearGradient(0,0,0,700);sky.addColorStop(0,'#0a0e22');sky.addColorStop(1,'#2a1d2e');wx.fillStyle=sky;wx.fillRect(0,0,600,700);
  const sl=wx.createRadialGradient(420,200,5,420,200,220);sl.addColorStop(0,'rgba(255,200,110,.95)');sl.addColorStop(1,'rgba(255,200,110,0)');wx.fillStyle=sl;wx.fillRect(0,0,600,700);
  for(let y=0;y<700;y+=34){wx.fillStyle='#c9bfa8';wx.fillRect(0,y,600,22);wx.fillStyle='rgba(0,0,0,.25)';wx.fillRect(0,y+19,600,3);}
  const wm=new THREE.Mesh(new THREE.PlaneGeometry(1.3,1.5),new THREE.MeshBasicMaterial({map:tex(wc)}));wm.position.set(CFX1-.02,1.75,cz-.2);wm.rotation.y=-Math.PI/2;scene.add(wm);
  box(.06,1.62,1.42,std({color:'#24160d'}),[CFX1-.01,1.75,cz-.2]);
  const sL=new THREE.PointLight('#ffc27a',2.4,6,1.6);sL.position.set(CFX1-.6,2.0,cz-.2);scene.add(sL);
  // the desk: banker's lamp, case folders, a tape player for the riddles
  const dg=new THREE.Group();dg.position.set(cx,0,cz+.2);scene.add(dg);const wd=std({map:wood(),roughness:.45,color:'#a07850'});
  box(2.0,.06,.95,wd,[0,.76,0],dg);box(1.96,.7,.06,std({color:'#2a1a10',roughness:.6}),[0,.4,-.42],dg);[[-.95,-.42],[.95,-.42],[-.95,.42],[.95,.42]].forEach(([a,b])=>box(.07,.73,.07,std({color:'#24160d'}),[a,.365,b],dg));
  const brass=std({color:'#b8955a',metalness:.9,roughness:.3});cyl(.08,.1,.02,brass,[-.65,.8,-.15],dg,20);cyl(.012,.012,.32,brass,[-.65,.95,-.15],dg,8);
  const shade=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,.42,20,1,false,0,Math.PI),std({color:'#1f5a3a',roughness:.3,metalness:.2,side:THREE.DoubleSide,emissive:'#0d3a20',emissiveIntensity:.4}));shade.rotation.z=Math.PI/2;shade.rotation.x=Math.PI*.15;shade.position.set(-.65,1.12,-.12);dg.add(shade);
  CC.lamp=new THREE.PointLight('#ffd590',6,4,1.6);CC.lamp.position.set(-.65,1.05,0);dg.add(CC.lamp);
  ['#c9a46a','#b8935e','#d2b07a'].forEach((col,i)=>{const f=box(.42,.02,.3,std({color:col,roughness:.9}),[.25+i*.03,.8+i*.022,.05-i*.02],dg);f.rotation.y=.15-i*.12;});
  const lc=cnv(256,128),lx=lc.getContext('2d');lx.fillStyle='#d2b07a';lx.fillRect(0,0,256,128);lx.fillStyle='#b5150c';lx.font='bold 34px "IBM Plex Mono",monospace';lx.fillText('CONFIDENTIAL',10,74);
  const lab=new THREE.Mesh(new THREE.PlaneGeometry(.3,.15),std({map:tex(lc),roughness:.9}));lab.rotation.x=-Math.PI/2;lab.rotation.z=-(.15-2*.12);lab.position.set(.31,.867,.01);dg.add(lab);
  const tp=new THREE.Group();tp.position.set(.72,.79,-.2);tp.rotation.y=-.4;dg.add(tp);box(.32,.09,.2,std({color:'#1c1c1e',roughness:.4}),[0,.045,0],tp);
  [-.07,.07].forEach(px=>{const rl=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,.015,20),std({color:'#7a5a3a'}));rl.position.set(px,.098,-.02);tp.add(rl);});
  addItem('cases',dg,{kind:'cases',title:'Cold Case',meta:'Floor B. Every drop gets a file.',pose:CFPOSE});
  g.traverse(o=>{if(o.isMesh)o.userData.key='cases';});pickables.push(g);
  const amb=new THREE.HemisphereLight('#5a5040','#120c08',0);amb.userData.zone='cf';scene.add(amb);CC.amb=amb;
  CC.items=null;CC.paint();
  (document.fonts&&document.fonts.load?Promise.all(['30px "Permanent Marker"','28px "IBM Plex Mono"','66px "Archivo Black"'].map(f=>document.fonts.load(f))):Promise.resolve()).catch(()=>{}).then(()=>CC.load());
}
function cfTick(t){if(!BUILT.cf)return;if(!INCF(cur)){if(CC.amb)CC.amb.intensity=0;return;}if(CC.amb)CC.amb.intensity=.35;CC.tick(t);}

/* ---------------------------------------------------- FLOOR 5: REMARKABLE NOBODY, a store you walk around */
const RN={x:0,z:-90,w:12.5,d:14,h:4.0};const RNZ0=RN.z-RN.d/2,RNZ1=RN.z+RN.d/2,RNX0=RN.x-RN.w/2,RNX1=RN.x+RN.w/2;
const INRN=k=>k==='rn';
const V3=(x,y,z)=>new THREE.Vector3(x,y,z);
const RNSTN={
  door:{name:'Walk in',pos:V3(0,1.62,RNZ1-.9),look:V3(0,1.55,RNZ0)},
  hoodies:{name:'Hoodies',pos:V3(RNX0+3.3,1.6,RN.z-1.0),look:V3(RNX0,1.75,RN.z-1.0)},
  tees:{name:'Tees',pos:V3(RNX1-3.3,1.6,RN.z-1.0),look:V3(RNX1,1.75,RN.z-1.0)},
  prints:{name:'Prints',pos:V3(-2.55,1.6,RNZ0+3.3),look:V3(-2.95,1.85,RNZ0)},
  case:{name:'1 of 1',pos:V3(0,1.55,RNZ0+5.0),look:V3(0,1.6,RNZ0)},
  look:{name:'Lookbook',pos:V3(0,1.6,RNZ1-4.4),look:V3(0,1.9,RNZ1)},
  reg:{name:'Register',pos:V3(1.9,1.6,RNZ0+3.6),look:V3(3.2,1.5,RNZ0)}};
RNSTN.door.look.y=1.75;const RNPOSE={pos:RNSTN.door.pos.clone(),look:RNSTN.door.look.clone()};
const RNS={lights:[],wear:[],sign:null,signMat:null,t0:null,cones:[],racks:{},at:'door',rings:[]};
function rnFloor(){const c=cnv(1024,1024),x=c.getContext('2d');x.fillStyle='#2b2b2c';x.fillRect(0,0,1024,1024);
  for(let i=0;i<9000;i++){const v=30+Math.random()*40|0;x.fillStyle=`rgba(${v},${v},${v+2},${Math.random()*.25})`;x.fillRect(Math.random()*1024,Math.random()*1024,2+Math.random()*3,2+Math.random()*3);}
  x.strokeStyle='rgba(0,0,0,.45)';x.lineWidth=2;for(let i=0;i<=1024;i+=256){x.beginPath();x.moveTo(i,0);x.lineTo(i,1024);x.stroke();x.beginPath();x.moveTo(0,i);x.lineTo(1024,i);x.stroke();}
  const t=tex(c,{rep:true});t.repeat.set(3,3);return t;}
function rnWall(w,h){const c=cnv(1024,Math.round(1024*h/w)),x=c.getContext('2d');const g=x.createLinearGradient(0,0,0,c.height);g.addColorStop(0,'#2c3430');g.addColorStop(1,'#59614f');x.fillStyle=g;x.fillRect(0,0,c.width,c.height);
  for(let i=0;i<9000;i++){x.fillStyle=`rgba(${Math.random()<.5?0:255},${Math.random()<.5?0:255},${Math.random()<.5?0:220},${Math.random()*.035})`;x.fillRect(Math.random()*c.width,Math.random()*c.height,3,3);}
  for(let i=0;i<40;i++){const y=Math.random()*c.height;x.fillStyle='rgba(0,0,0,.05)';x.fillRect(0,y,c.width,1+Math.random()*2);}return tex(c);}
function rnShape(type){const s=new THREE.Shape();
  if(type==='tee'){s.moveTo(-.09,.36);s.lineTo(-.21,.33);s.lineTo(-.37,.2);s.lineTo(-.3,.09);s.lineTo(-.21,.15);s.lineTo(-.21,-.37);s.lineTo(.21,-.37);s.lineTo(.21,.15);s.lineTo(.3,.09);s.lineTo(.37,.2);s.lineTo(.21,.33);s.lineTo(.09,.36);s.quadraticCurveTo(0,.29,-.09,.36);}
  else{s.moveTo(-.1,.36);s.lineTo(-.23,.32);s.quadraticCurveTo(-.33,.24,-.36,.02);s.lineTo(-.37,-.3);s.lineTo(-.28,-.31);s.lineTo(-.25,.05);s.lineTo(-.23,-.28);s.lineTo(-.24,-.4);s.lineTo(.24,-.4);s.lineTo(.23,-.28);s.lineTo(.25,.05);s.lineTo(.28,-.31);s.lineTo(.37,-.3);s.lineTo(.36,.02);s.quadraticCurveTo(.33,.24,.23,.32);s.lineTo(.1,.36);
    s.quadraticCurveTo(.15,.5,.06,.57);s.quadraticCurveTo(0,.6,-.06,.57);s.quadraticCurveTo(-.15,.5,-.1,.36);}
  return s;}
const RNGEO={};const RNTEX={};
function rnArt(src){if(!RNTEX[src]){const t=loader.load(src);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;const ink=/\.png$/.test(src);RNTEX[src]=std({map:t,roughness:.9,transparent:ink,alphaTest:ink?.04:0,depthWrite:!ink});}return RNTEX[src];}
const RNCOL={Black:'#151515',Bone:'#e6dfd0',Ivory:'#ece6d8',Moss:'#6b6a3f',Sage:'#a9b69a',Pepper:'#4a4845',Espresso:'#4a3328','Forest Green':'#24402c','Military Green':'#545a3d','Charcoal Heather':'#4b4b4d','Oatmeal Heather':'#d6ccb8'};
function rnFit(bw,bh,asp){if(!asp)return [bw,bh];return asp>bw/bh?[bw,bw/asp]:[bh*asp,bh];}
function rnGarmentMesh(type,color,artSrc,hanger=true,asp=0){const g=new THREE.Group();
  if(!RNGEO[type]){const geo=new THREE.ExtrudeGeometry(rnShape(type),{depth:.05,bevelEnabled:true,bevelThickness:.022,bevelSize:.012,bevelSegments:3,curveSegments:10});geo.translate(0,0,-.025);RNGEO[type]=geo;}
  const col=RNCOL[color]||color;const m=new THREE.Mesh(RNGEO[type],std({color:col,roughness:.92}));m.castShadow=true;g.add(m);
  const fz=.049,art=rnArt(artSrc);
  if(type==='tee'){const [w_,h_]=rnFit(.3,.4,asp);const f=new THREE.Mesh(new THREE.PlaneGeometry(w_,h_),art);f.position.set(0,.3-h_/2-.06,fz);g.add(f);}
  else{const [cw,ch]=rnFit(.075,.1,asp);const f=new THREE.Mesh(new THREE.PlaneGeometry(cw,ch),art);f.position.set(.1,.2,fz);g.add(f);
    const [w_,h_]=rnFit(.32,.5,asp);const b=new THREE.Mesh(new THREE.PlaneGeometry(w_,h_),art);b.position.set(0,.3-h_/2-.05,-fz);b.rotation.y=Math.PI;g.add(b);
    const pk=new THREE.Mesh(new THREE.PlaneGeometry(.26,.12),std({color:new THREE.Color(col).multiplyScalar(.85),roughness:.95}));pk.position.set(0,-.24,fz-.001);g.add(pk);}
  if(hanger){const chrome=std({color:'#d8dade',metalness:1,roughness:.22});
    const hk=new THREE.Mesh(new THREE.TorusGeometry(.035,.005,8,20,Math.PI*1.4),chrome);hk.position.set(0,.43,0);hk.rotation.z=-.3;g.add(hk);
    const bar=new THREE.Mesh(new THREE.CylinderGeometry(.006,.006,.42,8),chrome);bar.rotation.z=Math.PI/2;bar.position.set(0,.36,0);g.add(bar);}
  return g;}
function rnSpot(x,y,z,tx,ty,tz,base,cone,ang=.32){const sp=new THREE.SpotLight('#ffcf94',0,11,ang,.6,1.3);sp.position.set(x,y,z);sp.target.position.set(tx,ty,tz);scene.add(sp,sp.target);
  const can=new THREE.Mesh(new THREE.CylinderGeometry(.05,.07,.14,16),std({color:'#111',metalness:.6,roughness:.4}));can.position.set(x,y+.02,z);scene.add(can);
  let cm=null;if(cone){const h=y-ty,r=Math.tan(ang)*h;cm=new THREE.Mesh(new THREE.ConeGeometry(r,h,32,1,true),new THREE.MeshBasicMaterial({color:'#ffc985',transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));
    cm.position.set(x,y-h/2,z);scene.add(cm);}
  RNS.lights.push({sp,base,cm});return sp;}
function rnItems(type){return ((SITE.store||{}).items||[]).filter(i=>i.type===type);}
function rnRack(id,wallX,dir,type,z0,z1){ // dir: +1 = left wall (faces +x), -1 = right wall
  const steel=std({color:'#1a1a1b',metalness:.75,roughness:.3});const rx=wallX+dir*.48,len=Math.abs(z1-z0),zc=(z0+z1)/2;
  const rail=cyl(.014,.014,len+.3,steel,[rx,1.78,zc],scene,10);rail.rotation.x=Math.PI/2;
  [z0-.15,z1+.15].forEach(z=>{box(.48,.025,.025,steel,[wallX+dir*.24,1.78,z]);});
  const list=[],pick=type==='hoodie'?['Forest Green','Military Green','Charcoal Heather']:['Moss','Sage','Pepper','Espresso'];
  rnItems(type).forEach((it,j)=>{const cs=Object.keys(it.colors);const show=cs.length<=2?cs:[cs[0],pick.filter(c=>cs.includes(c))[j%pick.filter(c=>cs.includes(c)).length]];show.forEach(c=>list.push({it,c}));});
  const step=len/Math.max(1,list.length-1);const R={id,dir,rx,items:[],idx:-1,type};
  list.forEach(({it,c},i)=>{const g=rnGarmentMesh(type,c,it.art,true,it.aspect);const z=z0+i*step;g.position.set(rx,1.4,z);g.rotation.y=0;scene.add(g);
    const e={g,it,c,base:new THREE.Vector3(rx,1.4,z),k:0};R.items.push(e);addItem(`rnr_${id}_${i}`,g,{kind:'rnrack',rack:id,i,w:.8,h:1,title:'',meta:''});});
  RNS.racks[id]=R;
  // sign over the rack
  const sc=cnv(512,128),sx=sc.getContext('2d');sx.fillStyle='#efe8da';sx.font='900 76px "Archivo Black",Inter,sans-serif';sx.textAlign='center';sx.fillText(type==='hoodie'?'HOODIES':'TEES',256,92);
  const sg=new THREE.Mesh(new THREE.PlaneGeometry(1.2,.3),new THREE.MeshBasicMaterial({map:tex(sc),transparent:true}));sg.position.set(wallX+dir*.012,2.55,zc);sg.rotation.y=dir*Math.PI/2;scene.add(sg);
  const pc=cnv(512,96),px=pc.getContext('2d');px.fillStyle='#c9c1b1';px.font='40px "IBM Plex Mono",monospace';px.textAlign='center';px.fillText(type==='hoodie'?'$50 · PRINTED TO ORDER':'$26 · PRINTED TO ORDER',256,62);
  const pm=new THREE.Mesh(new THREE.PlaneGeometry(1.2,.22),new THREE.MeshBasicMaterial({map:tex(pc),transparent:true}));pm.position.set(wallX+dir*.012,2.3,zc);pm.rotation.y=dir*Math.PI/2;scene.add(pm);
  rnSpot(wallX+dir*1.7,RN.h-.06,zc-.9,rx,1.3,zc-.9,22,false,.42);rnSpot(wallX+dir*1.7,RN.h-.06,zc+.9,rx,1.3,zc+.9,22,false,.42);
  return R;}
function rnRackSet(id,i){const R=RNS.racks[id];if(!R)return;R.idx=Math.max(0,Math.min(R.items.length-1,i));rnUI();}
function rnMannequin(x,z,type,it,c,ry){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;scene.add(g);
  const blk=std({color:'#0f0f10',roughness:.35,metalness:.2});cyl(.18,.2,.03,blk,[0,.015,0],g,24);cyl(.015,.015,1.0,std({color:'#bbb',metalness:1,roughness:.2}),[0,.52,0],g,8);
  const gm=rnGarmentMesh(type,c,it.art,false,it.aspect);gm.position.set(0,1.38,0);g.add(gm);
  if(type==='tee'){const hd=new THREE.Mesh(new THREE.SphereGeometry(.1,24,18),blk);hd.scale.set(.85,1.1,.9);hd.position.set(0,1.88,0);g.add(hd);cyl(.04,.045,.1,blk,[0,1.76,0],g,12);}
  addItem('rnm_'+it.key,g,{kind:'rnwear',prod:it.key,color:c,w:.8,h:1.9,title:'',meta:''});RNS.wear.push({g,spin:true,base:ry,ph:Math.random()*6,turn:true});return g;}
function rnStack(x,z,it,c){const g=new THREE.Group();g.position.set(x,.78,z);scene.add(g);const col=RNCOL[c]||c;
  for(let i=0;i<6;i++){const b=box(.32,.032,.3,std({color:col,roughness:.95}),[(Math.random()-.5)*.012,.016+i*.033,(Math.random()-.5)*.012],g);b.rotation.y=(Math.random()-.5)*.04;}
  const [aw_,ah_]=rnFit(.2,.22,it.aspect);const a=new THREE.Mesh(new THREE.PlaneGeometry(aw_,ah_),rnArt(it.art));a.rotation.x=-Math.PI/2;a.position.set(0,.2+.001,.02);g.add(a);
  addItem('rns_'+it.key+c,g,{kind:'rnwear',prod:it.key,color:c,w:.4,h:.3,title:'',meta:''});}
function storeRoom(){const {x:cx,z:cz,w,d,h}=RN,x0=RNX0,x1=RNX1;
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(w,d),std({map:rnFloor(),roughness:.14,metalness:.35,color:'#9aa39a'}));fl.rotation.x=-Math.PI/2;fl.position.set(cx,0,cz);fl.receiveShadow=true;scene.add(fl);
  const ceil=new THREE.Mesh(new THREE.PlaneGeometry(w,d),std({color:'#141415',roughness:1}));ceil.rotation.x=Math.PI/2;ceil.position.set(cx,h,cz);scene.add(ceil);
  const wall=(ww,pos,ry)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(ww,h),std({map:rnWall(ww,h),roughness:.96}));m.position.set(...pos);m.rotation.y=ry;m.receiveShadow=true;scene.add(m);return m;};
  wall(w,[cx,h/2,RNZ0],0);wall(d,[x0,h/2,cz],Math.PI/2);wall(d,[x1,h/2,cz],-Math.PI/2);wall(w,[cx,h/2,RNZ1],Math.PI);
  const steel=std({color:'#1a1a1b',metalness:.7,roughness:.35}),oak=std({map:wood(),roughness:.55,color:'#d8c4a2'});
  box(w,.08,.02,steel,[cx,.04,RNZ0+.01]);box(.02,.08,d,steel,[x0+.01,.04,cz]);box(.02,.08,d,steel,[x1-.01,.04,cz]);
  for(const tx of [-2.4,0,2.4])box(.05,.04,d-.6,steel,[tx,h-.03,cz]);
  // the brand: the panther, full height on the back wall; it powers on after the spots
  RNS.signMat=new THREE.MeshBasicMaterial({map:loader.load('art/rn/panther.jpg',t=>{t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;}),color:'#333333',toneMapped:false});
  const mw=1.95,mh=mw*1400/1088;const mural=new THREE.Mesh(new THREE.PlaneGeometry(mw,mh),RNS.signMat);mural.position.set(cx,1.12+mh/2,RNZ0+.02);scene.add(mural);
  box(mw+.08,.025,.03,steel,[cx,1.12+mh+.02,RNZ0+.03]);
  const sl=new THREE.PointLight('#fff6e8',0,4.5,1.6);sl.position.set(cx,2.4,RNZ0+1.4);scene.add(sl);RNS.sign=sl;
  // lookbook: the campaign on the front wall, lit like a gallery
  const LB_=[['lb1',1.0,1.0],['lb3',.9,1.2],['lb4',.9,1.2],['lb5',.9,1.2],['lb6',.9,1.2],['lb7',.9,1.2],['lb2',1.0,1.0]];let lx=-((LB_.reduce((q,v)=>q+v[1],0))+.28*(LB_.length-1))/2;
  LB_.forEach(([f,lw,lh],i)=>{const g=new THREE.Group();const x=lx+lw/2;lx+=lw+.28;g.position.set(x,1.85,RNZ1-.03);g.rotation.y=Math.PI;scene.add(g);
    box(lw+.04,lh+.04,.03,std({color:'#0c0c0c',roughness:.4}),[0,0,.015],g);
    const m=new THREE.Mesh(new THREE.PlaneGeometry(lw,lh),new THREE.MeshBasicMaterial({map:loader.load('art/rn/'+f+'.jpg',t=>{t.colorSpace=THREE.SRGBColorSpace;}),toneMapped:false,color:'#d8d8d8'}));m.position.z=.032;g.add(m);
    addItem('rnl_'+i,g,{kind:'rnlook',i,w:lw,h:lh,title:'',meta:''});});
  const lc=cnv(1400,120),lx2=lc.getContext('2d');lx2.fillStyle='#efe8da';lx2.textAlign='center';lx2.font='600 64px Georgia,"Times New Roman",serif';lx2.fillText('T H E   R E M A R K A B L E   N O B O D Y',700,84);
  const lt=new THREE.Mesh(new THREE.PlaneGeometry(4.6,.4),new THREE.MeshBasicMaterial({map:tex(lc),transparent:true}));lt.position.set(cx,2.95,RNZ1-.02);lt.rotation.y=Math.PI;scene.add(lt);
  rnSpot(-2.2,h-.06,RNZ1-1.6,-2.2,1.85,RNZ1,18,false,.55);rnSpot(2.2,h-.06,RNZ1-1.6,2.2,1.85,RNZ1,18,false,.55);
  // racks on both walls
  rnRack('hoodies',x0,1,'hoodie',cz-3.2,cz+.6);
  rnRack('tees',x1,-1,'tee',cz-3.6,cz+.8);
  // mannequins at the front, faceless
  const H=rnItems('hoodie'),T=rnItems('tee');
  const c0=i=>Object.keys(i.colors)[0];if(H[0])rnMannequin(-1.25,RNZ1-3.9,'hoodie',H[0],c0(H[0]),Math.PI+.3);
  if(T[0])rnMannequin(1.25,RNZ1-3.9,'tee',T[0],c0(T[0]),-.25);
  rnSpot(-1.25,h-.06,RNZ1-3.0,-1.25,1.3,RNZ1-3.9,26,true,.3);rnSpot(1.25,h-.06,RNZ1-3.0,1.25,1.3,RNZ1-3.9,26,true,.3);
  // centre table of folded tees
  const tz=cz-.6;box(1.9,.06,.9,oak,[cx,.75,tz]);[[-.88,-.38],[.88,-.38],[-.88,.38],[.88,.38]].forEach(([a,b])=>box(.05,.72,.05,steel,[cx+a,.36,tz+b]));
  T.slice(0,6).forEach((it,i)=>{const cs=Object.keys(it.colors);rnStack(cx-.66+(i%3)*.66,tz-.2+Math.floor(i/3)*.4,it,cs[i%cs.length]);});
  rnSpot(cx,h-.06,tz+.4,cx,.8,tz,20,false,.45);
  // print wall, back left
  const pw=['u6','u1','u3','u2','u4','u5'];pw.forEach((k,i)=>{const a=(SITE.art||{})[k];if(!a||!a.print)return;const col=i%3,row=Math.floor(i/3);
    const g=new THREE.Group();g.position.set(-3.9+col*.85,2.05-row*.92,RNZ0+.03);scene.add(g);
    box(.62,.8,.03,std({color:'#111',roughness:.4}),[0,0,.015],g);const m=new THREE.Mesh(new THREE.PlaneGeometry(.52,.7),std({map:loader.load(a.img,t=>{t.colorSpace=THREE.SRGBColorSpace;}),roughness:.7}));m.position.z=.032;g.add(m);
    addItem('rnp_'+k,g,{kind:'rnprint',art:k,w:.7,h:.9,title:'',meta:''});});
  const pc=cnv(512,96),px=pc.getContext('2d');px.fillStyle='#efe8da';px.font='900 54px "Archivo Black",Inter,sans-serif';px.fillText('PRINTS',10,64);px.fillStyle='#c4321e';px.font='40px "Permanent Marker"';px.fillText('from $20',270,66);
  const pl=new THREE.Mesh(new THREE.PlaneGeometry(1.4,.26),new THREE.MeshBasicMaterial({map:tex(pc),transparent:true}));pl.position.set(-2.55,2.75,RNZ0+.03);scene.add(pl);
  rnSpot(-3.05,h-.06,RNZ0+1.4,-3.05,1.6,RNZ0,24,false,.5);
  // 1 of 1 case, back centre
  const pz=RNZ0+1.25;box(.9,.55,.6,std({color:'#0e0e0f',roughness:.5}),[cx,.275,pz]);
  const glass=new THREE.Mesh(new THREE.BoxGeometry(.86,.45,.56),new THREE.MeshPhysicalMaterial({color:'#ffffff',transmission:.9,roughness:.05,thickness:.02,transparent:true,opacity:.22}));glass.position.set(cx,.775,pz);scene.add(glass);
  box(.86,.015,.56,steel,[cx,1.0,pz]);
  const cc=cnv(512,256),cx2=cc.getContext('2d');cx2.fillStyle='#f6f3ee';cx2.fillRect(0,0,512,256);cx2.fillStyle='#151311';cx2.font='900 86px "Archivo Black",Inter,sans-serif';cx2.textAlign='center';cx2.fillText('1 OF 1',256,120);
  cx2.font='26px "IBM Plex Mono",monospace';cx2.fillStyle='#6e6a64';cx2.fillText('HAND-MADE BY JON · SOON',256,190);
  const card=new THREE.Mesh(new THREE.PlaneGeometry(.36,.18),std({map:tex(cc),roughness:.8}));card.position.set(cx,.66,pz+.14);card.rotation.x=-.5;scene.add(card);
  const kn=new THREE.Mesh(new THREE.TorusKnotGeometry(.07,.018,80,10),std({color:'#c4321e',roughness:.3,metalness:.4}));kn.position.set(cx,.8,pz-.08);scene.add(kn);RNS.knot=kn;
  const cg=new THREE.Group();cg.position.set(cx,.6,pz);scene.add(cg);[glass,card,kn].forEach(o=>{o.userData.key='rncase';});addItem('rncase',cg,{kind:'rncase',w:1,h:1.4,title:'',meta:''});pickables.push(glass,card,kn);
  rnSpot(cx,h-.06,pz+1.2,cx,1.6,RNZ0,26,true,.42);
  // register, back right
  const rg_=new THREE.Group();rg_.position.set(3.2,0,RNZ0+1.0);scene.add(rg_);
  box(1.8,1.0,.6,std({color:'#0e0e0f',roughness:.45}),[0,.5,0],rg_);box(1.86,.05,.66,oak,[0,1.025,0],rg_);
  const tc=cnv(512,360),tx_=tc.getContext('2d');tx_.fillStyle='#0b0b0c';tx_.fillRect(0,0,512,360);tx_.fillStyle='#fbfaf6';tx_.textAlign='center';tx_.font='900 40px "Archivo Black",Inter,sans-serif';tx_.fillText('SHOP THE',256,140);tx_.fillText('WHOLE FLOOR',256,192);
  tx_.font='24px "IBM Plex Mono",monospace';tx_.fillStyle='#c4321e';tx_.fillText('TAP →',256,260);
  const tab=new THREE.Mesh(new THREE.PlaneGeometry(.36,.26),new THREE.MeshBasicMaterial({map:tex(tc),toneMapped:false}));tab.position.set(-.35,1.2,.05);tab.rotation.x=-.35;rg_.add(tab);box(.04,.16,.04,steel,[-.35,1.1,0],rg_);
  const bag=new THREE.Group();bag.position.set(.25,1.05,0);rg_.add(bag);const kraft=std({color:'#b48a5a',roughness:.95});box(.3,.36,.14,kraft,[0,.18,0],bag);
  const hd=new THREE.Mesh(new THREE.TorusGeometry(.07,.008,6,16,Math.PI),std({color:'#111'}));hd.position.set(0,.36,0);bag.add(hd);
  const bc=cnv(256,128),bx_=bc.getContext('2d');bx_.fillStyle='#151311';bx_.font='900 44px "Archivo Black",Inter,sans-serif';bx_.textAlign='center';bx_.fillText('NOBODY',128,80);
  const bl=new THREE.Mesh(new THREE.PlaneGeometry(.24,.12),new THREE.MeshBasicMaterial({map:tex(bc),transparent:true}));bl.position.set(0,.2,.072);bag.add(bl);
  addItem('rnreg',rg_,{kind:'rnreg',w:1.9,h:1.4,title:'',meta:''});
  rnSpot(3.2,h-.06,RNZ0+2.0,3.2,1.1,RNZ0+1.0,20,false,.4);
  // pedestals for the hand-made 1 of 1s (guitar, Nobody Clogs) either side of the case
  [[-1.5,'GUITAR'],[1.5,'NOBODY CLOGS']].forEach(([px_,nm])=>{const g=new THREE.Group();g.position.set(px_,0,RNZ0+1.35);scene.add(g);
    cyl(.24,.26,.95,std({color:'#efece6',roughness:.6}),[0,.475,0],g,32);cyl(.27,.27,.03,steel,[0,.96,0],g,32);
    const pc_=cnv(512,200),p_=pc_.getContext('2d');p_.fillStyle='#151311';p_.textAlign='center';p_.font='900 52px "Archivo Black",Inter,sans-serif';p_.fillText(nm,256,86);p_.font='28px "IBM Plex Mono",monospace';p_.fillStyle='#c4321e';p_.fillText('1 OF 1 · LANDING SOON',256,146);
    const pl_=new THREE.Mesh(new THREE.PlaneGeometry(.42,.165),std({map:tex(pc_),roughness:.8}));pl_.position.set(0,.6,.262);g.add(pl_);
    addItem('rnped_'+nm,g,{kind:'rncase',w:.6,h:1.1,title:'',meta:''});rnSpot(px_,h-.06,RNZ0+2.0,px_,1,RNZ0+1.35,14,true,.22);});
  // the book on a wall shelf, right of the panther
  {const g=new THREE.Group();g.position.set(1.55,1.72,RNZ0+.02);scene.add(g);box(.7,.03,.22,oak,[0,0,.11],g);
    const bc_=cnv(256,384),b_=bc_.getContext('2d');b_.fillStyle='#0e0e0f';b_.fillRect(0,0,256,384);b_.fillStyle='#efe8da';b_.textAlign='center';b_.font='600 30px Georgia,serif';['THE','REMARKABLE','NOBODY'].forEach((t,i)=>b_.fillText(t,128,150+i*40));b_.font='18px Georgia,serif';b_.fillText('JON SWAII',128,330);
    const bm=std({color:'#0e0e0f',roughness:.6}),bk=new THREE.Mesh(new THREE.BoxGeometry(.17,.25,.035),[bm,bm,std({color:'#efe8da'}),bm,std({map:tex(bc_),roughness:.6}),bm]);bk.position.set(-.12,.14,.13);bk.rotation.x=-.12;g.add(bk);
    for(let i=0;i<3;i++)box(.035,.22,.16,std({color:['#c4321e','#1c1c1c','#d9cfbd'][i],roughness:.7}),[.12+i*.045,.125,.1],g);
    addItem('rnbook',g,{kind:'rnbook',w:.8,h:.6,title:'',meta:''});}
  // drop board by the door
  {const g=new THREE.Group();g.position.set(x0+.03,1.55,RNZ1-2.2);g.rotation.y=Math.PI/2;scene.add(g);
    const dc_=cnv(640,820),d_=dc_.getContext('2d');d_.fillStyle='#141414';d_.fillRect(0,0,640,820);for(let y=8;y<820;y+=14){d_.fillStyle='#1d1d1d';d_.fillRect(0,y,640,6);}
    d_.fillStyle='#ecece6';d_.textAlign='center';d_.font='bold 44px "IBM Plex Mono",monospace';d_.fillText('NEXT DROP',320,90);d_.font='26px "IBM Plex Mono",monospace';d_.fillText('— THE REMARKABLE NOBODY —',320,136);
    d_.font='bold 36px "IBM Plex Mono",monospace';['1 OF 1 GUITAR','NOBODY CLOGS','MORE PANTHER'].forEach((t,i)=>d_.fillText(t,320,250+i*70));
    d_.fillStyle='#c4321e';d_.font='bold 34px "IBM Plex Mono",monospace';d_.fillText('DATE: TBA',320,520);d_.fillStyle='#ecece6';d_.font='26px "IBM Plex Mono",monospace';d_.fillText('THE NOBODY LIST',320,640);d_.fillText('HEARS FIRST. TAP.',320,680);
    box(.82,1.04,.04,std({color:'#3a2a1c',roughness:.6}),[0,0,0],g);const dm=new THREE.Mesh(new THREE.PlaneGeometry(.74,.95),std({map:tex(dc_),roughness:.9,emissive:'#ffffff',emissiveIntensity:.1,emissiveMap:tex(dc_)}));dm.position.z=.025;g.add(dm);
    addItem('rndrop',g,{kind:'rndrop',w:.9,h:1.1,title:'',meta:''});}
  // teal fill from both sides, like the lookbook streetlights
  [[x0+.3,1],[x1-.3,-1]].forEach(([fx])=>{const L=new THREE.PointLight('#3fc1b4',0,9,1.4);L.position.set(fx,2.6,cz+1.5);scene.add(L);RNS.lights.push({sp:L,base:6,cm:null});});
  // colorways: cubbies of folded tees in every colour we sell
  {const g=new THREE.Group();g.position.set(x1-.25,0,RNZ1-2.6);g.rotation.y=-Math.PI/2;scene.add(g);const W_=1.5,H_=1.6;
    box(W_,.04,.42,oak,[0,H_,0],g);box(W_,.04,.42,oak,[0,.02,0],g);[-W_/2,-W_/4,0,W_/4,W_/2].forEach(x_=>box(.04,H_,.42,oak,[x_,H_/2,0],g));box(W_,.04,.42,oak,[0,H_/2,0],g);
    const cw=[];(SITE.store.items||[]).filter(i=>i.type==='tee').concat((SITE.store.items||[]).filter(i=>i.type!=='tee')).forEach(it=>Object.keys(it.colors).forEach(c=>{if(!cw.includes(c))cw.push(c);}));
    cw.slice(0,8).forEach((c,i)=>{const cx_=-.56+(i%4)*.373,cy_=i<4?H_/2+.04:.06;for(let k=0;k<5;k++)box(.32,.05,.3,std({color:RNCOL[c]||c,roughness:.95}),[cx_,cy_+.025+k*.052,0],g);
      const lc_=cnv(256,64),l_=lc_.getContext('2d');l_.fillStyle='#efe8da';l_.font='bold 30px "IBM Plex Mono",monospace';l_.textAlign='center';l_.fillText(c.split(' ')[0].toUpperCase(),128,44);
      const lb_=new THREE.Mesh(new THREE.PlaneGeometry(.34,.085),new THREE.MeshBasicMaterial({map:tex(lc_),transparent:true}));lb_.position.set(cx_,cy_+.34,.215);g.add(lb_);});
    const tc_=cnv(512,96),t_=tc_.getContext('2d');t_.fillStyle='#efe8da';t_.font='900 60px "Archivo Black",Inter,sans-serif';t_.textAlign='center';t_.fillText('COLORWAYS',256,70);
    const tl=new THREE.Mesh(new THREE.PlaneGeometry(1.4,.26),new THREE.MeshBasicMaterial({map:tex(tc_),transparent:true}));tl.position.set(0,H_+.3,0);g.add(tl);
    addItem('rncw',g,{kind:'rncw',w:1.6,h:2,title:'',meta:''});rnSpot(x1-1.6,h-.06,RNZ1-2.6,x1-.25,1,RNZ1-2.6,16,true,.38);}
  // floor speakers either side of the panther
  RNS.cones=[];[-1.2,1.2].forEach(sx_=>{const g=new THREE.Group();g.position.set(sx_,0,RNZ0+.4);g.rotation.y=-sx_*.15;scene.add(g);const blk=std({color:'#111',roughness:.5});box(.46,1.08,.4,blk,[0,.54,0],g);
    const cone=std({color:'#262626',roughness:.35,metalness:.35});[[.82,.085],[.42,.15]].forEach(([y,r],i)=>{const c=new THREE.Mesh(new THREE.CylinderGeometry(r,r,.03,32),cone);c.rotation.x=Math.PI/2;c.position.set(0,y,.205);g.add(c);if(i)RNS.cones.push(c);});
    const led=new THREE.Mesh(new THREE.CircleGeometry(.013,12),new THREE.MeshBasicMaterial({color:'#c4321e'}));led.position.set(.17,1.0,.202);g.add(led);RNS.leds=(RNS.leds||[]).concat(led);
    addItem('rnspk'+sx_,g,{kind:'rnspk',w:.5,h:1.2,title:'',meta:''});});
  // floor stops: tap to walk
  const ringM=()=>new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.0,depthWrite:false});
  Object.entries(RNSTN).forEach(([id,s])=>{if(id==='door')return;const p=s.pos.clone().lerp(s.look,.18);const r=new THREE.Mesh(new THREE.RingGeometry(.16,.22,40),ringM());r.rotation.x=-Math.PI/2;r.position.set(p.x,.012,p.z);scene.add(r);
    const dot=new THREE.Mesh(new THREE.CircleGeometry(.07,24),ringM());dot.rotation.x=-Math.PI/2;dot.position.set(p.x,.013,p.z);scene.add(dot);
    const hit=new THREE.Mesh(new THREE.CircleGeometry(.38,16),new THREE.MeshBasicMaterial({visible:false}));hit.rotation.x=-Math.PI/2;hit.position.set(p.x,.02,p.z);scene.add(hit);
    addItem('rnstop_'+id,hit,{kind:'rnstop',stn:id,title:'',meta:''});RNS.rings.push({r,dot,id});});
  const amb=new THREE.HemisphereLight('#bfe3d6','#3a2a14',0);amb.position.set(cx,h,cz);amb.userData.zone='rn';scene.add(amb);RNS.amb=amb;
  const rg=new THREE.Group();rg.position.set(cx,1.6,RNZ0);scene.add(rg);
  addItem('rn',rg,{kind:'rn',title:'The Remarkable Nobody',meta:'Floor 5. Walk around. Drag to look.',pose:RNPOSE});
}
function rnGo(id){const s=RNSTN[id];if(!s||!ITEMS.rn)return;RNS.at=id;ITEMS.rn.pose={pos:s.pos.clone(),look:s.look.clone()};
  const r=RNS.racks[id];if(r&&r.idx<0)r.idx=0;Object.values(RNS.racks).forEach(R=>{if(R.id!==id)R.idx=-1;});
  if(cur!=='rn'){show.keepRn=true;show('rn');show.keepRn=false;}else{tweenTo(focusPose(ITEMS.rn),1100);setSheet(false);}rnUI();try{TRACK.add('store',id);}catch(e){}}
function rnUI(){const bar=$('#rnstops');if(bar)bar.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.st===RNS.at));
  const R=RNS.racks[RNS.at],fl=$('#rnflip');if(!fl)return;fl.hidden=!R;if(!R||R.idx<0)return;const e=R.items[R.idx];
  $('#rnfn').textContent=e.it.name.replace(/ (Hoodie|Tee)$/,'');$('#rnfp').textContent=`${e.c} · ${e.it.price}`;$('#rnfi').textContent=`${R.idx+1} / ${R.items.length}`;}
function rnFlip(d){const R=RNS.racks[RNS.at];if(!R)return;rnRackSet(R.id,(R.idx+d+R.items.length)%R.items.length);try{ELV.sfx('click');}catch(e){}}
function rnOpenCur(){const R=RNS.racks[RNS.at];if(!R||R.idx<0)return;const e=R.items[R.idx];window.RNSHOP&&RNSHOP.open(e.it.key,e.c);}
const RNR={a:null,i:0,on:false};
function rnRadio(){const L=(SITE.unreleased||[]).filter(s=>s&&s.file);if(!L.length)return;
  if(!RNR.a){RNR.a=new Audio();RNR.a.volume=.7;RNR.a.onended=()=>{RNR.i=(RNR.i+1)%L.length;RNR.a.src=L[RNR.i].file;RNR.a.play().catch(()=>{});apToast('Now playing · '+L[RNR.i].title);};}
  if(RNR.on){RNR.a.pause();RNR.on=false;RNR.off=true;apToast('Speaker off.');return;}
  if(!au.paused)au.pause();if(!RNR.a.src)RNR.a.src=L[RNR.i].file;RNR.a.play().then(()=>{RNR.on=true;apToast('Now playing · '+L[RNR.i].title);}).catch(()=>apToast('Tap again to play.'));}
function rnTick(t){if(!BUILT.rn)return;if(!INRN(cur)){if(RNS.t0!==null){RNS.t0=null;RNS.amb.intensity=0;}if(RNR.on){RNR.a.pause();RNR.on=false;}return;}
  const pls=RNR.on?1+Math.max(0,Math.sin(t/120))*.07:1;(RNS.cones||[]).forEach(c=>c.scale.set(pls,1,pls));if(RNS.cone)RNS.cone.scale.set(pls,1,pls);(RNS.leds||[]).concat(RNS.led||[]).forEach(l=>l.visible=RNR.on||Math.floor(t/900)%2===0);
  if(RNS.t0===null){RNS.t0=t;RNS.clicked=0;RNS.lt=t;if(SND.on&&!RNR.on&&!RNR.off)setTimeout(()=>{if(INRN(cur)&&!RNR.on)rnRadio();},2600);}const e=(t-RNS.t0)/1000,dt=Math.min(.1,(t-RNS.lt)/1000);RNS.lt=t;const lk=Math.min(1,dt*7);
  RNS.lights.forEach((L,i)=>{const k=Math.min(1,Math.max(0,(e-.3-i*.16)/.1));L.sp.intensity=L.base*k;if(L.cm)L.cm.material.opacity=.025*k;if(k>0&&RNS.clicked<=i){RNS.clicked=i+1;if(i%2===0)try{ELV.sfx('click');}catch(_){}}});
  const se=e-.3-RNS.lights.length*.16;let sk=0;if(se>0)sk=se<.5?(Math.random()<.5?1:.15):1;RNS.signMat.color.setScalar(.15+.85*sk);RNS.sign.intensity=4*sk;RNS.amb.intensity=.3+.25*sk;
  RNS.wear.forEach(w=>{if(w.spin)w.g.rotation.y=w.base+Math.sin(t/2600+w.ph)*.5;});
  Object.values(RNS.racks).forEach(R=>{const fz=RNSTN[R.id].pos.z;R.items.forEach((it,i)=>{const act=i===R.idx;const tgt=act?1:0;it.k+=(tgt-it.k)*lk;if(Math.abs(tgt-it.k)<.002)it.k=tgt;
      const p=it.base,gap=R.idx<0?0:(i<R.idx?-.18:i>R.idx?.18:0);it.gz=(it.gz||0)+(gap-(it.gz||0))*lk;const e_=it.k*it.k*(3-2*it.k);
      it.g.position.set(p.x+R.dir*1.05*e_,p.y+.06*e_,(p.z+it.gz)*(1-e_)+fz*e_);it.g.rotation.y=(R.dir*Math.PI/2+(R.type==='hoodie'?Math.PI:0))*e_+(act?Math.sin(t/900)*.08*e_:0);});});
  const pulse=.35+.25*Math.sin(t/400);RNS.rings.forEach(r=>{const show_=r.id!==RNS.at;r.r.material.opacity=show_?pulse:0;r.dot.material.opacity=show_?pulse*.8:0;});
  if(RNS.knot)RNS.knot.rotation.y=t/1200;}

/* ---------------------------------------------------- the elevator: an overlay you ride between floors */
const FLOORS=['B','L','2','3','4','5','6','PH','R'];
const FNAME={B:'Cold Case',L:'Lobby','2':'Gallery','3':'Studio','4':'Movie theater','5':'Remarkable Nobody','6':'Jon’s apartment',PH:'Auction room',R:'The Sanctuary'};
function floorOf(k){return INROOF(k)?'R':INCF(k)?'B':INRN(k)?'5':INAP(k)?'6':INLB(k)?'L':INAU(k)?'PH':INTH(k)?'4':(INROOM(k)?'3':'2');}
function wayfinding(){
  const f=floorOf(cur),btn=$('#elbtn'),badge=$('#floor-number'),label=$('#floor-label');
  if(badge)badge.textContent=f;if(label)label.textContent=FNAME[f];
  if(btn)btn.setAttribute('aria-label',FNAME[f]+' · floor '+f+'. Open elevator');
  ui.scene.dataset.floor=f;
}
const ELV={el:$('#elev'),busy:false,open_:false,ms:null,mg:null,
  btns(){return [...document.querySelectorAll('#elev .eb')];},
  open(then){if(this.open_){if(then)this.go(then[0],then[1]);return;}this.open_=true;const e=this.el;e.hidden=false;
    const f=floorOf(cur);this.at=f;this.ind(f,0);this.view(f);e.classList.remove('shut','soon','out');requestAnimationFrame(()=>e.classList.add('on'));
    $('#elbtn').hidden=true;this.music(true);DM.stop();if(!au.paused){this.paused=true;au.pause();}
    this.btns().forEach(b=>b.classList.toggle('here',b.dataset.f===f));TRACK.add('elevator','open');
    if(then)setTimeout(()=>this.go(then[0],then[1]),500);},
  close(){if(!this.open_||this.busy)return;const e=this.el;e.classList.add('out');this.music(false);
    if(this.paused){this.paused=false;if(au.paused&&ct>=0)au.play().catch(()=>{});}
    setTimeout(()=>{e.classList.remove('on','out','soon');e.hidden=true;this.open_=false;$('#elbtn').hidden=false;},450);},
  ind(f,dir){$('#eflr').textContent=f;$('#earr').textContent=dir>0?'▲':dir<0?'▼':'';drawInd(f,dir);},
  view(f){$('#evn').textContent=f;$('#evs').textContent=FNAME[f];this.el.dataset.f=f;},
  go(f,key){if(this.busy)return;if(f===this.at&&!key){this.el.classList.contains('soon')?this.el.classList.remove('soon'):this.close();return;}
    this.busy=true;const e=this.el;e.classList.remove('soon');this.btns().forEach(b=>b.classList.toggle('lit',b.dataset.f===f));this.sfx('click');
    TRACK.add('floor',f+(key?':'+key:''));
    setTimeout(()=>{e.classList.add('shut');this.sfx('doors');},250);
    const a=FLOORS.indexOf(this.at),b=FLOORS.indexOf(f),dir=b>a?1:-1;const path=[];for(let i=a+dir;dir>0?i<=b:i>=b;i+=dir)path.push(FLOORS[i]);
    let t=1300;this.sfx('hum',path.length*.62+.4,1.25);
    path.forEach((p,i)=>{setTimeout(()=>{this.ind(p,i===path.length-1?0:dir);e.classList.toggle('jolt',i===0);},t+i*620);});
    t+=path.length*620;
    setTimeout(()=>{this.sfx('ding');this.at=f;this.view(f);try{goFloor(f,key);}catch(err){console.error(err);}this.btns().forEach(b=>{b.classList.remove('lit');b.classList.toggle('here',b.dataset.f===f);});},t);
    setTimeout(()=>{e.classList.remove('shut','jolt');this.sfx('doors');},t+350);
    setTimeout(()=>{this.busy=false;this.close();},t+1500);},
  music(on){const el=$('#emusic');if(!el)return;
    if(on){const list=(SITE.unreleased||[]).filter(s=>s&&s.file);const s=SITE.elevatorSong&&SITE.elevatorSong.file?SITE.elevatorSong:list[Math.floor(Math.random()*list.length)];if(!s)return;
      el.src=s.file;el.currentTime=0;$('#esong').textContent='now playing · '+(s.title||'');
      try{if(SND.ctx&&SND.out&&!this.mg){const src=SND.ctx.createMediaElementSource(el);const lp=SND.ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1500;const hp=SND.ctx.createBiquadFilter();hp.type='highpass';hp.frequency.value=280;this.mg=SND.ctx.createGain();src.connect(hp).connect(lp).connect(this.mg).connect(SND.out);}
        if(this.mg){const t=SND.ctx.currentTime;this.mg.gain.cancelScheduledValues(t);this.mg.gain.setValueAtTime(0,t);this.mg.gain.linearRampToValueAtTime(.75,t+1.2);}else el.volume=.35;}catch(err){}
      el.play().catch(()=>{});}
    else{if(this.mg&&SND.ctx){const t=SND.ctx.currentTime;this.mg.gain.cancelScheduledValues(t);this.mg.gain.setValueAtTime(this.mg.gain.value,t);this.mg.gain.linearRampToValueAtTime(0,t+.6);setTimeout(()=>el.pause(),700);}else el.pause();}},
  sfx(kind,dur=1,rate=1){const c=SND.ctx;if(!c||!SND.out)return;const t=c.currentTime;
    if(kind==='ding'){[[1318,0],[1046,.32]].forEach(([fq,dl])=>{const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=fq;g.gain.setValueAtTime(0,t+dl);g.gain.linearRampToValueAtTime(.22,t+dl+.01);g.gain.exponentialRampToValueAtTime(.001,t+dl+1.4);o.connect(g).connect(SND.out);o.start(t+dl);o.stop(t+dl+1.5);});}
    else if(kind==='click'){const o=c.createOscillator(),g=c.createGain();o.type='square';o.frequency.value=2400;g.gain.setValueAtTime(.06,t);g.gain.exponentialRampToValueAtTime(.001,t+.04);o.connect(g).connect(SND.out);o.start(t);o.stop(t+.05);}
    else if(kind==='doors'){const b=c.createBuffer(1,c.sampleRate*.9,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.sin(Math.PI*i/d.length)*.25;const s=c.createBufferSource();s.buffer=b;const f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=600;s.connect(f).connect(SND.out);s.start(t);}
    else if(kind==='hum'){const o=c.createOscillator(),o2=c.createOscillator(),g=c.createGain();o.type='sawtooth';o.frequency.value=55;o2.type='sine';o2.frequency.value=110*rate;const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=260;
      g.gain.setValueAtTime(0,t+1.1);g.gain.linearRampToValueAtTime(.12,t+1.6);g.gain.setValueAtTime(.12,t+.8+dur);g.gain.linearRampToValueAtTime(0,t+1.4+dur);o.connect(f);o2.connect(f);f.connect(g).connect(SND.out);o.start(t);o2.start(t);o.stop(t+1.6+dur);o2.stop(t+1.6+dur);}
    else if(kind==='bell'){for(let k=0;k<14;k++){const o=c.createOscillator(),g=c.createGain();o.type='square';o.frequency.value=900;const s=t+k*.09;g.gain.setValueAtTime(.05,s);g.gain.exponentialRampToValueAtTime(.001,s+.07);o.connect(g).connect(SND.out);o.start(s);o.stop(s+.08);}}},
  bind(){this.btns().forEach(b=>b.onclick=()=>this.go(b.dataset.f));$('#ebell').onclick=()=>{this.sfx('bell');this.el.classList.remove('jolt');void this.el.offsetWidth;this.el.classList.add('jolt');};
    $('#estay').onclick=()=>this.close();$('#elbtn').onclick=()=>this.open();$('#elist').onclick=()=>this.go('2','signup');
    const cl=$('#callel');if(cl)cl.onclick=()=>this.open();
    {const dg=$('#lbdropsgo');if(dg)dg.onclick=()=>show('lbdrops');}
    addEventListener('keydown',e=>{if(e.key==='Escape'&&this.open_){e.stopImmediatePropagation();this.close();}},true);}};
let SNAP=false;
function goFloor(f,key){const k=key||(f==='B'?'cases':f==='L'?'lobby':f==='5'?'rn':f==='3'?'listen':f==='4'?'theater':f==='6'?'apt':f==='PH'?'auction':f==='R'?'roof':null);
  if(k){SNAP=true;show(k);return;}
  // floor 2 with no piece: stand in the gallery
  if(INTH(cur))thStop();cur=null;wayfinding();expansion?.visited('gallery','2');ui.scene.classList.remove('focus');ui.panel.hidden=true;SND.deep(false);anim=null;setZone('gal');yaw=0;pitch=0;
  camPos.copy(OV.pos);camLook.copy(overviewLook());camera.position.copy(camPos);camera.lookAt(camLook);history.replaceState&&history.replaceState(null,'',location.pathname);}


/* ---------------------------------------------------- THE BOOTH: record or drop files, get a claim ticket, check the pickup window */
const BOOTH={takes:[],rec:null,chunks:[],t0:0,timer:null,MAX:180,
  open(){this.tab(localStorage.getItem('swaii-ticket')&&this.done?'pick':'drop');try{const t=localStorage.getItem('swaii-ticket');if(t)$('#bptk').value=t;const c=localStorage.getItem('swaii-bidc');if(c&&!$('#bcontact').value)$('#bcontact').value=c;const n=localStorage.getItem('swaii-bidtag');if(n&&!$('#bname').value)$('#bname').value=n;}catch(e){}},
  tab(t){document.querySelectorAll('.btabs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.bt===t?'true':'false'));$('#bpick').hidden=t!=='pick';$('#bdrop').hidden=t!=='drop'||this.done;$('#bdone').hidden=t!=='drop'||!this.done;},
  fmt(s){s=Math.floor(s);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');},
  async record(){const st=$('#bst');if(this.rec){this.rec.stop();return;}
    if(!navigator.mediaDevices||!window.MediaRecorder){st.textContent='This browser can’t record. Upload a file instead.';return;}
    let stream;try{stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});}catch(e){st.textContent='Mic blocked. Allow the mic and try again.';return;}
    const type=['audio/webm;codecs=opus','audio/mp4','audio/webm'].find(t=>MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(t))||'';
    const r=this.rec=new MediaRecorder(stream,type?{mimeType:type}:undefined);this.chunks=[];
    if(!au.paused)au.pause();DM.stop();
    r.ondataavailable=e=>{if(e.data&&e.data.size)this.chunks.push(e.data);};
    r.onstop=()=>{stream.getTracks().forEach(t=>t.stop());clearInterval(this.timer);const bt=(r.mimeType||type||'audio/webm').split(';')[0];const blob=new Blob(this.chunks,{type:bt});this.rec=null;
      $('#brec').textContent='● Record';$('#brec').classList.remove('live');document.body.classList.remove('recording');
      if(blob.size>2000)this.add(blob,'Take '+(this.takes.filter(t=>t.take).length+1)+' ('+this.fmt((performance.now()-this.t0)/1000)+')',true);};
    r.start(500);this.t0=performance.now();$('#brec').textContent='■ Stop';$('#brec').classList.add('live');document.body.classList.add('recording');st.textContent='';
    this.timer=setInterval(()=>{const s=(performance.now()-this.t0)/1000;$('#btime').textContent=this.fmt(s);if(s>=this.MAX)r.stop();},250);TRACK.add('booth','record');},
  add(blob,label,take=false){if(this.takes.length>=6){$('#bst').textContent='Six files max per drop.';return;}if(blob.size>50*1024*1024){$('#bst').textContent=label+' is over 50 MB. Send a smaller file or an MP3.';return;}
    this.takes.push({blob,label,take,url:URL.createObjectURL(blob)});this.list();},
  list(){const el=$('#btakes');el.innerHTML='';this.takes.forEach((t,i)=>{const row=document.createElement('div');row.className='btake';const a=document.createElement('audio');a.controls=true;a.src=t.url;a.preload='metadata';
    const nm=document.createElement('span');nm.textContent=t.label;const x=document.createElement('button');x.type='button';x.textContent='✕';x.setAttribute('aria-label','Remove '+t.label);x.onclick=()=>{URL.revokeObjectURL(t.url);this.takes.splice(i,1);this.list();};
    row.append(nm,x,a);el.appendChild(row);});},
  ext(b,label){const m={'audio/webm':'webm','video/webm':'webm','audio/mp4':'m4a','video/mp4':'m4a','audio/x-m4a':'m4a','audio/mpeg':'mp3','audio/wav':'wav','audio/x-wav':'wav','audio/wave':'wav','audio/aiff':'aiff','audio/x-aiff':'aiff','audio/flac':'flac','audio/ogg':'ogg','audio/aac':'aac'};
    const fromName=(label.match(/\.([a-z0-9]{2,4})$/i)||[])[1];return (fromName||m[b.type]||'webm').toLowerCase();},
  ctype(b,ext){const m={webm:'audio/webm',m4a:'audio/mp4',mp3:'audio/mpeg',wav:'audio/wav',aiff:'audio/aiff',aif:'audio/aiff',flac:'audio/flac',ogg:'audio/ogg',aac:'audio/aac'};return b.type&&b.type.startsWith('audio/')?b.type:(m[ext]||'audio/mpeg');},
  async send(){const st=$('#bst'),c=$('#bcontact').value.trim();
    if(!this.takes.length){st.textContent='Record a take or upload a file first.';return;}
    if(!(/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(c)||/^[+\d][\d\s().-]{8,}$/.test(c))){st.textContent='Drop a real number or email so Jon can reach you.';return;}
    if(!$('#bagree').checked){st.textContent='Check the deal box first.';return;}
    if(!NET.ready){st.textContent='The booth is offline right now. Try again in a minute.';return;}
    $('#bsend').disabled=true;const files=[];const stamp=Date.now().toString(36),me=(NET.me||'anon').replace(/[^a-z0-9]/gi,'').slice(0,24)||'anon';
    try{for(let i=0;i<this.takes.length;i++){const t=this.takes[i];const ext=this.ext(t.blob,t.label);const path=`drops/${me}/${stamp}-${i}-${Math.random().toString(36).slice(2,10)}.${ext}`;
        st.textContent=`Uploading ${i+1} of ${this.takes.length}…`;
        const {error}=await NET.sb.storage.from('booth').upload(path,t.blob,{contentType:this.ctype(t.blob,ext),upsert:false});if(error)throw error;
        files.push({path,label:t.label.slice(0,80),size:t.blob.size,type:this.ctype(t.blob,ext)});}
      st.textContent='Getting your ticket…';
      const {data,error}=await NET.sb.rpc('booth_drop',{p_name:$('#bname').value,p_contact:c,p_socials:$('#bsoc').value,p_note:$('#bnote').value,p_files:files,p_agree:true,p_visitor:NET.me||null});
      if(error)throw error;
      try{localStorage.setItem('swaii-ticket',data);localStorage.setItem('swaii-bidc',c);if($('#bname').value.trim())localStorage.setItem('swaii-bidtag',$('#bname').value.trim());}catch(e){}
      $('#btk').textContent=data;$('#bptk').value=data;this.done=true;this.takes.forEach(t=>URL.revokeObjectURL(t.url));this.takes=[];this.list();$('#bnote').value='';$('#bagree').checked=false;st.textContent='';this.tab('drop');
      TRACK.add('booth','drop');FACES.chime&&FACES.chime(false);}
    catch(e){const m=String(e&&e.message||e);st.textContent=/slow down/.test(m)?'That’s a lot of drops. Give it an hour.':/mime|type/i.test(m)?'That file type won’t go through. Try WAV, MP3 or M4A.':/size|large|exceed/i.test(m)?'A file is too big. 50 MB max each.':'Didn’t go through. Try again.';}
    $('#bsend').disabled=false;},
  async check(){const t=$('#bptk').value.trim().toUpperCase(),out=$('#bpres');out.innerHTML='';if(!/^SWAII-[A-Z0-9]{5}$/.test(t)){out.textContent='Tickets look like SWAII-AB3CD.';return;}
    if(!NET.ready){out.textContent='Pickup window’s offline. Try again in a minute.';return;}
    $('#bpgo').disabled=true;const {data,error}=await NET.sb.rpc('booth_claim',{p_ticket:t});$('#bpgo').disabled=false;
    if(error||!data){out.textContent='Couldn’t check right now.';return;}
    const p=document.createElement('p');p.className='story';
    if(data.status==='none')p.textContent='No ticket like that. Check the letters.';
    else if(data.status==='new')p.textContent='It’s in the stack. Jon hasn’t gotten to it yet. Check back.';
    else if(data.status==='passed')p.textContent='Didn’t fit this one. It’s cooked. Come back and drop something new.';
    else if(data.status==='used'){p.textContent=data.song?'You made it on a song.':'Your part made the cut. The song isn’t out yet. Check back.';}
    out.appendChild(p);
    if(data.status==='used'&&data.song){const s=data.song;const h=document.createElement('p');h.className='autitle';h.textContent=s.title;out.appendChild(h);
      if(s.credits){const cr=document.createElement('p');cr.className='aumeta';cr.textContent=s.credits;out.appendChild(cr);}
      if(s.url&&/\.(mp3|m4a|wav|ogg)(\?|$)/i.test(s.url)){const a=document.createElement('audio');a.controls=true;a.src=s.url;a.style.width='100%';out.appendChild(a);}
      else if(s.url&&/^https:\/\//.test(s.url)){const a=document.createElement('a');a.href=s.url;a.target='_blank';a.rel='noopener';a.className='pbtn wide tagit';a.textContent='Hear the finished song →';out.appendChild(a);}
      TRACK.add('booth','pickup');}},
  bind(){$('#brec').onclick=()=>this.record();$('#bfile').onchange=e=>{[...e.target.files].forEach(f=>this.add(f,f.name));e.target.value='';};
    $('#bsend').onclick=()=>this.send();$('#bpgo').onclick=()=>this.check();$('#bagain').onclick=()=>{this.done=false;this.tab('drop');};
    document.querySelectorAll('.btabs button').forEach(b=>b.onclick=()=>this.tab(b.dataset.bt));
    const tb=$('#tobooth');if(tb)tb.onclick=()=>show('mic');}};

/* ---------------------------------------------------- FLOOR 6: JON'S APARTMENT (bio, the book, the room) */
const AP={x:0,z:-40,w:7,d:6,h:3};const AX0=AP.x-AP.w/2,AX1=AP.x+AP.w/2,AZ0=AP.z-AP.d/2,AZ1=AP.z+AP.d/2;
const INAP=k=>k==='apt'||k==='apbio'||k==='apbook'||k==='apcrate'||k==='aptv'||k==='apeasel';
const APPOSE={pos:new THREE.Vector3(0,1.55,AZ1-.45),look:new THREE.Vector3(.1,1.55,AZ0)};
const APS={lamp:null,neon:null,tv:null,tvOn:true,lampOn:true,neonOn:true,fire:null};
function apToast(msg){ui.hint.textContent=msg;ui.hint.classList.add('on');clearTimeout(apToast.t);apToast.t=setTimeout(()=>ui.hint.classList.remove('on'),2800);}
function apWall(wM,hM,seed,records){const k=Math.min(240,2048/wM),w=Math.round(wM*k),h=Math.round(hM*k),c=cnv(w,h),x=c.getContext('2d');const r=mulberry(seed);
  // fresh warm white, soft shading toward the ceiling, white baseboard
  x.fillStyle='#efebe3';x.fillRect(0,0,w,h);
  const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(0,0,0,.05)');g.addColorStop(.5,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.03)');x.fillStyle=g;x.fillRect(0,0,w,h);
  for(let i=0;i<160;i++){x.fillStyle=`rgba(0,0,0,${r()*.012})`;x.fillRect(r()*w,r()*h,4+r()*50,4+r()*50);}
  if(records)records(x,w,h,r);
  const bb=k*.12;x.fillStyle='#f8f7f3';x.fillRect(0,h-bb,w,bb);x.fillStyle='rgba(0,0,0,.12)';x.fillRect(0,h-bb,w,3);x.fillStyle='rgba(0,0,0,.08)';x.fillRect(0,h-4,w,4);
  return tex(c);}
function vinyl(x,cx,cy,R,label){x.fillStyle='#0e0e0f';x.beginPath();x.arc(cx,cy,R,0,7);x.fill();
  x.strokeStyle='rgba(255,255,255,.07)';for(let k=R*.4;k<R;k+=3){x.beginPath();x.arc(cx,cy,k,0,7);x.stroke();}
  x.fillStyle='rgba(255,255,255,.14)';x.beginPath();x.ellipse(cx-R*.35,cy-R*.35,R*.35,R*.12,-.8,0,7);x.fill();
  x.fillStyle=label;x.beginPath();x.arc(cx,cy,R*.33,0,7);x.fill();x.fillStyle='#0e0e0f';x.beginPath();x.arc(cx,cy,R*.04,0,7);x.fill();}
function brickTex(wM,hM){const w=Math.round(wM*240),h=Math.round(hM*240),c=cnv(w,h),x=c.getContext('2d');const r=mulberry(77);
  x.fillStyle='#d9d2c4';x.fillRect(0,0,w,h);const bw=68,bh=26;
  for(let y=0,row=0;y<h;y+=bh+5,row++)for(let X=-(row%2)*bw/2;X<w;X+=bw+5){const s=r();x.fillStyle=`rgb(${120+s*50|0},${45+s*25|0},${32+s*18|0})`;x.fillRect(X,y,bw,bh);
    if(r()<.25){x.fillStyle='rgba(0,0,0,.1)';x.fillRect(X,y+bh-6,bw,6);}}
  return tex(c);}
function apFloor(){const s=2048,c=cnv(s,s),x=c.getContext('2d');const r=mulberry(66);
  // light oak planks, clean seams, soft grain
  for(let i=0;i<16;i++){const s0=r();x.fillStyle=`rgb(${168+s0*22|0},${124+s0*16|0},${84+s0*12|0})`;x.fillRect(0,i*128,s,126);
    for(let k=0;k<40;k++){x.strokeStyle=`rgba(90,55,25,${.04+r()*.06})`;x.lineWidth=1+r()*2;const y=i*128+r()*126;x.beginPath();x.moveTo(0,y);x.bezierCurveTo(s*.3,y+(r()-.5)*10,s*.6,y+(r()-.5)*10,s,y+(r()-.5)*8);x.stroke();}
    x.fillStyle='rgba(60,35,15,.35)';x.fillRect(0,i*128+126,s,2);const off=r()*s;for(let X=off%700;X<s;X+=700)x.fillRect(X,i*128,2,126);}
  const t=tex(c,{rep:true});t.repeat.set(2,2);return t;}
function apRugTex(){const w=1200,h=900,c=cnv(w,h),x=c.getContext('2d');const r=mulberry(12);
  // cream wool rug with a charcoal border
  x.fillStyle='#e7e0d2';x.fillRect(0,0,w,h);for(let y=0;y<h;y+=4){x.fillStyle=`rgba(0,0,0,${.01+r()*.02})`;x.fillRect(0,y,w,2);}
  x.strokeStyle='#2b2926';x.lineWidth=34;x.strokeRect(60,60,w-120,h-120);x.strokeStyle='#d9541e';x.lineWidth=6;x.strokeRect(100,100,w-200,h-200);
  return tex(c);}
function cordTex(){const w=512,h=512,c=cnv(w,h),x=c.getContext('2d');x.fillStyle='#d8d0c0';x.fillRect(0,0,w,h);for(let y=0;y<h;y+=10){x.fillStyle='rgba(120,110,95,.35)';x.fillRect(0,y,w,4);}return tex(c);}
function sleeveTex(title,seed){const s=512,c=cnv(s,s),x=c.getContext('2d');const r=mulberry(seed);
  const pal=[['#151311','#d9541e','#f0c419'],['#2a3fb8','#e9e2cf','#151311'],['#b8231c','#151311','#f2ece0'],['#0f3d2e','#f0c419','#e9e2cf']][seed%4];
  x.fillStyle=pal[0];x.fillRect(0,0,s,s);
  for(let i=0;i<7;i++){x.fillStyle=pal[1+(i%2)];x.globalAlpha=.25+r()*.6;x.beginPath();x.arc(r()*s,r()*s,30+r()*160,0,7);x.fill();}x.globalAlpha=1;
  for(let i=0;i<220;i++){x.fillStyle='rgba(0,0,0,.35)';x.fillRect(r()*s,r()*s,2,2);}
  x.fillStyle=pal[2];x.font='bold 40px "Archivo Black",Inter,sans-serif';x.textBaseline='bottom';
  const words=title.toUpperCase().split(' ');let line='',y=s-24,lines=[];words.forEach(wd=>{const t=(line?line+' ':'')+wd;if(x.measureText(t).width>s-50){lines.push(line);line=wd;}else line=t;});lines.push(line);
  lines.reverse().forEach((l,i)=>x.fillText(l,26,y-i*44));x.font='22px "IBM Plex Mono",monospace';x.fillText('JON SWAII',26,40);
  return tex(c);}
function apartmentRoom(){const {x:cx,z:cz,w,d,h}=AP;
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(w,d),std({map:apFloor(),roughness:.45}));fl.rotation.x=-Math.PI/2;fl.position.set(cx,0,cz);fl.receiveShadow=true;scene.add(fl);
  const ceil=new THREE.Mesh(new THREE.PlaneGeometry(w,d),std({color:'#f2efe9',roughness:1}));ceil.rotation.x=Math.PI/2;ceil.position.set(cx,h,cz);scene.add(ceil);
  // back wall: left part white with records, right part exposed brick
  const BW=4.1;
  const recs=(x,W,H,r)=>{const labs=['#c9302c','#f0c419','#3a6fd8','#e9e2cf','#9b2f8f','#1f8a5a','#d9541e'];let k=0;
    for(let i=0;i<5;i++)for(let j=0;j<3;j++){const cx_=W*.06+i*W*.13+(j%2)*W*.05,cy_=H*.13+j*H*.17;if((cx_>W*.62&&cy_<H*.3)||(cx_<W*.3&&cy_<H*.42))continue;vinyl(x,cx_,cy_,H*.075,labs[k++%labs.length]);}};
  const bl=new THREE.Mesh(new THREE.PlaneGeometry(BW,h),std({map:apWall(BW,h,1,recs),roughness:.95}));bl.position.set(AX0+BW/2,h/2,AZ0);scene.add(bl);
  const br=new THREE.Mesh(new THREE.PlaneGeometry(w-BW,h),std({map:brickTex(w-BW,h),roughness:.95}));br.position.set(AX0+BW+(w-BW)/2,h/2,AZ0);scene.add(br);
  box(.06,h,.06,std({color:'#f1efe9'}),[AX0+BW,h/2,AZ0+.03]);
  const lw=new THREE.Mesh(new THREE.PlaneGeometry(d,h),std({map:apWall(d,h,2,(x,W,H,r)=>{for(let i=0;i<4;i++)vinyl(x,W*.78+(i%2)*W*.11,H*.16+Math.floor(i/2)*H*.2,H*.07,['#c9302c','#f0c419','#3a6fd8','#9b2f8f'][i]);}),roughness:.95}));
  lw.position.set(AX0,h/2,cz);lw.rotation.y=Math.PI/2;scene.add(lw);
  const rw=new THREE.Mesh(new THREE.PlaneGeometry(d,h),std({map:apWall(d,h,3),roughness:.95}));rw.position.set(AX1,h/2,cz);rw.rotation.y=-Math.PI/2;scene.add(rw);
  const fw=new THREE.Mesh(new THREE.PlaneGeometry(w,h),std({map:apWall(w,h,4),roughness:.95}));fw.position.set(cx,h/2,AZ1);fw.rotation.y=Math.PI;scene.add(fw);
  // light: the bare bulb is the room
  APS.lamp=new THREE.PointLight('#ffd9a0',9,9,1.4);APS.lamp.position.set(-1.2,2.1,AZ0+1.1);scene.add(APS.lamp);
  const hrN=new Date().getHours(),isNight=hrN<7||hrN>=18;const fillL=new THREE.PointLight(isNight?'#8a90c0':'#e8efff',isNight?1.2:4.2,10,1.6);fillL.position.set(2.6,2.2,AZ0+1.5);scene.add(fillL);if(!isNight)APS.lamp.intensity=5;
  // the neon over the dresser
  const nc=cnv(1024,300),nx=nc.getContext('2d');const drawNeon=on=>{nx.clearRect(0,0,1024,300);nx.font='italic 700 150px "Brush Script MT","Segoe Script","Snell Roundhand",cursive';nx.textAlign='center';nx.textBaseline='middle';
    nx.lineWidth=14;nx.strokeStyle=on?'rgba(200,120,10,.85)':'rgba(120,100,60,.5)';nx.shadowColor=on?'#ffb020':'transparent';nx.shadowBlur=on?40:0;nx.strokeText('Jon Swaii',512,150);
    nx.fillStyle=on?'#ffd45a':'#9a8a64';nx.shadowBlur=on?20:0;nx.fillText('Jon Swaii',512,150);};drawNeon(true);
  const nt=tex(nc);const nm=new THREE.Mesh(new THREE.PlaneGeometry(1.7,.5),new THREE.MeshBasicMaterial({map:nt,transparent:true}));nm.position.set(-1.1,2.72,AZ0+.03);scene.add(nm);
  const ng=new THREE.PointLight('#ffb84a',3,3.5,2);ng.position.set(-1.1,2.65,AZ0+.4);scene.add(ng);
  APS.neon={set(on){APS.neonOn=on;drawNeon(on);nt.needsUpdate=true;ng.intensity=on?3:0;}};
  addItem('apneon',nm,{kind:'apneon',title:'',meta:''});
  // his singles framed on the wall: tap to put one on
  const sing=['The Remarkable Nobody','Violent Coffs','Gold (feat. Emma)','Rude Boy'];
  sing.forEach((t,i)=>{const ti=tracks.findIndex(q=>q.title===t);if(ti<0)return;const g=new THREE.Group();g.position.set(AX0+.5+(i%2)*.5,2.5-Math.floor(i/2)*.5,AZ0+.025);scene.add(g);
    box(.44,.44,.02,std({color:'#141414'}),[0,0,0],g);const m=new THREE.Mesh(new THREE.PlaneGeometry(.4,.4),std({map:sleeveTex(t,i+3),roughness:.6}));m.position.z=.012;g.add(m);
    addItem('apsleeve'+i,g,{kind:'apsleeve',track:ti,title:t,meta:''});});
  // dresser, pastels, the bulb on a cord
  box(1.7,.85,.5,std({color:'#151414',roughness:.55}),[-1.3,.425,AZ0+.27]);
  for(let i=0;i<3;i++)box(1.6,.005,.01,std({color:'#2a2a2a'}),[-1.3,.22+i*.22,AZ0+.525]);
  [-1.85,-1.55,-1.0,-.7].forEach(px=>box(.05,.02,.02,std({color:'#b8925a',metalness:.6,roughness:.3}),[px,.5,AZ0+.535]));
  const pc=cnv(256,96),px_=pc.getContext('2d');const pcol=['#f0c419','#d9541e','#b8231c','#e86aa8','#3a6fd8','#1f8a5a','#9b2f8f','#f2ece0','#151311','#7fc8e8'];for(let i=0;i<20;i++){px_.fillStyle=pcol[i%10];px_.fillRect(8+i*12,10+(i%2)*40,10,36);}
  const pb=box(.5,.05,.2,[std({color:'#d8d2c4'}),std({color:'#d8d2c4'}),std({map:tex(pc)}),std({color:'#d8d2c4'}),std({color:'#d8d2c4'}),std({color:'#d8d2c4'})],[-1.55,.875,AZ0+.3]);
  const am=new THREE.Group();am.position.set(-.72,.85,AZ0+.3);am.rotation.y=-.25;scene.add(am);
  box(.34,.08,.24,std({color:'#1a1a1c',roughness:.5}),[0,.04,0],am);box(.12,.02,.08,std({color:'#2a2a2c'}),[-.08,.09,.02],am);
  APS.led=new THREE.Mesh(new THREE.SphereGeometry(.014,10,8),new THREE.MeshBasicMaterial({color:'#ff2a1a'}));APS.led.position.set(.1,.085,.08);am.add(APS.led);
  const amc=cnv(128,40),amx=amc.getContext('2d');amx.fillStyle='#0a0606';amx.fillRect(0,0,128,40);amx.fillStyle='#ff3a24';amx.font='bold 28px "IBM Plex Mono",monospace';amx.fillText('01',40,30);
  const amd=new THREE.Mesh(new THREE.PlaneGeometry(.08,.025),new THREE.MeshBasicMaterial({map:tex(amc)}));amd.position.set(.08,.081,.04);amd.rotation.x=-Math.PI/2;am.add(amd);
  addItem('apvm',am,{kind:'apvm',title:'',meta:''});
  box(.006,1.0,.006,std({color:'#111'}),[-1.2,h-.5,AZ0+1.1]);
  const bulbM=std({color:'#fff1d0',emissive:'#ffcf7a',emissiveIntensity:2,transparent:true,opacity:.9});const bulb=new THREE.Mesh(new THREE.SphereGeometry(.09,20,16),bulbM);bulb.position.set(-1.2,h-1.05,AZ0+1.1);scene.add(bulb);
  const shade=new THREE.Mesh(new THREE.CylinderGeometry(.07,.24,.24,32,1,true),std({color:'#151414',roughness:.5,metalness:.3,side:THREE.DoubleSide}));shade.position.set(-1.2,h-.98,AZ0+1.1);scene.add(shade);
  const shIn=new THREE.Mesh(new THREE.CylinderGeometry(.068,.236,.235,32,1,true),std({color:'#f3e3c0',emissive:'#ffcf7a',emissiveIntensity:.35,side:THREE.BackSide}));shIn.position.copy(shade.position);scene.add(shIn);shIn.userData.key='aplamp';pickables.push(shIn);
  bulb.scale.setScalar(.7);shade.userData.key='aplamp';
  addItem('aplamp',bulb,{kind:'aplamp',title:'',meta:''});pickables.push(shade);
  APS.lampSet=on=>{APS.lampOn=on;APS.lamp.intensity=on?9:0;bulbM.emissiveIntensity=on?2:.05;bulbM.color.set(on?'#fff1d0':'#5a5040');};
  // the face, leaning on the wall behind the dresser
  const fg=new THREE.Group();fg.position.set(-1.45,.85+.78,AZ0+.09);fg.rotation.x=-.06;scene.add(fg);
  const fm=new THREE.Mesh(new THREE.PlaneGeometry(1.18,1.55),std({map:new THREE.TextureLoader().load('art/ap-face.jpg',t=>{t.colorSpace=THREE.SRGBColorSpace;}),roughness:.85}));fg.add(fm);
  box(1.18,1.55,.03,std({color:'#c9a77a'}),[0,0,-.02],fg);
  addItem('apface',fg,{kind:'apface',title:'',meta:''});
  // brick side: TV on a glass stand, records under it, monitors, the sampler, a synth on the wall
  const tvx=2.05;
  const glass=std({color:'#9fb6b8',transparent:true,opacity:.22,roughness:.1,metalness:.2});box(1.9,.62,.55,glass,[tvx,.31,AZ0+.32]);
  const sc=cnv(1024,200),sx=sc.getContext('2d');const sr=mulberry(5);for(let i=0;i<120;i++){const s0=sr();sx.fillStyle=`hsl(${(sr()*360)|0},${30+s0*40|0}%,${25+s0*45|0}%)`;sx.fillRect(i*8.5,8+sr()*12,7,180);}
  const crateM=std({map:tex(sc),roughness:.8});const crate=new THREE.Group();crate.position.set(tvx,0,AZ0+.32);scene.add(crate);
  [tvx-.45,tvx+.45].forEach(px=>{const m=new THREE.Mesh(new THREE.BoxGeometry(.85,.5,.42),[crateM,crateM,std({color:'#2a2522'}),crateM,crateM,crateM]);m.position.set(px-tvx,.27,0);crate.add(m);});
  addItem('apcrate',crate,{kind:'apcrate',title:'The crate',meta:'Unreleased. Pick one and let it play.',pose:{pos:new THREE.Vector3(tvx-.4,1.3,AZ0+2.2),look:new THREE.Vector3(tvx,.5,AZ0+.3)}});
  box(1.6,.95,.05,std({color:'#0a0a0b',roughness:.4}),[tvx,.62+.5,AZ0+.2]);
  const tc=cnv(800,460),tx=tc.getContext('2d');const drawTV=on=>{if(!on){tx.fillStyle='#050506';tx.fillRect(0,0,800,460);return;}
    const g=tx.createLinearGradient(0,0,0,460);g.addColorStop(0,'#1b1fd0');g.addColorStop(1,'#3a3ef0');tx.fillStyle=g;tx.fillRect(0,0,800,460);
    const tr=mulberry(9);for(let i=0;i<40;i++){const bw=14+tr()*40,bh=40+tr()*150;tx.fillStyle=`rgba(20,20,${90+tr()*60|0},.8)`;tx.fillRect(i*20,170-bh,bw,bh);}
    tx.fillStyle='rgba(30,25,120,.9)';tx.fillRect(0,250,800,210);
    for(let i=0;i<6;i++){const bx=30+i*130;tx.fillStyle=['#4b3db0','#5a49c8','#3d3296'][i%3];tx.fillRect(bx,280,110,150);for(let k=0;k<6;k++){tx.fillStyle=tr()<.5?'#ffd27a':'#8f84ff';tx.fillRect(bx+12+(k%3)*32,300+Math.floor(k/3)*50,20,30);}}
    tx.fillStyle='#ffe9a0';tx.font='bold 28px "IBM Plex Mono",monospace';tx.fillText('955 TV',640,440);};drawTV(true);
  APS.tvT=tex(tc);const scr=new THREE.Mesh(new THREE.PlaneGeometry(1.5,.86),new THREE.MeshBasicMaterial({map:APS.tvT}));scr.position.set(tvx,1.12,AZ0+.23);scene.add(scr);
  addItem('aptv',scr,{kind:'aptv',title:'Channel 955',meta:'Always on.',pose:{pos:new THREE.Vector3(1.6,1.25,AZ0+2.6),look:new THREE.Vector3(2.05,1.05,AZ0)}});
  const tvL=new THREE.PointLight('#5060ff',2.2,3.5,2);/*TVL*/tvL.position.set(tvx,1.1,AZ0+.8);scene.add(tvL);
  APS.tv={set(on){APS.tvOn=on;drawTV(on);APS.tvT.needsUpdate=true;tvL.intensity=on?2.2:0;}};
  const krk=px=>{box(.26,.36,.28,std({color:'#121212',roughness:.5}),[px,.62+.18,AZ0+.3]);const cone=new THREE.Mesh(new THREE.CircleGeometry(.085,28),std({color:'#f0c419',roughness:.4}));cone.position.set(px,.62+.14,AZ0+.445);scene.add(cone);};
  krk(tvx-.95+.02);krk(tvx+.95-.02);
  box(.34,.04,.26,std({color:'#1d1d1f'}),[tvx-.4,.64,AZ0+.42]);
  const synth=new THREE.Group();synth.position.set(2.95,2.3,AZ0+.04);synth.scale.set(1.4,1.4,1.4);scene.add(synth);
  box(.32,.9,.06,std({color:'#cfcfcf',metalness:.3,roughness:.4}),[0,0,0],synth);
  for(let i=0;i<10;i++){box(.04,.12,.012,std({color:'#fafafa'}),[-.13+i*.029,-.38,.035],synth);}
  for(let i=0;i<6;i++){const k=new THREE.Mesh(new THREE.CylinderGeometry(.02,.02,.02,12),std({color:'#151515'}));k.rotation.x=Math.PI/2;k.position.set(-.09+(i%3)*.09,.15+Math.floor(i/3)*.12,.04);synth.add(k);}
  addItem('apsynth',synth,{kind:'apsynth',title:'',meta:''});
  const sk=new THREE.Mesh(new THREE.SphereGeometry(.11,16,14),std({color:'#151515',roughness:.6}));sk.scale.set(1,1.1,1);sk.position.set(1.05,1.73,AZ0+.14);scene.add(sk);box(.5,.04,.24,std({color:'#3a2a1c'}),[1.05,1.6,AZ0+.12]);
  // right wall: window on the Bronx, whiteboard
  const wc=cnv(512,512),wx=wc.getContext('2d');const hr=new Date().getHours(),night=hr<7||hr>=18;
  const sky=wx.createLinearGradient(0,0,0,512);sky.addColorStop(0,night?'#0b1030':'#9cc4e8');sky.addColorStop(1,night?'#2a2050':'#f3d8b0');wx.fillStyle=sky;wx.fillRect(0,0,512,512);
  [[40,110,170],[250,70,200]].forEach(([bx,bt,bw])=>{wx.fillStyle=night?'#3a1d16':'#9c4a34';wx.fillRect(bx,bt,bw,512-bt);for(let y=bt+14;y<500;y+=26)for(let X=bx+12;X<bx+bw-16;X+=26){wx.fillStyle=night?(Math.random()<.35?'#ffd27a':'#1a1320'):'#2c3035';wx.fillRect(X,y,14,14);}});
  for(let y=0;y<512;y+=26){wx.fillStyle='rgba(245,245,240,.8)';wx.fillRect(0,y,512,5);}
  const win=new THREE.Mesh(new THREE.PlaneGeometry(1.2,1.2),new THREE.MeshBasicMaterial({map:tex(wc)}));win.position.set(AX1-.07,1.75,AZ0+1.5);win.rotation.y=-Math.PI/2;scene.add(win);addItem('apwin',win,{kind:'apwin',title:'',meta:''});
  box(.06,1.32,1.32,std({color:'#efece6'}),[AX1-.01,1.75,AZ0+1.5]);box(.02,1.22,.06,std({color:'#efece6'}),[AX1-.08,1.75,AZ0+1.5]);
  const bc=cnv(720,520),bx=bc.getContext('2d');bx.fillStyle='#fbfbf8';bx.fillRect(0,0,720,520);bx.strokeStyle='#bbb';bx.lineWidth=10;bx.strokeRect(0,0,720,520);
  bx.fillStyle='#1d2a6b';bx.font='34px "Permanent Marker",cursive';bx.fillText('TO DO',40,70);bx.font='26px "Permanent Marker",cursive';
  ['finish ch. 2','new board (burn it)','3 verses before bed','call the gallery back','sleep?? lol'].forEach((t,i)=>{bx.fillStyle=i===4?'#b8231c':'#1d2a6b';bx.fillText('- '+t,50,130+i*60);});
  bx.strokeStyle='#1d2a6b';bx.lineWidth=3;bx.beginPath();bx.moveTo(48,128);bx.lineTo(260,118);bx.stroke();
  const wb=new THREE.Mesh(new THREE.PlaneGeometry(1.25,.9),std({map:tex(bc),roughness:.4}));wb.position.set(AX1-.03,1.55,AZ0+3.6);wb.rotation.y=-Math.PI/2;scene.add(wb);
  // left wall: who is Jon, in polaroids
  const pg=new THREE.Group();pg.position.set(AX0+.03,1.65,cz-.2);pg.rotation.y=Math.PI/2;scene.add(pg);
  const tc2=cnv(900,140),tx2=tc2.getContext('2d');scrawl(tx2,'WHO IS JON SWAII?',30,100,84,-.02,'#151311','Permanent Marker',.9);
  const tm=new THREE.Mesh(new THREE.PlaneGeometry(2.1,.33),new THREE.MeshBasicMaterial({map:tex(tc2),transparent:true}));tm.position.set(0,.72,0);pg.add(tm);
  const shots=[['the Bronx','#3a1d16'],['Italy, 2 yrs','#2a6f9b'],['PS 93','#b8925a'],['86th St','#4a4a4a'],['Albany','#6d8aa8'],['Florida','#e3a33a'],['the mic','#151311']];
  shots.forEach(([cap,col],i)=>{const c=cnv(300,360),x=c.getContext('2d');const r=mulberry(i+30);x.fillStyle='#f7f4ec';x.fillRect(0,0,300,360);
    x.fillStyle=col;x.fillRect(18,18,264,250);for(let k=0;k<5;k++){x.fillStyle=`rgba(255,255,255,${r()*.25})`;x.fillRect(18+r()*240,18+r()*220,10+r()*60,10+r()*80);}
    x.fillStyle='rgba(0,0,0,.25)';x.fillRect(18,18,264,250);x.fillStyle='rgba(255,240,200,.15)';x.fillRect(18,18,264,250);
    scrawl(x,cap,26,330,34,0,'#151311','Permanent Marker',.9);
    const m=new THREE.Mesh(new THREE.PlaneGeometry(.38,.456),std({map:tex(c),roughness:.8}));m.position.set(-1.05+i*.35,(i%2?-.12:.14)+(r()-.5)*.06,.005+i*.001);m.rotation.z=(r()-.5)*.22;pg.add(m);});
  addItem('apbio',pg,{kind:'apbio',title:'Who is Jon Swaii?',meta:'Born in the Bronx.',pose:{pos:new THREE.Vector3(AX0+3.4,1.75,cz-.2),look:new THREE.Vector3(AX0,1.75,cz-.2)}});
  // the floor: rug, bean bag, chair, light stand, the manuscript on a milk crate
  const rug=new THREE.Mesh(new THREE.PlaneGeometry(3.2,2.4),std({map:apRugTex(),roughness:1,color:'#ffffff'}));rug.rotation.x=-Math.PI/2;rug.position.set(.2,.005,cz-.3);rug.receiveShadow=true;scene.add(rug);
  const wood=std({color:'#6b4a30',roughness:.7});
  // the easel, a sheet over what I'm working on
  const ez=new THREE.Group();ez.position.set(.3,0,AZ0+1.35);ez.rotation.y=.12;scene.add(ez);
  [[-.32,.08],[.32,.08]].forEach(([px,rz])=>{const l=box(.04,1.9,.04,wood,[px,.95,0],ez);l.rotation.z=px<0?-rz:rz;});const bl_=box(.04,1.8,.04,wood,[0,.9,-.4],ez);bl_.rotation.x=-.22;
  box(.8,.04,.1,wood,[0,.62,.05],ez);
  const wt=new THREE.TextureLoader().load('art/ap-wip.jpg',t=>{t.colorSpace=THREE.SRGBColorSpace;});const wm=new THREE.Mesh(new THREE.PlaneGeometry(.6,1.2),std({map:wt,roughness:.85}));wm.position.set(0,1.25,.08);ez.add(wm);
  const shc=cnv(256,512),shx=shc.getContext('2d');shx.fillStyle='#efeae0';shx.fillRect(0,0,256,512);for(let i=0;i<14;i++){shx.strokeStyle='rgba(120,110,95,.25)';shx.lineWidth=3;shx.beginPath();shx.moveTo(Math.random()*256,0);shx.quadraticCurveTo(Math.random()*256,256,Math.random()*256,512);shx.stroke();}
  for(let i=0;i<6;i++){shx.fillStyle=['rgba(217,84,30,.5)','rgba(20,20,20,.4)','rgba(240,200,40,.5)'][i%3];shx.beginPath();shx.arc(Math.random()*256,Math.random()*512,3+Math.random()*6,0,7);shx.fill();}
  APS.sheet=new THREE.Mesh(new THREE.BoxGeometry(.72,1.36,.03),std({map:tex(shc),roughness:1}));APS.sheet.position.set(0,1.27,.11);ez.add(APS.sheet);APS.sheetOn=true;
  addItem('apeasel',ez,{kind:'apeasel',title:'On the easel',meta:'Not done yet.',pose:{pos:new THREE.Vector3(.4,1.35,AZ0+3.2),look:new THREE.Vector3(.3,1.2,AZ0+1.3)}});
  // desk under the polaroids: the manuscript and a sketchbook
  const dk=new THREE.Group();dk.position.set(AX0+.35,0,cz-.2);scene.add(dk);
  box(.6,.04,1.5,wood,[0,.76,0],dk);[[-.25,-.68],[.25,-.68],[-.25,.68],[.25,.68]].forEach(([a,b])=>box(.04,.74,.04,std({color:'#151515'}),[a,.37,b],dk));
  const cc=cnv(512,700),cx2=cc.getContext('2d');cx2.fillStyle='#151311';cx2.fillRect(0,0,512,700);
  cx2.fillStyle='#f2ece0';cx2.font='bold 64px "Archivo Black",Inter,sans-serif';cx2.textAlign='center';cx2.fillText('THE',256,170);cx2.fillText('REMARKABLE',256,250);cx2.fillText('NOBODY',256,330);
  cx2.font='28px "IBM Plex Mono",monospace';cx2.fillText('a novel',256,400);cx2.fillStyle='#d9541e';cx2.fillRect(176,450,160,6);cx2.fillStyle='#f2ece0';cx2.font='30px "Permanent Marker",cursive';cx2.fillText('Jon Swaii',256,620);
  const bookM=std({map:tex(cc),roughness:.7});const book=new THREE.Mesh(new THREE.BoxGeometry(.3,.06,.4),[std({color:'#efe9dc'}),std({color:'#efe9dc'}),bookM,std({color:'#151311'}),std({color:'#efe9dc'}),std({color:'#efe9dc'})]);
  book.position.set(AX0+.35,.81,cz+.35);book.rotation.y=Math.PI/2+.15;scene.add(book);
  addItem('apbook',book,{kind:'apbook',title:'The Remarkable Nobody',meta:'Chapter 1. Why am I here?',pose:{pos:new THREE.Vector3(AX0+1.7,1.55,cz+.5),look:new THREE.Vector3(AX0+.35,.8,cz+.3)}});
  // sketchbook: tap to flip
  const skc=cnv(600,420),skx=skc.getContext('2d');APS.skTex=tex(skc);APS.skPage=0;
  APS.drawSketch=n=>{const r=mulberry(n*7+3);skx.fillStyle='#f4efe2';skx.fillRect(0,0,600,420);skx.fillStyle='#d8d0bc';skx.fillRect(298,0,4,420);
    if(n<3){for(let side=0;side<2;side++){const ox=side*300+150,oy=210;skx.strokeStyle='rgba(30,40,110,.85)';skx.lineWidth=1.4;
        for(let k=0;k<90;k++){const a=r()*Math.PI*2,rr=70+r()*20;skx.beginPath();skx.moveTo(ox+Math.cos(a)*rr*.75,oy+Math.sin(a)*rr);skx.lineTo(ox+Math.cos(a+.25)*rr*.78,oy+Math.sin(a+.25)*rr*1.02);skx.stroke();}
        skx.beginPath();skx.ellipse(ox-24,oy-14,14,7,0,0,7);skx.ellipse(ox+24,oy-14,14,7,0,0,7);skx.stroke();skx.beginPath();skx.moveTo(ox,oy-6);skx.lineTo(ox-6,oy+20);skx.lineTo(ox+6,oy+22);skx.stroke();
        skx.beginPath();skx.moveTo(ox-26,oy+40);skx.quadraticCurveTo(ox,oy+(r()<.5?50:30),ox+26,oy+40);skx.stroke();if(r()<.6){skx.beginPath();skx.ellipse(ox,oy-40,8,4,0,0,7);skx.stroke();}}}
    else{skx.fillStyle='#1d2a6b';skx.font='30px "Permanent Marker",cursive';skx.fillText('the finished ones',330,190);skx.fillText('are downstairs →',330,235);skx.font='22px "Permanent Marker",cursive';skx.fillText('(floor 2)',330,280);}
    APS.skTex.needsUpdate=true;};APS.drawSketch(0);
  const sk_=new THREE.Mesh(new THREE.PlaneGeometry(.5,.35),std({map:APS.skTex,roughness:.9}));sk_.rotation.x=-Math.PI/2;sk_.rotation.z=Math.PI/2-.1;sk_.position.set(AX0+.35,.785,cz-.45);scene.add(sk_);
  addItem('apsketch',sk_,{kind:'apsketch',title:'',meta:''});
  // garment rack: one hoodie under plastic
  const gr=new THREE.Group();gr.position.set(AX1-.42,0,AZ1-1.45);gr.rotation.y=-Math.PI/2;scene.add(gr);const mt=std({color:'#b8bcc0',metalness:.8,roughness:.3});
  box(1.1,.025,.025,mt,[0,1.75,0],gr);box(.025,1.75,.025,mt,[-.55,.875,0],gr);box(.025,1.75,.025,mt,[.55,.875,0],gr);box(.4,.025,.4,mt,[-.55,.01,0],gr);box(.4,.025,.4,mt,[.55,.01,0],gr);
  const hc=cnv(400,480),hx=hc.getContext('2d');hx.fillStyle='#141414';hx.fillRect(0,0,400,480);hx.fillStyle='#f2ece0';hx.font='bold 64px "Archivo Black",Inter,sans-serif';hx.textAlign='center';hx.fillText('NOBODY',200,220);
  hx.fillStyle='#d9541e';hx.fillRect(140,250,120,5);
  const hd=new THREE.Group();hd.position.set(.1,1.2,0);gr.add(hd);
  const hm=std({map:tex(hc),roughness:.95}),hb=std({color:'#141414',roughness:.95});
  const torso=new THREE.Mesh(new THREE.BoxGeometry(.55,.7,.14),[hb,hb,hb,hb,hm,hb]);hd.add(torso);
  [[-.36,.2],[.36,-.2]].forEach(([px,rz])=>{const sl=box(.14,.62,.12,hb,[px,-.02,0],hd);sl.rotation.z=rz;});
  const hood=new THREE.Mesh(new THREE.SphereGeometry(.15,14,10),hb);hood.scale.set(1,.7,.8);hood.position.set(0,.4,-.02);hd.add(hood);
  box(.02,.15,.02,mt,[0,.47,0],hd);
  const bag=new THREE.Mesh(new THREE.BoxGeometry(.95,1.0,.3),std({color:'#ffffff',transparent:true,opacity:.18,roughness:.1,metalness:.1}));bag.position.set(.1,1.17,0);gr.add(bag);
  addItem('aprack',gr,{kind:'aprack',title:'',meta:''});
  printCrate('pbap',[AX1-.45,0,AZ1-.5],-Math.PI/2,true);
  // plants, so it reads lived in
  const plant=(px,pz,tall)=>{const g=new THREE.Group();g.position.set(px,0,pz);scene.add(g);const pr=mulberry(px*100|0);
    const pot=new THREE.Mesh(new THREE.CylinderGeometry(.17,.13,.34,24),std({color:'#e9e4da',roughness:.6}));pot.position.y=.17;g.add(pot);
    const leaf=std({color:'#3f6b3a',roughness:.7}),leaf2=std({color:'#557f45',roughness:.7});
    for(let i=0;i<(tall?16:9);i++){const l=new THREE.Mesh(new THREE.SphereGeometry(.09,12,8),i%2?leaf:leaf2);const a=pr()*6.28,rr=.04+pr()*.14,yy=.4+pr()*(tall?1.0:.45);l.scale.set(1,.35+pr()*.3,2.1);l.position.set(Math.cos(a)*rr,yy,Math.sin(a)*rr);l.rotation.set(pr()-.5,a,(pr()-.5)*.8);g.add(l);}
    if(tall){const st=box(.02,1.1,.02,std({color:'#4b3a26'}),[0,.85,0],g);}};
  plant(AX1-.3,AZ0+.45,true);plant(AX0+.35,AZ0+.4,false);
  // mic stand with a note
  const ms=new THREE.Group();ms.position.set(-2.2,0,AZ0+2.3);scene.add(ms);const blk=std({color:'#111',metalness:.5,roughness:.4});
  box(.03,1.45,.03,blk,[0,.72,0],ms);box(.35,.02,.35,blk,[0,.01,0],ms);const boom=box(.02,.02,.45,blk,[0,1.45,.18],ms);
  const mic=new THREE.Mesh(new THREE.CylinderGeometry(.03,.025,.16,14),std({color:'#2a2a2c',metalness:.6,roughness:.35}));mic.rotation.x=Math.PI/2.4;mic.position.set(0,1.48,.42);ms.add(mic);
  const gril=new THREE.Mesh(new THREE.SphereGeometry(.036,14,10),std({color:'#9a9da1',metalness:.8,roughness:.4}));gril.position.set(0,1.52,.49);ms.add(gril);
  const nc2=cnv(200,200),nx2=nc2.getContext('2d');nx2.fillStyle='#f6e36a';nx2.fillRect(0,0,200,200);nx2.fillStyle='#1d2a6b';nx2.font='38px "Permanent Marker",cursive';nx2.fillText('your',40,90);nx2.fillText('turn.',40,145);
  const nt2=new THREE.Mesh(new THREE.PlaneGeometry(.14,.14),std({map:tex(nc2),roughness:1}));nt2.position.set(0,1.05,.025);nt2.rotation.z=.08;ms.add(nt2);
  addItem('apmic',ms,{kind:'apmic',title:'',meta:''});
  // the room itself, as a view
  const rg=new THREE.Group();rg.position.set(cx,1.5,AZ0);scene.add(rg);
  addItem('apt',rg,{kind:'apt',title:'Jon’s apartment',meta:'Floor 6. Make yourself at home.',pose:APPOSE});
}
APS.vm=null;APS.vmPlay=function(){if(!APS.vm){APS.vm=new Audio('music/voicemail.mp3');APS.vm.onended=()=>{APS.vmOn=false;};APS.vm.onerror=()=>{APS.vmMissing=true;};}
  if(APS.vmOn){APS.vm.pause();APS.vmOn=false;return;}
  const c=SND.ctx;if(c&&SND.out){const t=c.currentTime,o=c.createOscillator(),gn=c.createGain();o.frequency.value=1000;gn.gain.setValueAtTime(.12,t);gn.gain.setValueAtTime(0,t+.35);o.connect(gn).connect(SND.out);o.start(t);o.stop(t+.4);}
  if(APS.vmMissing){apToast('No new messages. Check back.');return;}
  if(!au.paused)au.pause();DM.stop();apToast('1 new message.');setTimeout(()=>{APS.vm.currentTime=0;APS.vm.play().then(()=>{APS.vmOn=true;}).catch(()=>{apToast('No new messages. Check back.');});},500);};
function apAct(kind,it){
  if(kind==='apneon'){APS.neon.set(!APS.neonOn);apToast(APS.neonOn?'There it is.':'Lights low.');return true;}
  if(kind==='aplamp'){APS.lampSet(!APS.lampOn);return true;}
  if(kind==='apface'){apToast('It’s downstairs.');setTimeout(()=>ELV.open(['2','u4']),600);return true;}
  if(kind==='apsynth'){const c=SND.ctx;if(c&&SND.out){const t=c.currentTime;[0,3,7,10,12,15].forEach((s,i)=>{const o=c.createOscillator(),g=c.createGain(),f=c.createBiquadFilter();o.type='sawtooth';o.frequency.value=110*Math.pow(2,(s+(Math.random()<.5?0:12))/12);f.type='lowpass';f.frequency.value=1400;
      g.gain.setValueAtTime(0,t+i*.11);g.gain.linearRampToValueAtTime(.08,t+i*.11+.02);g.gain.exponentialRampToValueAtTime(.001,t+i*.11+.5);o.connect(f).connect(g).connect(SND.out);o.start(t+i*.11);o.stop(t+i*.11+.55);});}
    apToast('Ooh.');return true;}
  if(kind==='apvm'){APS.vmPlay();return true;}
  if(kind==='apsketch'){APS.skPage++;if(APS.skPage>3){APS.skPage=0;ELV.open(['2']);}else{APS.drawSketch(APS.skPage);apToast(APS.skPage===3?'Tap again to go see them.':'Page '+(APS.skPage+1)+'.');}return true;}
  if(kind==='aprack'){apToast('It’s on 5.');setTimeout(()=>ELV.open(['5']),700);return true;}
  if(kind==='apmic'){apToast('Your turn.');setTimeout(()=>ELV.open(['3','mic']),600);return true;}
  if(kind==='apwin'){apToast('See you outside.');setTimeout(()=>{SNAP=true;show('lobby');setTimeout(()=>back(),60);},600);return true;}
  if(kind==='apsleeve'){play(it.track);show('apcrate');return true;}
  return false;}
function apTick(t){if(!INAP(cur)||!APS.led)return;APS.led.visible=APS.vmOn?true:(Math.floor(t/600)%2===0);
  if(APS.pull){const s=APS.sheet;s.position.y-=.035;s.rotation.x+=.02;s.position.z+=.012;if(s.position.y<.2){s.visible=false;APS.pull=false;}}}
function apUI(k){
  if(k==='apeasel'&&APS.sheetOn){APS.sheetOn=false;APS.pull=true;}
  {const gs=$('#apgostudio');if(gs)gs.hidden=!INAP(k);}
  if(k==='apbio'){const el=$('#apbiotext');if(el&&!el.childElementCount)(SITE.bio||[]).forEach(p=>{const e=document.createElement('p');e.textContent=p;el.appendChild(e);});}
  if(k==='apbook'){const el=$('#apbooktext');const B=SITE.book;if(el&&B&&!el.childElementCount){B.chapters.forEach(ch=>{const h=document.createElement('h3');h.textContent=ch.n+'. '+ch.title;el.appendChild(h);
      ch.paras.forEach(p=>{const e=document.createElement('p');if(/^\*[^*]+\*$/.test(p)){e.className='sfx';e.textContent=p.replace(/\*/g,'');}else e.textContent=p.replace(/\*\*/g,'');el.appendChild(e);});});
    $('#apnext').textContent=B.next||'';}
    try{const s=+localStorage.getItem('swaii-bookpos')||0;const box_=$('#panel');setTimeout(()=>{if(s)el.scrollIntoView&&0;},50);}catch(e){}
    TRACK.add('book','open');}}

/* ---------------------------------------------------------- boot */
async function boot(){
  try{await Promise.race([Promise.all(['Permanent Marker','Reenie Beanie','Archivo Black','IBM Plex Mono'].map(f=>document.fonts.load(`40px "${f}"`))),new Promise(r=>setTimeout(r,2500))]);}catch(e){}
  // build piece by piece: if one part breaks on some phone, the rest still opens
  const steps=[()=>{buildRoom();lights();finishSafely('gal');},
    ()=>hang('u1','art/07.jpg',1.68,2.24,[-2.75,1.85,ROOM.z0+.005],0,'plywood',{title:'The Belt or the Whip, I\u2019m Numb Either Way',meta:''}),
    ()=>hang('u2','art/08.jpg',1.68,2.24,[3.45,1.85,ROOM.z0+.005],0,'plywood',{title:'Grandma Taught Me Which Words Get You Killed',meta:''}),
    ()=>{hang('u4','art/10.jpg',1.68,2.24,[ROOM.x1-.005,1.85,-2.4],-Math.PI/2,'plywood',{title:'I Fed It Once and Now It Lives Here',meta:''});},
    ()=>{hang('u5','art/11.jpg',1.68,2.24,[ROOM.x1-.005,1.85,1.2],-Math.PI/2,'plywood',{title:'Medusa We Love U',meta:''});},
    ()=>{hang('u6','art/12.jpg',1.68,2.24,[ROOM.x0+.005,1.85,-1.0],Math.PI/2,'plywood',{title:'Everybody\u2019s Happy in the Abyss',meta:''});},
    ()=>hang('u3','art/09.jpg',1.68,2.24,[.35,1.85,ROOM.z0+.005],0,'plywood',{title:'I Ain\u2019t as Dumb as You Thought',meta:''}),
    ()=>hang('u7','art/13.svg?v=art15',1.68,2.24,[ROOM.x0+.005,1.85,-4.8],Math.PI/2,'plywood',{title:'Work Fucking Harder',meta:''}),
    ()=>hang('u8','art/14.jpg?v=art16',1.68,2.24,[ROOM.x1-.005,1.85,-6.6],-Math.PI/2,'plywood',{title:'One Eyed Joe and the Burnt Cork',meta:''}),
    ()=>printCrate('pbgal',[-.42,0,-2.1],.3,false,1.6),()=>{listeningRoom();finishSafely('studio');},printRack,signupBoard,()=>FACES.build(),()=>GHOSTS.build()];
  for(const f of steps){try{f();}catch(e){console.error('build step failed',e);}}
  // the doorway into the listening room is itself a way in
  try{scene.updateMatrixWorld(true);setZone('gal');}catch(e){console.error('zones',e);}
  try{resize();}catch(e){}
  camPos.copy(OV.pos).add(new THREE.Vector3(0,0,1.2));camLook.copy(overviewLook());
  $('#scene').classList.add('ready');
  renderer.setAnimationLoop(loop);
  NET.connect();PARTY.check();
}
let last=0;
function loop(t){
  if(document.hidden){last=t;return;}
  if(!ui.scene.classList.contains('in')){if(loop.once){last=t;return;}loop.once=true;}else loop.once=false;
  if(anim){const k=Math.min(1,(t-anim.t0)/anim.ms),e=ease(k);camPos.lerpVectors(anim.p0,anim.p1,e);camLook.lerpVectors(anim.l0,anim.l1,e);if(k>=1){const q=anim.queue||[];anim=null;if(q.length)tweenTo(q[0],1100,q.slice(1));}}
  camera.position.copy(camPos);camera.lookAt(camLook);
  const playing=!au.paused;
  if(record&&playing&&!scratching)record.rotation.y-=0.035*(au.playbackRate||1)*((t-last)/16.7||1);
  if(pvin&&playing&&!scratching){pAng+=0.035*(au.playbackRate||1)*((t-last)/16.7||1);pvin.style.transform=`rotate(${pAng}rad)`;}
  runDrips();
  thTick();lbTick(t);apTick(t);rnTick(t);cfTick(t);
  if(auTick&&INAU(cur))auTick.offset.x=(auTick.offset.x+.0009)%1;
  if(auGavel){if(gavelT>0){gavelT=Math.max(0,gavelT-.06);auGavel.rotation.x=-Math.sin(gavelT*Math.PI)*.9;}}
  if(shakeT>0){shakeT=Math.max(0,shakeT-.05);camera.position.y+=Math.sin(t*.09)*.012*shakeT;}
  if(auLid&&auLid.userData.open)auLid.rotation.x+=(-1.2-auLid.rotation.x)*.05;
  if(meters.length){const b=playing?SND.bass():0;meters.forEach((m,i)=>{const v=playing?Math.min(1,b*2.2+.25*Math.abs(Math.sin(t*.004+i))):0;m.scale.x=.2+v*4;m.material.emissiveIntensity=.2+v*1.6;});}
  if(onAir.mat){const on=playing?1:.3;onAir.mat.opacity+=(on-onAir.mat.opacity)*.08;if(onAir.light)onAir.light.intensity=onAir.mat.opacity*4;}
  if(dawCtx&&t-(drawDAW.t||0)>120&&INROOM(cur)){drawDAW(t);drawDAW.t=t;}
  if(woofers.length){const b=playing?SND.bass():0;woofers.forEach((w,k)=>{w.scale.y=1+b*(k%2?2.5:4);w.position.z=.22+b*.02;});}
  sleeves.forEach((s_,i)=>{if(!s_)return;const k=i===pulled?Math.min(1,(t-pullT)/400):0;const out=i===pulled&&playing?.12*Math.sin(Math.min(1,k)*Math.PI/2):0;s_.position.x=s_.userData.base.x+out;});
  padMeshes.forEach((p_,i)=>{padGlow[i]*=.86;p_.material.emissiveIntensity=padGlow[i]*1.6;});
  if(wheel){wheelKick*=.92;wheel.rotation.z=Math.sin(t*.03)*.12*wheelKick;}
  if(arm){const target=playing?armPlay:armRest;arm.rotation.y+=(target-arm.rotation.y)*.06;}
  if(t-(drawTV.t||0)>70){drawTV(t);drawTV.t=t;if(portCtx)drawPort(t);if(gaugeCtx){depth+=(cur==='deep'?.35:-.2);depth=Math.max(212,Math.min(468,depth));drawGauge(t);}}
  SND.mix(INROOF(cur)||INAU(cur)||INAP(cur)||INROOM(cur)?0:camera.position.distanceTo(RECPOS),cur==='deep');
  FACES.tick(t);GHOSTS.tick(t);if(SANC)SANC.tick(t);
  last=t;renderer.render(scene,camera);
}
addEventListener('resize',resize);
/* door music: plays as you walk in, fades out the moment anything else plays */
const DM={el:$('#dmusic'),g:null,live:false,
  start(){const s=SITE.doorSong;if(!s||!s.file||this.live)return;const el=this.el;el.src=s.file;el.volume=1;
    try{if(SND.ctx&&SND.out&&!this.g){const src=SND.ctx.createMediaElementSource(el);this.g=SND.ctx.createGain();src.connect(this.g).connect(SND.out);}
      if(this.g){const t=SND.ctx.currentTime;this.g.gain.cancelScheduledValues(t);this.g.gain.setValueAtTime(0,t);this.g.gain.linearRampToValueAtTime(s.volume||.6,t+3);}}catch(e){}
    this.live=true;el.play().catch(()=>{this.live=false;});TRACK.once('door_song',s.title||'');},
  stop(){if(!this.live)return;this.live=false;const el=this.el;
    if(this.g&&SND.ctx){const t=SND.ctx.currentTime;this.g.gain.cancelScheduledValues(t);this.g.gain.setValueAtTime(this.g.gain.value,t);this.g.gain.linearRampToValueAtTime(0,t+1.2);setTimeout(()=>el.pause(),1300);}else el.pause();}};
document.addEventListener('play',e=>{if(e.target!==DM.el)DM.stop();},true);
window.enterGallery=function(){SND.start();setTimeout(()=>DM.start(),600);TRACK.once('enter','door');yaw=0;pitch=0;
  SNAP=true;show('lobby');$('#elbtn').hidden=false;camPos.z+=2.4;camera.position.copy(camPos);tweenTo({pos:LBPOSE.pos,look:LBPOSE.look.clone().setY(innerWidth<700?1.42:1.62)},1700);};
{const f=$('#auform');if(f)f.addEventListener('submit',e=>AUC.bid(e));try{const t=localStorage.getItem('swaii-bidtag'),c=localStorage.getItem('swaii-bidc');if(t)$('#autagin').value=t;if(c)$('#aucontact').value=c;}catch(_){}
  const nl=$('#aunl');if(nl)nl.onclick=()=>show('signup');{const tp=$('#thplay');if(tp)tp.onclick=()=>THV.playing?thStop():thPlay();const tt=$('#thtick');if(tt)tt.onclick=()=>ticket();
    const ts=$('#tixsave');if(ts)ts.onclick=()=>{const a=document.createElement('a');a.download='jon-swaii-ticket.png';a.href=$('#tixc').toDataURL('image/png');a.click();};}const bf=$('#aubookf');if(bf)bf.addEventListener('submit',e=>AUX.sign(e));const pl=$('#aupill');if(pl)pl.onclick=()=>show('auction');}
window.__swaii={FACES,PARTY,PHONE,AUC};window.__inq=(p,k)=>INQ.open(p,k);
window.__rn={go:id=>rnGo(id),flip:d=>rnFlip(d),open:()=>rnOpenCur()};
window.galleryDeep=function(k){if(k==='lobby')return;if(k==='gallery'){setTimeout(()=>{if(ui.scene.classList.contains('in')&&cur==='lobby'&&!ELV.open_)goFloor('2');},1500);return;}if(ITEMS[k]||INROOF(k)||INCF(k)||INLB(k)||INAU(k)||INTH(k)||INAP(k)||INRN(k))setTimeout(()=>show(k),1500);};
ELV.bind();BOOTH.bind();
{const a=$('#gallery-browse'),b=$('#gallery-prints');if(a)a.onclick=()=>show(ORDER.find(k=>ITEMS[k]&&ITEMS[k].kind==='art')||'u1');if(b)b.onclick=()=>{if(!window.PSHOP||!PSHOP.open())show('prints');};}
{const b=(id,f)=>{const e=$('#'+id);if(e)e.onclick=f;};b('aptvbig',()=>ELV.open(['4']));b('aptvoff',()=>{APS.tv.set(!APS.tvOn);$('#aptvoff').textContent=APS.tvOn?'Turn it off':'Turn it on';});b('apezauc',()=>ELV.open(['PH']));b('apezlist',()=>ELV.open(['2','signup']));b('apgostudio',()=>ELV.open(['3']));b('apgobio',()=>show('apbio'));b('ap-roof',()=>ELV.open(['R']));b('apgobook',()=>show('apbook'));b('apgocrate',()=>show('apcrate'));b('apbio2book',()=>show('apbook'));b('apch2',()=>ELV.open(['2','signup']));}
try{
 expansion=installExpansion({$,site:SITE,tracks,audio:au,show:k=>{if(k==='gallery')goFloor('2');else show(k);},go:goFloor,signup:()=>show('signup'),auction:AUC,cases:CC,track:TRACK,play,currentTrack:()=>ct,start:()=>SND.start(),bins:()=>SND.bins,eq:(b,v)=>{if(SND.eq?.[b])SND.eq[b].gain.setTargetAtTime(v,SND.ctx.currentTime,.035);},stemContext:()=>{SND.start();return SND.ctx;},stemOut:()=>SND.out,stopRoomAudio:()=>{DM.stop();if(THV.playing)thStop();}});
}catch(e){console.error('Resident expansion',e);}
boot();
