import * as A from '../../../web/js/games/tavla/adalet.js'; import * as Z from '../../../web/js/games/tavla/motor.js'; import {createHash} from 'crypto';
for (const s of ['','abc','a'.repeat(200)]) { const u=new TextEncoder().encode(s); const h=Buffer.from(A.sha256(u)).toString('hex'); console.log(h===createHash('sha256').update(s).digest('hex')); }
let t=performance.now(); const z=A.zincir(A.tohum()); console.log('zincir ms',performance.now()-t, A.dogru(z[5],5,z[0]), A.dogru(z[5],4,z[0]));
const c=Array(7).fill(0);let dbl=0;for(let i=0;i<30000;i++){const d=A.zar(z[1],z[2],i);c[d[0]]++;c[d[1]]++;dbl+=d[0]===d[1];}console.log(c,dbl/30000);
for (const V of [0,1]) { let g=0,tot=0; t=performance.now(); for(;g<60;g++){let s=Z.baslangic(V),side=0,k=0;while(k++<900){const d=[1+Math.random()*6|0,1+Math.random()*6|0];const l=Z.oynayislar(s,side,d,V);
 const a=Z.adimlar(s,side,Z.zarlar(d),V); if((l[0].m.length>0)!==(a.length>0))throw 'x';
 const x=l[Math.random()*l.length|0]; if(!Z.uygula(s,side,d,x.m,V)) throw 'illegal '+JSON.stringify(x.m)+d; if(String(Z.uygula(s,side,d,x.m,V))!==String(x.s))throw 'y'; for(const q of[0,1]){let n=x.s[98+q];for(let i=0;i<25;i++)n+=x.s[q*25+i];for(let i=0;i<24;i++)n+=x.s[50+q*24+i];if(n!==15)throw 'n'+n;} s=x.s;tot++;const e=Z.sonuc(s,side,V);if(e)break;side=1-side;}} console.log(V,g,'oyun',tot/g,'tur', (performance.now()-t)/tot,'ms/tur'); }
