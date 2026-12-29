import fs from 'node:fs'; import { sozluk } from '../../../../web/js/shared/sozluk.js'; await sozluk.load('kelime');
const d=JSON.parse(fs.readFileSync(process.argv[2]+'/kok.json')); let ok=0,yok=0; const b=[];
for(const [w,r] of d){const k=sozluk.info(w).kok; if(!k) yok++; if(r.includes(k)||r.some(x=>x.replace(/m[ae]k$/,'')===k)) ok++; else b.push(w+':'+k+'≠'+r)}
console.log(d.length,ok,yok,b.slice(0,120).join(' '));
