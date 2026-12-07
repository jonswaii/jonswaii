// JON SWAII — the inside of his head. A loft gallery in real 3D.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const $ = (s) => document.querySelector(s);
const SITE = window.SITE || {};
const rnd = mulberry(7);
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const R = (a,b)=>a+(b-a)*rnd();
const PAL = {orange:'#d9541e',gold:'#c9a227',purple:'#5b3a7a',pink:'#e58aa6',blue:'#2a3fb8',black:'#151311',red:'#b8231c',green:'#6f8f5a'};

// his words, scrawled around the room
const LINES = ['the words are the paintbrush','I forgot to live','I’m so afraid to die','nobody was here','know yourself. get free.',
  'earned freedom over comfortable captivity','remarkable nobody','let the drugs kill me','who taught you to be quiet?','still here'];

/* ---------------------------------------------------------- textures */
const PX = 200; // pixels per metre on walls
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
  // name over the turntable, brushed in black, dripping
  x.save();x.font=`${PX*.95}px "Archivo Black"`;x.textAlign='center';x.fillStyle=PAL.black;x.globalAlpha=.92;x.fillText('JON SWAII',w/2,PX*1.55);x.restore();
  for(let i=0;i<9;i++)drip(x,w/2+R(-PX*2.6,PX*2.6),PX*1.55-R(0,20),'rgba(21,19,17,.88)',R(30,160),R(4,9));
  scrawl(x,'the remarkable nobody',w/2-PX*1.2,PX*1.95,PX*.2,-.02,PAL.blue,'Reenie Beanie');
  // top-left corner: a huge ghost face, orange smear, drips off the ceiling line
  face(x,PX*1.2,PX*1.3,PX*2.2,{col:'rgba(30,26,22,.55)'});
  brush(x,PX*.1,PX*.25,PX*2.6,PX*.5,.08,PAL.orange,.75);
  for(let i=0;i<6;i++)drip(x,R(PX*.2,PX*2.6),R(PX*.2,PX*.4),PAL.orange,R(60,260),R(5,12));
  // right top: poetry block
  const poem=['love by the seconds','we been dying slow','they call you nobody','till you know it’s true','know yourself','get free.'];
  poem.forEach((l,i)=>scrawl(x,l,w-PX*3.1,PX*.75+i*PX*.32,PX*.24,R(-.03,.02),i===5?PAL.red:PAL.black,'Permanent Marker',.8));
  // bottom right: pink + purple low smear at the skirting, blue ballpoint doodles by the turntable
  brush(x,w-PX*2.8,h-PX*.55,PX*2.6,PX*.45,-.04,PAL.pink,.7);brush(x,w-PX*2.2,h-PX*.35,PX*1.8,PX*.25,.03,PAL.purple,.6);
  for(let i=0;i<5;i++){x.strokeStyle=PAL.blue;x.lineWidth=1.4;x.globalAlpha=.7;x.beginPath();const bx=w/2+R(-PX*1.4,PX*1.4),by=h-PX*R(1.2,1.8);
    for(let t=0;t<40;t++)x.lineTo(bx+Math.cos(t*.7)*R(6,26)+t*2,by+Math.sin(t*.9)*R(6,20));x.stroke();x.globalAlpha=1;}
  crack(x,PX*7.4,2,PX*1.2,1.5);crack(x,PX*4,h-2,PX*.8,-1.4);crack(x,w-PX*.6,PX*2,PX*.9,2.2);
  return tex(c);}
function wallLeft(){ const w=14*PX,h=5*PX,c=cnv(w,h),x=c.getContext('2d');plaster(x,w,h);
  // u=0 is the front of the room (z=4), u grows toward the back
  face(x,PX*2.3,PX*2.2,PX*2.6,{third:true,fill:PAL.gold,fill2:PAL.purple,fillA:.35,tear:true});
  scrawl(x,'the words are the paintbrush',PX*.6,PX*4.4,PX*.3,-.04,PAL.black);
  for(let i=0;i<5;i++)drip(x,R(PX*1.2,PX*3.4),PX*.9,PAL.purple,R(80,300),R(4,10));
  brush(x,PX*9.2,PX*.4,PX*3.6,PX*.35,.04,PAL.gold,.55);
  scrawl(x,'I forgot to live',PX*10.4,PX*1.05,PX*.28,.02,PAL.black,'Reenie Beanie');
  scrawl(x,'I’m so afraid to die',PX*10.2,PX*4.5,PX*.26,-.02,PAL.red,'Reenie Beanie');
  crack(x,PX*6.2,2,PX*1.4,1.6);crack(x,PX*12.8,h-2,PX,-1.7);
  return tex(c);}
function wallRight(){ const w=14*PX,h=5*PX,c=cnv(w,h),x=c.getContext('2d');plaster(x,w,h);
  // u=0 at the back (z=-10), u grows toward the front. Doorway: u 1.3..3.7, up to 3.2m
  const d0=PX*1.3,d1=PX*3.7,top=h-PX*3.2;
  // the doorway is a mouth: two eyes above it, lips and teeth around it
  eye(x,PX*1.7,top-PX*.85,PX*.42,0,'#5f8e6e');eye(x,PX*3.3,top-PX*.9,PX*.5,0,'#5f8e6e');
  x.fillStyle='rgba(120,40,40,.55)';x.beginPath();x.moveTo(d0-PX*.25,top+PX*.2);x.quadraticCurveTo((d0+d1)/2,top-PX*.55,d1+PX*.25,top+PX*.2);
  x.lineTo(d1+PX*.25,top+PX*.35);x.quadraticCurveTo((d0+d1)/2,top-PX*.2,d0-PX*.25,top+PX*.35);x.fill();
  x.fillStyle='rgba(240,232,214,.95)';for(let i=0;i<8;i++){const tx=d0+PX*.05+i*(d1-d0-PX*.1)/8;x.fillRect(tx,top-PX*.02,(d1-d0)/8-6,PX*.14);x.strokeStyle='#2a2522';x.strokeRect(tx,top-PX*.02,(d1-d0)/8-6,PX*.14);}
  scrawl(x,'EXIT',d0+PX*.6,top-PX*1.55,PX*.28,-.02,PAL.red,'Permanent Marker',.0); // the lit sign is a real object
  // middle: blue ballpoint storm around the Let the Drugs piece
  for(let i=0;i<14;i++){x.strokeStyle=PAL.blue;x.globalAlpha=.55;x.lineWidth=1.2;x.beginPath();const bx=PX*R(5.6,8.4),by=PX*R(.6,1.4);
    x.moveTo(bx,by);for(let t=0;t<16;t++)x.lineTo(bx+R(-40,40)+t*6,by+R(-30,30));x.stroke();}x.globalAlpha=1;
  scrawl(x,'let the drugs kill me',PX*5.5,PX*4.45,PX*.26,-.03,PAL.blue,'Reenie Beanie');
  // front: orange explosion low, drips
  brush(x,PX*10.6,h-PX*.8,PX*3,PX*.6,-.06,PAL.orange,.75);for(let i=0;i<5;i++)drip(x,R(PX*10.8,PX*13.2),h-PX*1.1,PAL.orange,R(40,120),R(5,10));
  scrawl(x,'who taught you to be quiet?',PX*10.3,PX*1.5,PX*.24,.03,PAL.black);
  crack(x,PX*9,2,PX*1.6,1.4);crack(x,PX*4.6,h-2,PX*1.2,-1.5);
  return tex(c);}
function wallFront(){ const w=12*PX,h=5*PX,c=cnv(w,h),x=c.getContext('2d');plaster(x,w,h);
  scrawl(x,'nobody was here',PX*4.3,PX*2.2,PX*.5,-.05,PAL.black);brush(x,PX*3.6,PX*2.5,PX*4.6,PX*.12,-.05,PAL.red,.7);
  face(x,PX*10.3,PX*2.4,PX*2,{col:'rgba(30,26,22,.4)'});return tex(c);}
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
renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));
renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.9;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();scene.background=new THREE.Color('#e9e6e0');
const pmrem=new THREE.PMREMGenerator(renderer);scene.environment=pmrem.fromScene(new RoomEnvironment(),.04).texture;scene.environmentIntensity=.35;
const camera=new THREE.PerspectiveCamera(60,1,.05,60);
const pickables=[];

function std(o){return new THREE.MeshStandardMaterial(o);}
function box(w,h,d,mat,pos,parent=scene){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(...pos);m.castShadow=m.receiveShadow=true;parent.add(m);return m;}
function cyl(rt,rb,h,mat,pos,parent,seg=40){const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg),mat);m.position.set(...pos);m.castShadow=m.receiveShadow=true;parent.add(m);return m;}
// a wall piece carrying a slice of one big texture
function seg(texture,L,H,u0,u1,v0,v1){const g=new THREE.PlaneGeometry(u1-u0,v1-v0);const uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++){uv.setXY(i,(u0+uv.getX(i)*(u1-u0))/L,(v0+uv.getY(i)*(v1-v0))/H);}
  const m=new THREE.Mesh(g,std({map:texture,roughness:.93}));m.receiveShadow=true;return m;}

const ROOM={x0:-6,x1:6,z0:-10,z1:4,h:5};
function buildRoom(){
  const tb=wallBack(),tl=wallLeft(),tr=wallRight(),tf=wallFront();
  let m=seg(tb,12,5,0,12,0,5);m.position.set(0,2.5,ROOM.z0);scene.add(m);
  m=seg(tf,12,5,0,12,0,5);m.position.set(0,2.5,ROOM.z1);m.rotation.y=Math.PI;scene.add(m);
  // left wall: u=0 at front (z=4) → u=14 at back. Plane faces +x after rotation.y=+90°, its local +x runs toward -z.
  m=seg(tl,14,5,0,14,0,5);m.position.set(ROOM.x0,2.5,-3);m.rotation.y=Math.PI/2;scene.add(m);
  // right wall: faces -x, local +x runs toward +z. u=0 at back. Doorway u 1.3..3.7, height 3.2
  const rw=(u0,u1,v0,v1)=>{const s=seg(tr,14,5,u0,u1,v0,v1);s.position.set(ROOM.x1,(v0+v1)/2,ROOM.z0+(u0+u1)/2);s.rotation.y=-Math.PI/2;scene.add(s);};
  rw(0,1.3,0,5);rw(3.7,14,0,5);rw(1.3,3.7,3.2,5);
  // door reveal
  const rev=std({color:'#e9e5de',roughness:.9});
  box(.3,3.2,.04,rev,[ROOM.x1+.15,1.6,ROOM.z0+1.3]);box(.3,3.2,.04,rev,[ROOM.x1+.15,1.6,ROOM.z0+3.7]);box(.3,.04,2.4,rev,[ROOM.x1+.15,3.2,ROOM.z0+2.5]);
  // the room beyond: dark, purple, a face looking back at you
  const deep=new THREE.Group();scene.add(deep);
  const dm=std({color:'#2b2136',roughness:.95});
  box(.05,4,4,dm,[ROOM.x1+4,2,ROOM.z0+2.5],deep);
  const df=new THREE.Mesh(new THREE.PlaneGeometry(4,4),std({map:wallDeep(),roughness:.9}));df.position.set(ROOM.x1+3.97,2,ROOM.z0+2.5);df.rotation.y=-Math.PI/2;deep.add(df);
  box(4,.05,4,std({color:'#2a2230',roughness:.7}),[ROOM.x1+2,0,ROOM.z0+2.5],deep);
  box(4,4,.05,dm,[ROOM.x1+2,2,ROOM.z0+.45],deep);box(4,4,.05,dm,[ROOM.x1+2,2,ROOM.z0+4.55],deep);box(4,.05,4,dm,[ROOM.x1+2,4,ROOM.z0+2.5],deep);
  const pl=new THREE.PointLight('#c79bff',6,6,1.6);pl.position.set(ROOM.x1+2.2,3,ROOM.z0+2.5);scene.add(pl);
  // floor + paint decals
  const ft=floorTex();ft.repeat.set(3,3.5);
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(12,14),std({map:ft,roughness:.32,metalness:0}));floor.rotation.x=-Math.PI/2;floor.position.set(0,0,-3);floor.receiveShadow=true;scene.add(floor);
  const dec=new THREE.Mesh(new THREE.PlaneGeometry(4,4),std({map:floorPaint(),transparent:true,roughness:.4,depthWrite:false}));dec.rotation.x=-Math.PI/2;dec.position.set(-4.2,.002,.6);scene.add(dec);
  // ceiling, beams, skylights
  const ceil=new THREE.Mesh(new THREE.PlaneGeometry(12,14),std({color:'#eeebe6',roughness:.95}));ceil.rotation.x=Math.PI/2;ceil.position.set(0,5,-3);scene.add(ceil);
  const beam=std({color:'#dedad3',roughness:.9});
  for(const z of [-8.5,-5,-1.5,2])box(12,.35,.25,beam,[0,4.82,z]);
  const sky=std({color:'#ffffff',emissive:'#ffffff',emissiveIntensity:1.1});
  for(const [x,z] of [[-2.5,-6.8],[2.5,-6.8],[-2.5,-3.3],[2.5,-3.3]]){const s=new THREE.Mesh(new THREE.PlaneGeometry(2.2,2.6),sky);s.rotation.x=Math.PI/2;s.position.set(x,4.99,z);scene.add(s);}
  // skirting
  const sk=std({color:'#f6f4f0',roughness:.6});
  box(12,.12,.03,sk,[0,.06,ROOM.z0+.015]);box(.03,.12,14,sk,[ROOM.x0+.015,.06,-3]);
  box(.03,.12,1.3,sk,[ROOM.x1-.015,.06,ROOM.z0+.65]);box(.03,.12,10.3,sk,[ROOM.x1-.015,.06,ROOM.z0+8.85]);
  // columns with a lintel: splits the front of the room from the back
  const conc=[0,1].map(i=>std({map:columnTex(i),roughness:.9}));
  [[-3.4,0],[3.4,1]].forEach(([x,i])=>{box(.6,5,.6,conc[i],[x,2.5,-4.6]);});
  box(7.4,.5,.6,std({color:'#ece9e3',roughness:.9}),[0,4.55,-4.6]);
}

/* ------------------------------------------------ paintings & objects */
const ITEMS={};
function addItem(key,obj,info){obj.traverse(o=>{if(o.isMesh)o.userData.key=key;});pickables.push(obj);ITEMS[key]=Object.assign({obj},info);}
const loader=new THREE.TextureLoader();
function hang(key,src,wM,hM,pos,rotY,kind,info){
  const g=new THREE.Group();g.position.set(...pos);g.rotation.y=rotY;scene.add(g);
  const t=loader.load(src);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
  const depth=kind==='paper'?.004:kind==='canvas'?.035:.022;
  const side=std({color:kind==='plywood'?'#b48a5a':'#efe9dd',roughness:.85});
  const front=std({map:t,roughness:.75});
  const m=new THREE.Mesh(new THREE.BoxGeometry(wM,hM,depth),[side,side,side,side,front,side]);m.position.z=depth/2+.004;m.castShadow=true;g.add(m);
  if(kind==='paper'){const tape=std({color:'#d9cf9e',roughness:.8,transparent:true,opacity:.85});
    for(const [x,y,r] of [[-wM/2,hM/2,.6],[wM/2,hM/2,-.6]]){const tp=new THREE.Mesh(new THREE.PlaneGeometry(.1,.035),tape);tp.position.set(x,y,depth+.006);tp.rotation.z=r;g.add(tp);}}
  // spot from the track
  const sp=new THREE.SpotLight('#fff3df',26,8,.45,.75,1.4);sp.position.copy(g.localToWorld(new THREE.Vector3(0,hM/2+1.6,1.9)));
  sp.target.position.copy(g.localToWorld(new THREE.Vector3(0,0,0)));scene.add(sp,sp.target);
  addItem(key,g,Object.assign({w:wM,h:hM,kind:'art',src},info));
}
function wood(){const c=cnv(512,512),x=c.getContext('2d');x.fillStyle='#5a3620';x.fillRect(0,0,512,512);
  for(let i=0;i<180;i++){x.strokeStyle=`rgba(${R(20,60)|0},${R(10,30)|0},0,${R(.1,.35)})`;x.lineWidth=R(1,4);x.beginPath();let y=R(0,512);x.moveTo(0,y);for(let t=0;t<=512;t+=32)x.lineTo(t,y+=R(-3,3));x.stroke();}
  return tex(c);}
function vinylTex(){const s=1024,c=cnv(s,s),x=c.getContext('2d');x.fillStyle='#0b0b0c';x.fillRect(0,0,s,s);
  for(let r=s*.17;r<s*.5;r+=1.6){x.strokeStyle=`rgba(${R(30,60)|0},${R(30,60)|0},${R(30,60)|0},${R(.3,.8)})`;x.lineWidth=.8;x.beginPath();x.arc(s/2,s/2,r,0,7);x.stroke();}
  x.strokeStyle='rgba(0,0,0,.9)';x.lineWidth=5;for(const r of [s*.27,s*.36,s*.44]){x.beginPath();x.arc(s/2,s/2,r,0,7);x.stroke();}
  const g=x.createLinearGradient(0,0,s,s);g.addColorStop(.35,'rgba(255,255,255,0)');g.addColorStop(.5,'rgba(255,255,255,.08)');g.addColorStop(.65,'rgba(255,255,255,0)');x.fillStyle=g;x.beginPath();x.arc(s/2,s/2,s*.5,0,7);x.fill();
  x.fillStyle=PAL.red;x.beginPath();x.arc(s/2,s/2,s*.16,0,7);x.fill();
  x.fillStyle='#f3ead8';x.font=`${s*.035}px "Archivo Black"`;x.textAlign='center';x.fillText('JON SWAII',s/2,s/2-s*.06);
  x.font=`${s*.022}px "IBM Plex Mono"`;x.fillText('GLASS KNOT · 33⅓',s/2,s/2+s*.09);x.fillStyle='#111';x.beginPath();x.arc(s/2,s/2,s*.012,0,7);x.fill();return tex(c);}
let record,arm,armRest=-.42,armPlay=-.05;
function turntable(){
  const g=new THREE.Group();g.position.set(0,0,ROOM.z0+.36);scene.add(g);
  const wd=std({map:wood(),roughness:.45,metalness:.05}),wh=std({color:'#f2efe9',roughness:.55}),al=std({color:'#c9cbcf',metalness:1,roughness:.3}),
        blk=std({color:'#141414',roughness:.4}),rub=std({color:'#1b1b1b',roughness:.9});
  // low credenza full of records
  box(1.5,.62,.48,wh,[0,.31,0],g);box(1.46,.02,.44,std({color:'#e3dfd8',roughness:.6}),[0,.62,0],g);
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
  addItem('rec',g,{w:.75,h:.42,kind:'rec',center:new THREE.Vector3(.1,.72,ROOM.z0+.36),normal:new THREE.Vector3(0,0,1),title:'The record player',meta:'Tap it to drop the needle.'});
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
function exitSign(){
  const g=new THREE.Group();g.position.set(ROOM.x1-.03,3.62,ROOM.z0+2.5);g.rotation.y=-Math.PI/2;scene.add(g);
  const c=cnv(256,96),x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,256,96);x.fillStyle='#d70015';x.font='64px "Archivo Black"';x.textAlign='center';x.fillText('EXIT',128,74);
  const t=tex(c);box(.5,.19,.05,std({color:'#f4f4f4',roughness:.4}),[0,0,0],g);
  const f=new THREE.Mesh(new THREE.PlaneGeometry(.46,.16),std({map:t,emissive:'#ff3b30',emissiveMap:t,emissiveIntensity:1.2}));f.position.z=.027;g.add(f);
  const l=new THREE.PointLight('#ff3b30',1.2,2.5);l.position.set(0,-.2,.3);g.add(l);
  // the doorway itself is the click target
  const hit=new THREE.Mesh(new THREE.PlaneGeometry(2.4,3.2),new THREE.MeshBasicMaterial({visible:false}));hit.position.set(ROOM.x1-.02,1.6,ROOM.z0+2.5);hit.rotation.y=-Math.PI/2;scene.add(hit);
  addItem('exit',hit,{w:2.4,h:3.4,kind:'exit',center:new THREE.Vector3(ROOM.x1,1.75,ROOM.z0+2.5),normal:new THREE.Vector3(-1,0,0),title:'Exit',meta:'Links, and the way back out.'});
}
function floorStuff(){
  // drop cloth + paint cans in the front-left corner
  const cg=new THREE.PlaneGeometry(2.6,2,30,24);const p=cg.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,Math.max(0,Math.sin(p.getX(i)*3+R(0,.4))*.025+Math.cos(p.getY(i)*4)*.02));cg.computeVertexNormals();
  const cloth=new THREE.Mesh(cg,std({map:clothTex(),roughness:.95,side:THREE.DoubleSide}));cloth.rotation.x=-Math.PI/2;cloth.rotation.z=.2;cloth.position.set(-4.3,.012,1.4);cloth.receiveShadow=true;scene.add(cloth);
  const tin=std({color:'#bfc3c7',metalness:1,roughness:.35});
  [[-4.9,1.0,PAL.orange],[-4.5,1.2,PAL.purple],[-4.75,1.55,PAL.gold],[-4.1,.85,PAL.pink]].forEach(([x,z,col],i)=>{
    const can=cyl(.085,.085,.19,tin,[x,.095+.012,z],scene,32);
    const paint=new THREE.Mesh(new THREE.CircleGeometry(.08,32),std({color:col,roughness:.2}));paint.rotation.x=-Math.PI/2;paint.position.set(x,.2+.013,z);scene.add(paint);
    const drip=box(.03,.12,.005,std({color:col,roughness:.2}),[x,.15,z+.086]);
    if(i===1){const lid=cyl(.088,.088,.006,tin,[x+.2,.015,z+.05],scene,32);lid.rotation.z=.08;}});
  // brushes in a jar
  const jar=cyl(.06,.055,.16,new THREE.MeshPhysicalMaterial({color:'#dfe9e6',transmission:.6,roughness:.1,transparent:true,opacity:.6}),[-3.9,.092,1.6],scene,24);
  for(let i=0;i<4;i++){const b=cyl(.006,.006,.32,std({color:i%2?'#8a5a2b':'#1d1d1d',roughness:.6}),[-3.9+R(-.03,.03),.25,1.6+R(-.03,.03)],scene,8);b.rotation.z=R(-.25,.25);b.rotation.x=R(-.2,.2);}
  // blank canvases leaning on the right wall near the front, backs out
  const back=std({map:canvasBack(),roughness:.9}),edge=std({color:'#efe9dd',roughness:.9});
  [[1.0,1.3,2.4],[.8,1.0,2.75],[1.2,1.5,2.05]].forEach(([w,h,z],i)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,.035),[edge,edge,edge,edge,edge,back]);
    m.position.set(ROOM.x1-.18-i*.05,h/2*.98,z);m.rotation.y=-Math.PI/2;m.rotation.x=0;m.rotateX(-.13);m.castShadow=m.receiveShadow=true;scene.add(m);});
  // a stepladder by the left column
  const lad=std({color:'#c9c4bb',metalness:.6,roughness:.5});
  const L=new THREE.Group();L.position.set(-4.7,0,-5.6);L.rotation.y=1.1;scene.add(L);
  for(const s of [-1,1]){const r=box(.04,1.9,.03,lad,[s*.22,.93,-.18],L);r.rotation.x=.18;const r2=box(.04,1.9,.03,lad,[s*.22,.93,.18],L);r2.rotation.x=-.18;}
  for(let i=0;i<5;i++)box(.44,.025,.1,lad,[0,.3+i*.33,-.17+i*.032],L);
}

/* ---------------------------------------------------------- lighting */
function lights(){
  scene.add(new THREE.HemisphereLight('#fffaf0','#8f877b',.45));
  const sun=new THREE.DirectionalLight('#fff6e8',1.0);sun.position.set(3,9,-1);sun.target.position.set(0,0,-4);sun.castShadow=true;
  sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-8,right:8,top:9,bottom:-9,near:1,far:20});sun.shadow.bias=-.0005;scene.add(sun,sun.target);
  const fill=new THREE.PointLight('#ffe9cc',6,10,1.5);fill.position.set(0,3.6,-8.6);scene.add(fill);
  const tvl=new THREE.PointLight('#9fc2ff',0,2.4);tvl.position.set(ROOM.x0+1,.7,-2.1);scene.add(tvl);lights.tv=tvl;
}

/* ---------------------------------------------------------- camera */
const OV={pos:new THREE.Vector3(0,1.7,3.2),look:new THREE.Vector3(0,1.75,-10)};
let yaw=0,pitch=0,cur=null,anim=null;
const camPos=new THREE.Vector3(),camLook=new THREE.Vector3();
function overviewLook(){const d=13.2;return new THREE.Vector3(OV.pos.x+Math.sin(yaw)*d,OV.pos.y+Math.tan(pitch)*d+.05,OV.pos.z-Math.cos(yaw)*d);}
function focusPose(it){
  const vfov=THREE.MathUtils.degToRad(camera.fov),aspect=camera.aspect;
  const fillH=innerWidth<700?.5:.62;
  const dH=(it.h/2)/Math.tan(vfov/2)/fillH, dW=(it.w/2)/(Math.tan(vfov/2)*aspect)/.8;
  const d=Math.max(dH,dW,.9);
  const c=it.center||it.obj.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0,0,0));
  const n=it.normal||new THREE.Vector3(0,0,1).applyQuaternion(it.obj.getWorldQuaternion(new THREE.Quaternion()));
  const drop=Math.tan(vfov/2)*d*(innerWidth<700?.32:.18);   // look a little low so the piece sits above the panel
  const pos=c.clone().addScaledVector(n,d);pos.y=Math.max(1.1,Math.min(3.2,c.y+(it.kind==='rec'||it.kind==='radio'?.45:0)));
  const look=c.clone();look.y-=drop;pos.y-=drop*.0;return {pos,look};
}
function tweenTo(pose,ms=1300){const p0=camPos.clone(),l0=camLook.clone(),t0=performance.now();anim={p0,l0,p1:pose.pos.clone(),l1:pose.look.clone(),t0,ms};}
function ease(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;}
function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=w<700?74:58;camera.updateProjectionMatrix();
  if(!anim){const p=cur?focusPose(ITEMS[cur]):{pos:OV.pos,look:overviewLook()};camPos.copy(p.pos);camLook.copy(p.look);}}

/* ---------------------------------------------------------- ui */
const ui={panel:$('#panel'),pt:$('#pt'),pm:$('#pm'),hint:$('#hint'),scene:$('#scene')};
const ORDER=['ifl','u1','rec','u2','ltd','radio','tv'];
function show(k){cur=k;const it=ITEMS[k];ui.scene.classList.add('focus');ui.hint.classList.remove('on');tweenTo(focusPose(it));
  ui.pt.textContent=it.title;ui.pm.textContent=it.meta;
  document.querySelectorAll('.x').forEach(x=>x.hidden=x.dataset.x!==it.kind);
  $('.pnav').hidden=ORDER.indexOf(k)<0;ui.panel.hidden=false;
  history.replaceState&&history.replaceState(null,'','#'+k);}
function back(){cur=null;ui.scene.classList.remove('focus');ui.panel.hidden=true;tweenTo({pos:OV.pos,look:overviewLook()});history.replaceState&&history.replaceState(null,'',location.pathname);}
function step(n){let i=ORDER.indexOf(cur);if(i<0)i=0;show(ORDER[(i+n+ORDER.length)%ORDER.length]);}
$('#proom').onclick=back;$('#pprev').onclick=()=>step(-1);$('#pnext').onclick=()=>step(1);
$('#tostreet').onclick=()=>{back();ui.scene.classList.remove('in');};
addEventListener('keydown',e=>{if(!ui.scene.classList.contains('in')||document.querySelector('dialog[open]'))return;
  if(e.key==='Escape'&&cur)back();else if(e.key==='ArrowRight')cur?step(1):show(ORDER[0]);else if(e.key==='ArrowLeft')cur?step(-1):show(ORDER.at(-1));});

// look around + pick
const ray=new THREE.Raycaster(),mouse=new THREE.Vector2();let drag=null,moved=false;
canvas.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,yaw,pitch};moved=false;});
addEventListener('pointermove',e=>{
  if(drag){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)>6)moved=true;
    if(moved&&!cur){yaw=THREE.MathUtils.clamp(drag.yaw+dx*.0035,-1.05,1.05);pitch=THREE.MathUtils.clamp(drag.pitch-dy*.0025,-.28,.3);anim=null;camLook.copy(overviewLook());}}
  else if(e.pointerType==='mouse'){const k=pick(e);canvas.style.cursor=k?'pointer':(cur?'default':'grab');}
});
addEventListener('pointerup',e=>{if(drag&&!moved){const k=pick(e);onPick(k);}drag=null;});
function pick(e){mouse.set(e.clientX/innerWidth*2-1,-(e.clientY/innerHeight)*2+1);ray.setFromCamera(mouse,camera);
  const hit=ray.intersectObjects(pickables,true)[0];return hit?hit.object.userData.key:null;}
function onPick(k){if(!k)return;const it=ITEMS[k];
  if(cur!==k){show(k);return;}
  if(it.kind==='art'){const lb=$('#lb');lb.querySelector('img').src=it.src;lb.querySelector('img').alt=it.title;lb.querySelector('.cap').textContent=it.title+' · '+it.meta.replace('Jon Swaii · ','');lb.showModal();}
  else if(it.kind==='rec')toggleDeck();else if(it.kind==='radio')tune();else if(it.kind==='tv')tvPlay();}
$('#lbx').onclick=()=>$('#lb').close();$('#lb').addEventListener('click',e=>{if(e.target.id==='lb')e.target.close();});

/* records */
const au=$('#vinyl'),sl=$('#sleeves'),now=$('#now'),nowt=$('#nowt'),nowbtn=$('#nowbtn');
const tracks=(SITE.unreleased||[]).slice();let ct=-1;const btns=[];
tracks.forEach((t,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-pressed','false');
  b.innerHTML=`<span>${String(i+1).padStart(2,'0')}</span><b></b><span class="st"></span>`;b.querySelector('b').textContent=t.title;b.onclick=()=>play(i);sl.appendChild(b);btns.push(b);
  fetch(t.file,{method:'HEAD'}).then(r=>{if(!r.ok)throw 0;}).catch(()=>{b.disabled=true;b.querySelector('.st').textContent='not pressed yet';});});
function paintNow(){const on=!au.paused;ui.scene.classList.toggle('playing',on);btns.forEach((b,i)=>b.setAttribute('aria-pressed',i===ct&&on?'true':'false'));
  now.hidden=ct<0;if(ct>=0)nowt.textContent=(on?'Now playing · ':'Paused · ')+tracks[ct].title;nowbtn.textContent=on?'❚❚':'▶';nowbtn.setAttribute('aria-label',on?'Pause':'Play');}
function play(i){if(i!==ct){ct=i;au.src=tracks[i].file;}au.play().catch(()=>{});}
function firstOk(){const i=btns.findIndex(b=>!b.disabled);return i<0?0:i;}
function toggleDeck(){if(ct<0)play(firstOk());else if(au.paused)au.play();else au.pause();}
nowbtn.onclick=()=>au.paused?au.play():au.pause();
au.addEventListener('play',paintNow);au.addEventListener('pause',paintNow);
au.addEventListener('ended',()=>{let n=ct;for(let k=1;k<=btns.length;k++){const j=(ct+k)%btns.length;if(!btns[j].disabled){n=j;break;}}play(n);});

/* tv */
function tvPlay(){const id=SITE.latestVideoId;if(!id){open(SITE.youtube||'https://www.youtube.com/@jonswaii','_blank');return;}
  tvOn=true;if(!au.paused)au.pause();const m=$('#tvm');m.querySelector('.frame').innerHTML='';
  const f=document.createElement('iframe');f.src=`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1&rel=0`;f.title='Latest Jon Swaii video';
  f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;m.querySelector('.frame').appendChild(f);m.showModal();}
$('#tvx').onclick=()=>{const m=$('#tvm');m.close();};
$('#tvm').addEventListener('close',()=>{$('#tvm .frame').innerHTML='';tvOn=false;});
function drawTV(t){const c=tvCtx,w=320,h=240;
  if(tvOn){const bars=['#c0c0c0','#c0c000','#00c0c0','#00c000','#c000c0','#c00000','#0000c0'];bars.forEach((b,i)=>{c.fillStyle=b;c.fillRect(i*w/7,0,w/7+1,h*.75);});c.fillStyle='#111';c.fillRect(0,h*.75,w,h*.25);c.fillStyle='#fff';c.font='22px "IBM Plex Mono"';c.fillText('▶ ON AIR',100,h*.9);}
  else{const img=c.createImageData(w,h);for(let i=0;i<img.data.length;i+=4){const v=Math.random()*150+(Math.sin(i*.0007+t*.01)*30);img.data[i]=img.data[i+1]=img.data[i+2]=v;img.data[i+3]=255;}c.putImageData(img,0,0);
    c.fillStyle='rgba(0,0,0,.45)';c.fillRect(90,98,140,40);c.fillStyle='#fff';c.font='22px "IBM Plex Mono"';c.fillText('▶ CH 3',112,126);}
  tvScreen.needsUpdate=true;lights.tv.intensity=tvOn?2.2:.9+Math.random()*.4;}

/* radio */
const out=$('#rout');let ctx,tuning=false;
function tune(){if(tuning)return;tuning=true;radioOn=1;out.innerHTML='<b>Tuning…</b>14.2 MHz · searching';
  try{ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();const len=ctx.sampleRate*1.6,buf=ctx.createBuffer(1,len,ctx.sampleRate),d=buf.getChannelData(0);
    for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*(.35+.25*Math.sin(i/900));const n=ctx.createBufferSource();n.buffer=buf;const g=ctx.createGain();g.gain.value=.12;
    const bp=ctx.createBiquadFilter();bp.type='bandpass';bp.frequency.value=1800;n.connect(bp).connect(g).connect(ctx.destination);n.start();}catch(e){}
  if(!au.paused)au.volume=.25;const t0=performance.now(),from=needleX,to=.62+Math.random()*.1;
  (function sweep(){const t=Math.min(1,(performance.now()-t0)/1600);needleX=from+(to-from)*ease(t)+Math.sin(t*30)*.01*(1-t);drawDial();if(t<1)requestAnimationFrame(sweep);})();
  setTimeout(()=>{tuning=false;radioOn=.4;au.volume=1;drawDial();const link=SITE.podcast;
    out.innerHTML=link?`<b>Signal found.</b><a href="${link}" target="_blank" rel="noopener">Tune in to ${SITE.podcastName||'the podcast'} →</a>`:'<b>No signal yet.</b>The podcast is coming. Keep this frequency.';},1700);}

/* ---------------------------------------------------------- boot */
async function boot(){
  try{await Promise.all(['Permanent Marker','Reenie Beanie','Archivo Black','IBM Plex Mono'].map(f=>document.fonts.load(`40px "${f}"`)));}catch(e){}
  buildRoom();lights();
  hang('u1','art/07.jpg',1.6,2.24,[-2.7,1.85,ROOM.z0+.005],0,'plywood',{title:'Untitled I',meta:'Jon Swaii · Mixed media on plywood'});
  hang('u2','art/08.jpg',1.66,2.24,[2.75,1.85,ROOM.z0+.005],0,'plywood',{title:'Untitled II',meta:'Jon Swaii · Mixed media on plywood, flag'});
  hang('ifl','art/01.jpg',1.5,1.5,[ROOM.x0+.005,1.8,-7.2],Math.PI/2,'canvas',{title:'I Forgot to Live',meta:'Jon Swaii · Ink + paint on canvas'});
  hang('ltd','art/04.jpg',1.05,1.4,[ROOM.x1-.005,1.7,-3.1],-Math.PI/2,'paper',{title:'Let the Drugs Kill Me',meta:'Jon Swaii · Ballpoint on paper'});
  turntable();tv();radio();exitSign();floorStuff();
  resize();camPos.copy(OV.pos).add(new THREE.Vector3(0,0,1.2));camLook.copy(overviewLook());
  $('#scene').classList.add('ready');
  renderer.setAnimationLoop(loop);
}
let last=0;
function loop(t){
  if(!ui.scene.classList.contains('in')){if(loop.once)return;loop.once=true;}
  if(anim){const k=Math.min(1,(t-anim.t0)/anim.ms),e=ease(k);camPos.lerpVectors(anim.p0,anim.p1,e);camLook.lerpVectors(anim.l0,anim.l1,e);if(k>=1)anim=null;}
  camera.position.copy(camPos);camera.lookAt(camLook);
  const playing=!au.paused;
  if(record&&playing)record.rotation.y-=0.035*((t-last)/16.7||1);
  if(arm){const target=playing?armPlay:armRest;arm.rotation.y+=(target-arm.rotation.y)*.06;}
  if(t-(drawTV.t||0)>70){drawTV(t);drawTV.t=t;}
  last=t;renderer.render(scene,camera);
}
addEventListener('resize',resize);
window.enterGallery=function(){camPos.copy(OV.pos).add(new THREE.Vector3(0,.1,3.5));camLook.copy(OV.look);yaw=0;pitch=0;tweenTo({pos:OV.pos,look:overviewLook()},1800);
  setTimeout(()=>ui.hint.classList.add('on'),1900);};
window.galleryDeep=function(k){if(ITEMS[k])setTimeout(()=>show(k),1500);};
boot();
