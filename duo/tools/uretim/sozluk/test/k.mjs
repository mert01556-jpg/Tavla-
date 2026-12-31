import {sozluk} from '../../../../web/js/shared/sozluk.js'; await sozluk.load('kelime');
const g=(h,o)=>{const r=sozluk.anagram(h,o); let s=5; const x=[]; for(let i=0;i<70;i++) x.push(r[(s=s*16807%2147483647)%r.length]); console.log(r.length,x.join(' '))};
g('aeiklmnrstdyu?',{min:3,max:7,common:.6}); g('aeiklmnrstdyuzöşç',{min:3,max:7,common:.6,temel:true}); g('aeiklmnrstdyu',{min:3,max:7,common:.35});
for(const w of 'evden elini kitabı evimiz kediniz sesiniz masadan güzelse kuleyiz annem'.split(' ')) console.log(w,sozluk.common(w).toFixed(2));
