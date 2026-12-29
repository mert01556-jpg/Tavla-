import numpy as np,subprocess,json,re,os,librosa,sys,warnings;warnings.filterwarnings('ignore')
import soundfile as sf
SR=44100;OUT='/home/user/Tavla-/duo/web/assets/music/';PAD=.5
def load(f): 
    a=subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout;return np.frombuffer(a,np.float32).reshape(-1,2).astype(np.float64)
# ad: dosya, A bölgesi (t0,t1), L (s) veya None=yerel döngü, xf (s)
T={'menu':('dl/Dream_Culture.mp3',(79.0,82.0),75.428571,.12,0),
 'night':('dl/Neon_Laser_Horizon.mp3',(26.5,30.5),85.5,.05,0),
 'calm':('dl/Wholesome.mp3',(208,214),75.0,.12,0),
 'adventure':('dl/Journey_To_Ascend.mp3',(41,46),82.7586,.10,.05),
 'sky':('dl/Frozen_Star.mp3',(0.1,.9),87.272727,.08,.02),
 'dream':('dl/Windswept.mp3',(53.8,56.4),100.25,.15,1.2),
 'mystery':('dl/Harpogg.ogg',None,None,0,0)}
meta={}
for n in (sys.argv[1:] or T):
    f,rg,L,xf,slack=T[n];y=load(f);m=y.mean(1).astype(np.float32)
    if L is None:
        # arp: dairesel yankı ile döngü yerindeki kesik kuyruklar doğal söner
        body=y.copy();x=int(.03*SR);body[-x:]*=np.cos(np.linspace(0,np.pi/2,x))[:,None]
        rn=np.random.default_rng(5);t=np.arange(int(1.8*SR))/SR;ir=rn.standard_normal((len(t),2))*np.exp(-t/.42)[:,None]*np.minimum(1,t/.012)[:,None]
        fr=np.fft.rfftfreq(len(body),1/SR);IR=np.fft.rfft(ir,len(body),axis=0)*(1/(1+(fr/3200)**2)*(fr**2/(fr**2+180**2)))[:,None];wet=np.fft.irfft(np.fft.rfft(body,axis=0)*IR,len(body),axis=0)
        body=body+wet*(.42*np.sqrt((body**2).mean()/(wet**2).mean()));info='yerel döngü'
    else:
        h=64;env=librosa.onset.onset_strength(y=m[int((rg[0]-6)*SR if rg[0]>6 else 0):int((rg[1]+7)*SR)],sr=SR,hop_length=h,n_fft=1024,lag=8)
        off=(rg[0]-6 if rg[0]>6 else 0)
        i0=int((rg[0]-off)*SR/h);i1=int((rg[1]-off)*SR/h);A=off+(i0+int(env[i0:i1].argmax()))*h/SR
        if slack: # ince ayar: vuruş zarflarını hizala
            w0=int(max(0,A-4)*SR);w1=int((A+6)*SR);e1=librosa.onset.onset_strength(y=m[w0:w1],sr=SR,hop_length=h,n_fft=1024,lag=8);best=[]
            s0=int((L-slack)*SR);e2=librosa.onset.onset_strength(y=m[w0+s0:w1+s0+int(2*slack*SR)],sr=SR,hop_length=h,n_fft=1024,lag=8)
            k=np.ones(9)/9;e1=np.convolve(e1,k,'same');e2=np.convolve(e2,k,'same');z=e1-e1.mean()
            cc=[np.corrcoef(z,e2[j:j+len(z)])[0,1] for j in range(0,len(e2)-len(z))];j=int(np.argmax(cc));L=(s0+j*h)/SR;info=f'onset r={max(cc):.2f}'
        else: info='tempo ızgarası'
        # atak anından hemen önce dik
        a=int((A-.018)*SR);b=a+int(round(L*SR));x=int(xf*SR);x=min(x,a);t=np.linspace(0,1,x)[:,None]
        # ince faz hizası
        w=int(.25*SR);seg=m[a:a+w] if n!='sky' else m[a:a+w];r=int(.004*SR);cc=[np.dot(seg,m[b+k:b+k+w])/(np.linalg.norm(m[b+k:b+k+w])*np.linalg.norm(seg)+1e-9) for k in range(-r,r+1)];k=int(np.argmax(cc))-r;c0=max(cc)
        if c0>.6: b+=k
        body=y[a:b].copy();corr=np.corrcoef(m[a-x:a],m[b-x:b])[0,1] if x else 0
        if corr>.5: body[-x:]=y[b-x:b]*(1-t)+y[a-x:a]*t
        else: body[-x:]=y[b-x:b]*np.cos(t*np.pi/2)+y[a-x:a]*np.sin(t*np.pi/2)
        info+=f' A={A:.3f} L={(b-a)/SR:.4f} fazr={c0:.2f}({k}) xfr={corr:.2f}'
    N=len(body);p=int(4*SR)
    tile=np.concatenate([body[-p:],body,body[:p]]);sf.write('/tmp/_%s.wav'%n if 0 else f'loops/{n}_raw.wav',tile,SR,subtype='FLOAT')
    lufs=lambda f:float(re.findall(r'I:\s+(-?[\d.]+) LUFS',subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',f,'-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr)[-1])
    g=-18-lufs(f'loops/{n}_raw.wav')
    for it in range(2):
        subprocess.run(['nice','-n','10','ffmpeg','-y','-v','error','-i',f'loops/{n}_raw.wav','-af',f'highpass=f=28,volume={g}dB,alimiter=limit=0.8:attack=4:release=80:level=0','-c:a','pcm_f32le',f'loops/{n}_n.wav'],check=True);g+=-18-lufs(f'loops/{n}_n.wav')
    z,_=sf.read(f'loops/{n}_n.wav');q=int(PAD*SR);out=z[p-q:p+N+q];sf.write(f'loops/{n}.wav',out,SR,subtype='PCM_24')
    subprocess.run(['nice','-n','10','ffmpeg','-y','-v','error','-i',f'loops/{n}.wav','-map_metadata','-1','-c:a','libmp3lame','-b:a','96k','-joint_stereo','1','-compression_level','0',OUT+n+'.mp3'],check=True)
    print(n,info,f'N={N} dur={N/SR:.6f} gain={g:.1f} peak={abs(out).max():.2f}',os.path.getsize(OUT+n+'.mp3'),flush=True)
    meta[n]=N/SR
print(json.dumps(meta))
