import json,wave,numpy as np
I=json.load(open('ev.json'));R=44100;N=int(I['T']*R);o=np.zeros(N+R*2);r=np.random.default_rng(3)
def add(t,x,g):
    a=int(t*R)
    if a<N:x=x[:len(o)-a];o[a:a+len(x)]+=g*x
def tone(f,d,k=6,h=.3):t=np.arange(int(d*R))/R;return (np.sin(6.2832*f*t)+h*np.sin(12.566*f*t))*np.exp(-k*t)*np.minimum(1,t*200)
b=60/104;ch=[[220,261.6,329.6],[174.6,220,261.6],[261.6,329.6,392],[196,246.9,293.7]];i=0
while i*b<I['T']:
    c=ch[i//4%4];t=np.arange(int(.25*R))/R;add(i*b,np.sin(6.2832*(48*t+9*(1-np.exp(-28*t))))*np.exp(-14*t),.30)
    add(i*b+b/2,r.standard_normal(1800)*np.exp(-np.arange(1800)/300),.035);add(i*b,tone(c[0]/2,b,3),.13)
    for k in range(2):add(i*b+k*b/2,tone(c[(i*2+k)%3]*2,.5),.055)
    i+=1
def fx(k):
    if k=='whoosh':n=int(.4*R);x=np.convolve(r.standard_normal(n),np.ones(24)/24,'same');return x*np.sin(np.linspace(0,3.14,n))**2,.5
    if k=='buzz':return np.sign(tone(130,.4,4)),.10
    if k=='ok':return np.concatenate([tone(659,.12,8),tone(988,.6,5)]),.24
    return tone({'pop':620,'tick':1000,'key':820}[k],.16,24),.2
for t,k in I['ev']:x,g=fx(k);add(t,x,g)
o=o[:N];f=int(1.2*R);o[-f:]*=np.linspace(1,0,f);o=np.tanh(o*1.2);o*=.8/abs(o).max()
w=wave.open('m.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(R);w.writeframes((o*32767).astype('<i2').tobytes())
