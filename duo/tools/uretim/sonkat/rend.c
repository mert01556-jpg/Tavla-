#define TSF_IMPLEMENTATION
#include "tsf.h"
#include <stdio.h>
#include <stdlib.h>
// girdi: metin olaylar "zaman tur kanal a b" (sn); tur: n(ota ac) f(kapat) p(rogram) c(ontrol) b(end) ; cikti: float32 stereo ham
int main(int c,char**v){ tsf*f=tsf_load_filename(v[1]); if(!f){puts("sf yok");return 1;} int sr=44100; tsf_set_output(f,TSF_STEREO_INTERLEAVED,sr,0); tsf_set_max_voices(f,256); FILE*in=fopen(v[2],"r"),*o=fopen(v[3],"wb"); double sure=atof(v[4]); long pos=0; double t; char k; int ch,a,b; float buf[2048];
 #define ILER(T) { long h=(long)((T)*sr); while(pos<h){ int n=h-pos>1024?1024:h-pos; tsf_render_float(f,buf,n,0); fwrite(buf,8,n,o); pos+=n; } }
 while(fscanf(in,"%lf %c %d %d %d",&t,&k,&ch,&a,&b)==5){ ILER(t); if(k=='n')tsf_channel_note_on(f,ch,a,b/127.f); else if(k=='f')tsf_channel_note_off(f,ch,a); else if(k=='p')tsf_channel_set_presetnumber(f,ch,a,b); else if(k=='c')tsf_channel_midi_control(f,ch,a,b); else if(k=='b')tsf_channel_set_pitchwheel(f,ch,a);} ILER(sure); fclose(o); return 0; }
