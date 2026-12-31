import {vurus,q4,isin} from '../../../web/js/games/pool/fizik.js'; import {rng} from '../../../web/js/core/util.js'; import {W,L,R,CEPLER} from '../../../web/js/games/pool/masa.js'; import {ozet} from '../../../web/js/games/pool/kural.js'; import fs from 'fs';
const oldu=(m,o)=>{const pot=o.pot;return !pot.some(x=>x[0]===0)&&!pot.some(x=>x[0]===8&&!m.h.some(h=>h[0]===8))&&m.h.every(([n,c])=>pot.some(x=>x[0]===n&&(c==null||x[1]===c)))&&!(m.bant&&o.bb<m.bant)&&!(m.bk&&!m.h.every(([n])=>o.bk.includes(n)))};
const tm=m=>{const t=Array(16).fill(null);for(const [n,x,y] of m.t)t[n]={x,y};return t};
const den=(m,t,an,g,a,b)=>{const o=ozet(vurus(t,{c:Math.cos(an),s:Math.sin(an),g,a,b},{enCok:9}));return oldu(m,o)};
export function olc(m,r,n=1500){const t=tm(m);let en=null,say=0;const G=[.3,.42,.55,.7,.9],B=[-.42,-.2,0,.25,.42],A=[-.35,0,0,.35];
 for(let i=0;i<n;i++){const an=r()*Math.PI*2,is=isin(t,t[0].x,t[0].y,Math.cos(an),Math.sin(an));if(!m.bant&&is.n==null)continue;const g=r.pick(G),a=r.pick(A),b=r.pick(B);if(!den(m,t,an,g,a,b))continue;say++;
  let lo=0,hi=0;const d=.0025;while(lo<30&&den(m,t,an-(lo+1)*d,g,a,b))lo++;while(hi<30&&den(m,t,an+(hi+1)*d,g,a,b))hi++;const tol=(lo+hi+1)*d*57.3;if(!en||tol>en.tol)en={tol,an:q4(an+(hi-lo)/2*d),g,a,b};if(tol>4)break;}
 return {en,say}}
const rx=(r,k=1)=>q4(r.range(-W+R*2,W-R*2)*k),ry=(r,a,b)=>q4(r.range(a,b));
const ayri=t=>t.every((p,i)=>t.every((q,j)=>j<=i||Math.hypot(p[1]-q[1],p[2]-q[2])>2*R+.001));
const yakin=(r,c,d0,d1)=>{const p=CEPLER[c],a=r.range(-1,1)*(p.sy?.5:.9),m=Math.atan2(-p.ay*(p.sy?1:0)||0,-p.ax)+a,d=r.range(d0,d1);return [q4(p.ax+Math.cos(m)*d),q4(p.ay+Math.sin(m)*d)]};
const ic=([x,y])=>Math.abs(x)<W-R-.002&&Math.abs(y)<L-R-.002;
const TIP={
 uzun:r=>({z:1,t:[[0,rx(r),ry(r,-.8,-.5)],[1,rx(r),ry(r,.2,.8)]],h:[[1,r.int(0,1)]]}),
 kes:r=>({z:1,t:[[0,rx(r),ry(r,-.7,.2)],[3,rx(r),ry(r,-.2,.7)],[8,rx(r),ry(r,-.4,.6)]],h:[[3,r.int(2,3)]]}),
 cift:r=>{const c=r.shuffle([0,1,2,3]).slice(0,2),p=yakin(r,c[0],.05,.16),q=yakin(r,c[1],.05,.2);return{z:2,t:[[0,rx(r),ry(r,-.8,-.3)],[1,...p],[2,...q]],h:[[1,c[0]],[2,c[1]]]}},
 kombo:r=>{const c=r.int(0,3),p=CEPLER[c],b=[rx(r),ry(r,-.1,.75)],a=Math.atan2(b[1]-p.ay,b[0]-p.ax)+r.range(-.25,.25),d=r.range(.064,.2);return{z:2,t:[[0,rx(r),ry(r,-.8,-.3)],[1,q4(b[0]+Math.cos(a)*d),q4(b[1]+Math.sin(a)*d)],[9,...b]],h:[[9,c]]}},
 banko:r=>({z:2,t:[[0,rx(r),ry(r,-.8,0)],[5,rx(r),ry(r,-.2,.7)]],h:[[5,r.int(0,5)]],bk:1}),
 kacamak:r=>{const c=r.int(0,3),b=yakin(r,c,.05,.25),q=[rx(r,.8),ry(r,-.8,-.3)],m=[(b[0]*.45+q[0]*.55),(b[1]*.45+q[1]*.55)],a=Math.atan2(b[1]-q[1],b[0]-q[0])+Math.PI/2,k=.0625;return{z:3,t:[[0,...q],[4,...b],[8,q4(m[0]),q4(m[1])],[10,q4(m[0]+Math.cos(a)*k),q4(m[1]+Math.sin(a)*k)],[11,q4(m[0]-Math.cos(a)*k),q4(m[1]-Math.sin(a)*k)]],h:[[4,c]],bant:1}},
 geri:r=>{const c=r.int(0,1),d=r.int(4,5),b=yakin(r,c,.12,.5),e=yakin(r,d,.045,.1);return{z:3,t:[[0,rx(r,.8),ry(r,-.4,.1)],[6,...b],[14,...e]],h:[[6,c],[14,d]]}},
 uclu:r=>{const x=rx(r,.5),y=ry(r,-.1,.5),a=r.range(0,6.28),k=.0624,cs=r.shuffle([0,1,2,3,4,5]).slice(0,2);return{z:3,t:[[0,rx(r),ry(r,-.85,-.4)],[1,q4(x+Math.cos(a)*k*.5),q4(y+Math.sin(a)*k*.5)],[9,q4(x-Math.cos(a)*k*.5),q4(y-Math.sin(a)*k*.5)]],h:[[1,cs[0]],[9,cs[1]]]}},
 uctop:r=>{const c=r.shuffle([0,1,2,3]).slice(0,3);return{z:3,t:[[0,rx(r),ry(r,-.85,-.3)],...c.map((k,i)=>[[1,10,5][i],...yakin(r,k,.045,.11)])],h:c.map((k,i)=>[[1,10,5][i],k])}},
};
const SIN={uzun:[1.1,2.2],kes:[1.2,2.6],cift:[.8,3],kombo:[.7,2.4],banko:[.8,3],kacamak:[.7,3],geri:[.55,3],uclu:[.42,3],uctop:[.28,3]},KAC={uzun:4,kes:4,cift:5,kombo:5,banko:5,kacamak:4,geri:4,uclu:3,uctop:3};
if(process.argv[2]){const tip=process.argv[2],r=rng('duo'+tip),out=[],t0=Date.now();let d=0;while(out.length<KAC[tip]&&Date.now()-t0<(+process.argv[3]||90)*1000){d++;const m=TIP[tip](r);if(!m.t.every(p=>ic([p[1],p[2]]))||!ayri(m.t))continue;const {en,say}=olc(m,r,tip==='uctop'||tip==='uclu'?2500:900);if(!en||en.tol<SIN[tip][0]||en.tol>SIN[tip][1])continue;m.tip=tip;m.c=[en.an,en.g,en.a,en.b,+en.tol.toFixed(2)];out.push(m);console.log(tip,d,JSON.stringify(m.c));fs.writeFileSync('num-'+tip+'.json',JSON.stringify(out));}console.log('bitti',tip,out.length,d)}
