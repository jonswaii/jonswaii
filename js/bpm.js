// Finds the tempo of a track right in the browser. Give it mono samples; it returns a whole BPM, or null if there's no clear beat.
// How: track where energy jumps in the lows, mids and highs, then see which beat length those jumps line up with best.
export function findBPM(x,sr){
  const want=Math.min(x.length,Math.floor(sr*90)),st=Math.max(0,Math.floor((x.length-want)/2)),hop=Math.round(sr/172),n=Math.floor(want/hop)-1,fr=sr/hop;if(n<fr*8)return null;
  const a1=1-Math.exp(-2*Math.PI*150/sr),a2=1-Math.exp(-2*Math.PI*2200/sr);let l=0,l2=0,m=0;const E=[new Float32Array(n),new Float32Array(n),new Float32Array(n)];
  for(let i=0;i<n;i++){let e0=0,e1=0,e2=0;for(let j=0;j<hop;j++){const v=x[st+i*hop+j];l+=a1*(v-l);l2+=a1*(l-l2);m+=a2*(v-m);const lo=l2,mi=m-l,hi=v-m;e0+=lo*lo;e1+=mi*mi;e2+=hi*hi;}E[0][i]=e0/hop;E[1][i]=e1/hop;E[2][i]=e2/hop;}
  const o=new Float32Array(n);E.forEach((e,b)=>{const mx=e.reduce((p,c)=>Math.max(p,c),0)||1,g=e.map(v=>Math.log(1+1000*v/mx)),d=new Float32Array(n);let s=0;for(let i=3;i<n;i++){d[i]=Math.max(0,g[i]-(g[i-1]+g[i-2]+g[i-3])/3);s+=d[i]*d[i];}s=Math.sqrt(s/n)||1;const w=[1.2,1,.8][b];for(let i=0;i<n;i++)o[i]+=w*d[i]/s;});
  const W=Math.round(fr*.5),c=new Float32Array(n);let run=0;for(let i=0;i<n;i++){run+=o[i];if(i>=2*W)run-=o[i-2*W];const k=i-W;if(k>=0)c[k]=o[k]-run/Math.min(i+1,2*W);}
  const maxLag=Math.min(n-2,Math.ceil(fr*60/50*8)+4),ac=new Float32Array(maxLag+2);for(let L=0;L<=maxLag;L++){let s=0;for(let i=0;i+L<n;i++)s+=c[i]*c[i+L];ac[L]=s/(n-L);}
  const z=ac[0]||1,at=L=>{const i=Math.floor(L),f=L-i;return L<maxLag?(ac[i]*(1-f)+ac[i+1]*f)/z:0;},near=L=>Math.max(at(L-1),at(L-.5),at(L),at(L+.5),at(L+1));
  let best=0,bs=-1;for(let b=60;b<=190;b+=.25){const P=fr*60/b,s=(near(P)+.9*near(2*P)+.9*near(4*P)+.35*near(3*P)+.5*near(P/2)+.3*near(P/4))*Math.exp(-.5*Math.pow(Math.log2(b/112)/.62,2));if(s>bs){bs=s;best=b;}}
  if(bs<.12)return null;
  // long lags pin the number down: 8 beats later is 8 times more exact than 1
  let r=best,rs=-1;for(let b=best*.965;b<=best*1.035;b+=.02){const P=fr*60/b,s=at(2*P)+at(4*P)*1.2+at(8*P)*1.4;if(s>rs){rs=s;r=b;}}
  const out=Math.round(r);return out>=40&&out<=260?out:null;}
