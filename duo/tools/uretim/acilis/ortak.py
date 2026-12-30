import numpy as np
W,H=1200,2500; HF=30.0; F=W/2/np.tan(np.radians(HF/2)); HOR=H*.45; CAM=(0,-3.45,1.02)
def lin(h):
    h=h.lstrip('#'); return tuple((lambda c:c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4)(int(h[i:i+2],16)/255) for i in (0,2,4))
def ton(c,ex=1.0):
    c=np.maximum(c*ex,0); k=.8; m=c.max(-1,keepdims=True); mm=np.where(m>k,k+(1-k)*np.tanh((m-k)/(1-k)),m); c=c*(mm/np.maximum(m,1e-6)); w=np.clip((m-1.2)/3,0,.7); c=c+(mm-c)*w
    s=np.where(c<=.0031308,c*12.92,1.055*np.maximum(c,1e-9)**(1/2.4)-.055); return (np.clip(s,0,1)*255+.5).astype('uint8')
