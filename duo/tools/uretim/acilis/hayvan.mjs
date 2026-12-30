// çalıştır: çalışma klasöründe `node hayvan.mjs` (web bağı depodaki duo/web'i gösterir) → ex/
import fs from 'fs'; const { open } = await import(fs.realpathSync('web') + '/../tools/duo.mjs');
const S=process.cwd()+'/ex/', D=await open({view:{width:200,height:200}});
try {
 await D.ctx.route('**/__x.html', r=>r.fulfill({contentType:'text/html',body:`<!doctype html><script type="importmap">{"imports":{"three":"./vendor/three/three.module.min.js","three/addons/":"./vendor/three/addons/"}}</script><div id=app></div>`}));
 const p=await D.ctx.newPage(); p.on('console',m=>console.log(m.text())); p.on('pageerror',e=>console.log('ERR',e)); await p.goto(D.base+'__x.html');
 await p.exposeFunction('save',(n,b)=>fs.writeFileSync(S+n,Buffer.from(b,'base64'))); await p.exposeFunction('savet',(n,t)=>fs.writeFileSync(S+n,t));
 await p.evaluate(async()=>{
  const b64=a=>{const u=new Uint8Array(a.buffer,a.byteOffset,a.byteLength);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s);};
  const {createVarlik,hayvanPaketi}=await import('./js/games/island/varlik.js'),T=await import('three'),{HAYVAN,EVCIL}=await import('./js/games/island/yasamveri.js'); const pk=await hayvanPaketi(),M={solid:new T.MeshBasicMaterial()},sc=new T.Scene();
  const L=[['golden','kop_golden','otur',['#eebc72','#c98a45','#fff0d8'],1.3],['tekir','ked_tekir','otur',['#e8a04c','#b86a28','#fff0dc'],1.2],['inek1','inek','dur',['#fff8ee','#4a3a3c','#f7c8b8'],1.25],['inek2','inek','ye',['#fff8ee','#4a3a3c','#f7c8b8'],1.25],['koyun1','koyun','dur',['#fff6e6','#4e4044','#fff6e6'],1.15],['at1','at','dur',['#b8703c','#4a2c20','#f4e4d0'],1.25],['tavuk1','tavuk','dur',['#fff4e0','#e0a060','#fff8ec'],1.3]]; const ix={};
  for(const [n,ad,hal,pal,k] of L){ const o=createVarlik(pk,M,{ad,pal,k}); sc.add(o.g); o.mut=.5; o.dur(hal); o.bak(n==='golden'?.35:-.3,.1); for(let i=0;i<60;i++)o.tick(.05); sc.updateMatrixWorld(true); const m=o.m,g=m.geometry; m.skeleton.update(); const N=g.attributes.position.count,P=new Float32Array(N*3),R=new Int8Array(N*4),v=new T.Vector3(),w=new T.Vector3(),q=new T.Vector3();
   for(let i=0;i<N;i++){ v.fromBufferAttribute(g.attributes.position,i); w.fromBufferAttribute(g.attributes.normal,i).multiplyScalar(.01).add(v); m.applyBoneTransform(i,v); v.applyMatrix4(m.matrixWorld); m.applyBoneTransform(i,w); w.applyMatrix4(m.matrixWorld).sub(v).normalize().multiplyScalar(127); P.set([v.x,v.y,v.z],i*3); R.set([w.x,w.y,w.z,0],i*4); }
   const f=n+'.s.'; await save(f+'pos',b64(P)); await save(f+'nor',b64(R)); await save(f+'col',b64(new Uint8Array(g.attributes.aCol.array))); await save(f+'mat',b64(new Uint8Array(g.attributes.aMat.array))); await save(f+'uv',b64(new Float32Array(g.attributes.uv.array))); const ii=pk[ad].s.ix; await save(f+'ix',b64(new Uint16Array(ii))); ix[n]={g:{s:[N,ii.length]},meta:{}}; }
  await savet('hay.json',JSON.stringify(ix)); });
} finally{ await D.close(); }
const S2=S,A=JSON.parse(fs.readFileSync(S2+'index.json')),B=JSON.parse(fs.readFileSync(S2+'hay.json')); fs.writeFileSync(S2+'index.json',JSON.stringify({...A,...B})); console.log(Object.keys(B));
