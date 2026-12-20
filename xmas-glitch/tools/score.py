"""Render the two phase-locked arrangements of The Last Five Seconds."""
import numpy as np, sys, functools, wave, math
from pathlib import Path
R=32000
rng=np.random.default_rng(404)
beat=.25
N=R*72
tau=np.pi*2
@functools.lru_cache(None)
def voice(kind,n):
    hz=440*2**((n-69)/12)
    T={'bow':2.5,'mallet':2.45,'harp':1.5,'sleigh':.21,'low':1.62,'kick':.61,'tick':.25,'bass':.67,'pulse':.51,'choir':2.7}[kind]
    t=np.arange(int(R*T),dtype=np.float32)/R
    a=t*tau*hz
    sin=np.sin
    exp=np.exp
    noise=rng.normal(size=len(t)).astype('f')
    if kind=='mallet':
        tone=sin(a)+.32*sin(a*2.005)*exp(-2*t)+.27*sin(a*3.987)*exp(-6*t)+.09*sin(a*5.41)*exp(-12*t)
        v=(tone*exp(-2*t)+noise*exp(-150*t)*.048)*(1-exp(-950*t))
    if kind=='harp':
        v=(sin(a)+.55*sin(2.002*a)+.25*sin(3*a)+.12*sin(5.014*a))*exp(-4*t)*(1-exp(-450*t))
    if kind in ('bow','choir'):
        v=np.zeros_like(t)
        for det in [-.0059,-.002,.002,.0065]:
            p=a*(1+det)+rng.uniform(0,6)+.17*sin((31+det*370)*t+rng.uniform(0,6))
            for h in range(1,10):
                v+=sin(p*h+rng.uniform(-.28,.28))*(1/h**1.39 if kind=='bow' else (1 if h==1 else .35 if 550<h*hz<970 else .04)/h**.55)
        v*=.36*(1-exp(-5*t))*np.clip((T-t)/1.05,0,1)*(.9+.1*sin(t*6))
    if kind=='sleigh':
        v=sum(sin(t*tau*(p+n*3.27)) for p in [2773,3301,5417,6072,7959,9448])*.19
        v=(v+.1*noise)*exp(-24*t)*(1-exp(-710*t))
    if kind=='kick':
        v=sin(t*290+9.6*(1-exp(-41*t)))*exp(-8*t)+.07*noise*exp(-210*t)
    if kind=='tick':v=(noise-np.roll(noise,1))*.34*exp(-35*t)
    if kind=='low':
        v=np.tanh(sin(a)*1.28+sin(a*1.009)+.5*sin(a*2)+.18*sin(a*3.02))*(1-exp(-10*t))*np.clip((1.59-t)/.43,0,1)
    if kind=='bass':
        v=np.tanh(1.15*sin(a)+.85*sin(a*.994)+sin(2*a+.45*sin(7*a))*.4+sum(sin(a*h)/h for h in range(3,17))*.82)*(1-exp(-60*t))*exp(-4.2*t)
    if kind=='pulse':
        v=np.tanh(sin(a)+.6*sin(a*2+.78*sin(3*a))+.34*sin(a*4.02))*(1-exp(-130*t))*exp(-7*t)
    v*=np.clip((T-t)*35,0,1)
    return v.astype('f')
chords=[[38,57,62,65,69],[34,53,58,62,69],[41,57,60,65,69],[36,55,60,64,67],
 [31,55,58,62,65],[34,53,57,62,65],[33,52,57,62,64],[33,52,57,61,64]]
# Eighth-note grid, 6/8, D minor. Each third pass opens into the relative major.
mel=[[81,0,79,77,0,74],[77,0,0,74,0,72],[69,72,77,81,0,84],[79,0,0,76,0,72],
 [74,0,77,79,0,82],[81,0,77,74,0,70],[76,0,74,69,72,74],[73,0,0,76,79,81],
 [86,0,0,81,84,81],[82,0,81,77,0,74],[81,0,84,89,0,88],[84,0,79,76,0,72],
 [70,74,79,82,0,81],[77,0,74,70,0,69],[69,73,76,79,0,76],[74,0,0,0,0,0]]
def render(dark):
    out=np.zeros((N,2),'f')
    def add(kind,n,k,amp,pan=0):
        v=voice(kind,n)
        s=int(beat*R*k)%N
        g=np.array([math.sqrt(1-pan),math.sqrt(1+pan)],'f')*amp
        length=min(N-s,len(v))
        out[s:s+length]+=v[:length,None]*g
        if s+length==N:out[:len(v)-length]+=v[length:,None]*g
    for b in range(48):
        row=b%16
        c=chords[b%8] if row!=15 else chords[0]
        if row==14:c=chords[7]
        bar=b*6
        phrase=b//16
        for j,p in enumerate(mel[row]):
            k=bar+j
            if p and not (phrase==1 and j%3==2):
                add('mallet',p,k,.11 if dark else .28,.24*np.cos(k))
                if dark:
                    add('pulse',p-12,k,.27,-.15)
                    add('pulse',p-12,k+1.5,.08,.61)
                else:
                    add('mallet',p,k+1.5,.052,.55)
                    if b>=8:add('harp',p-12,k,.19,-.22)
                    if phrase==2 and j==0:add('choir',p-12,k,.14,-.13)
            if dark:
                if j in (0,3) or (phrase!=0 and j==5):add('kick',41,k,.51)
                if j in (2,3,5) or phrase==2:add('tick',60+j,k,.076 if j!=3 else .23,.33*(-1)**j)
                if j!=3:add('bass',c[0]+(12 if j==4 else 0),k,.28 if j<2 else .19)
                if b>7:add('pulse',c[[1,2,3,2,4,2][j]],k,.094,-.44*(-1)**j)
            else:
                add('harp',c[[0,1,2,4,3,2][j]],k,.22 if j==0 else .115,(-.52+.17*j))
                if b%16>=4 or phrase==2:add('sleigh',(b+j)%6,k,.091 if j in (0,3) else .04,.44*(-1)**j)
        if dark:
            add('low',c[0]-12 if c[0]>35 else c[0],bar,.28)
            add('bow',c[1]-12,bar,.105,.44)
            add('bow',c[2]-12,bar,.09,-.44)
        else:
            for j,p in enumerate(c):
                add('bow',p if j!=1 else p-12,bar+.017*j,.14 if j==0 else .078,(j-2)*.31)
            add('choir',c[3],bar,.09)
    # Circular room tail: the same impulse feeds across the loop boundary.
    for ch in range(2):
        ir=np.zeros(N,'f');ir[0]=1
        for d in (.037,.076,.147,.243,.363):
            ir[int((d+.006*ch)*R)]=.094
        t=np.arange(R*3)/R
        ir[R//32:3*R+R//32]+=rng.normal(size=len(t))*.005*np.exp(-t*2.95)
        out[:,ch]=np.fft.irfft(np.fft.rfft(out[:,ch])*np.fft.rfft(ir),N)
    out=np.tanh(out*(.84 if dark else 1.19))*.84
    print(dark,np.sqrt((out**2).mean()),np.max(np.abs(out)),flush=True)
    with wave.open(str(Path(sys.argv[1])/('fault.wav' if dark else 'carol.wav')),'wb') as f:
        f.setparams((2,2,R,0,'NONE',''));f.writeframes((out*32767).astype('<i2').tobytes())
for dark in [False,True]:render(dark)
