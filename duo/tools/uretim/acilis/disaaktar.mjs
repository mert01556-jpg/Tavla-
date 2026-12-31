// çalıştır: çalışma klasöründe `node disaaktar.mjs` (web bağı depodaki duo/web'i gösterir) → ex/
import fs from 'fs'; const { open } = await import(fs.realpathSync('web') + '/../tools/duo.mjs');
const S=process.cwd()+'/ex/', D=await open({view:{width:200,height:200}});
try {
 await D.ctx.route('**/__x.html', r=>r.fulfill({contentType:'text/html',body:`<!doctype html><script type="importmap">{"imports":{"three":"./vendor/three/three.module.min.js","three/addons/":"./vendor/three/addons/"}}</script><div id=app></div>`}));
 const p=await D.ctx.newPage(); p.on('console',m=>console.log(m.text())); p.on('pageerror',e=>console.log('ERR',e)); await p.goto(D.base+'__x.html');
 await p.exposeFunction('save',(n,b)=>fs.writeFileSync(S+n,Buffer.from(b,'base64'))); await p.exposeFunction('savet',(n,t)=>fs.writeFileSync(S+n,t));
 await p.evaluate(async()=>{
  const b64=a=>{const u=new Uint8Array(a.buffer,a.byteOffset,a.byteLength);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s);};
  const {readPack}=await import('./js/games/island/pack.js'); const idx={};
  for(const f of ['ada.bin','ada2.bin','mobilya.bin','yasam.bin','hayvan.bin']){ try{ const P=await readPack(f); for(const n in P){ const it=P[n]; const o=idx[n]={f,meta:{...it,s:undefined,l:undefined},g:{}}; for(const k of ['s','l']) if(it[k]){ const g=it[k]; o.g[k]=[g.nv,g.ix.length]; for(const a of ['pos','nor','col','mat','uv','ix']) await save(`${n}.${k}.${a}`,b64(g[a])); let lo=[9,9,9],hi=[-9,-9,-9]; for(let i=0;i<g.nv;i++)for(let j=0;j<3;j++){lo[j]=Math.min(lo[j],g.pos[i*3+j]);hi[j]=Math.max(hi[j],g.pos[i*3+j]);} o.bb=[lo,hi].map(q=>q.map(x=>+x.toFixed(2))); } } }catch(e){console.log(f,e.message)} }
  await savet('index.json',JSON.stringify(idx));
  const T=await import('three'),{createChibi,loadChibi,pair}=await import('./js/shared/chibi.js'),{lookFor}=await import('./js/shared/looks.js'); await loadChibi();
  const dump=async(n,c)=>{ c.group.updateMatrixWorld(true); const m=c.mesh,g=m.geometry,N=g.attributes.position.count,P=new Float32Array(N*3),Q=new Float32Array(N*3),v=new T.Vector3(),w=new T.Vector3(); m.skeleton.update(); const nr=g.attributes.normal;
    for(let i=0;i<N;i++){ v.fromBufferAttribute(g.attributes.position,i); m.applyBoneTransform(i,v); v.applyMatrix4(m.matrixWorld); P.set([v.x,v.y,v.z],i*3); }
    const h={n:N,attrs:{}}; await save(n+'.pos',b64(P)); await save(n+'.rest',b64(new Float32Array(g.attributes.position.array))); await save(n+'.ix',b64(new Uint32Array(g.index?g.index.array:Array.from({length:N},(_,i)=>i))));
    for(const a of ['cA','cB','fx']){ const t=g.attributes[a],o=new Float32Array(N*4); for(let i=0;i<N;i++)for(let j=0;j<4;j++)o[i*4+j]=t.getComponent(i,j); await save(n+'.'+a,b64(o)); }
    h.bones={}; for(const b of ['head','handL','handR','chest','hips']){ const q=c.bone(b); if(q){q.getWorldPosition(v); h.bones[b]=v.toArray().concat(q.getWorldQuaternion(new T.Quaternion()).toArray());} } await savet(n+'.json',JSON.stringify(h)); };
  const a=createChibi({...lookFor('boy','kapuson'),hairStyle:'kivircik',receiveShadow:false}),b=createChibi({...lookFor('girl','kapuson'),hairStyle:'uzun'}); const s=new T.Scene(); s.add(a.group,b.group); s.updateMatrixWorld();
  // arkadan bakışta oğlan solda: pair 'a' ekranda soldaki (yüzler +z). Arkadan görünce aynalanır, bu yüzden a=kız b=oğlan ayrı da verilir
  const run=(...cs)=>{for(let i=0;i<60;i++){for(const c of cs)c.update(.05);s.updateMatrixWorld();}};
  const f=pair(b,a,'sit',{pos:new T.Vector3(),fade:0,seat:.30}); run(a,b); await dump('sit-boy',a); await dump('sit-girl',b);
 });
 const ix=JSON.parse(fs.readFileSync(S+'index.json')); for(const n in ix) console.log(n,ix[n].f,JSON.stringify(ix[n].bb),JSON.stringify(ix[n].g));
} finally{ await D.close(); }
