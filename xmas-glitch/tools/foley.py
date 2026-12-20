"""Assemble the Starfall sound library. See ASSETS.md for CC0 sources.
Put the Ogg files and loft.mp3 in $GAME_SCRATCH/steps. Requires scipy, soundfile and ffmpeg.
"""
import os, math, subprocess, json
from pathlib import Path
import numpy as np
import soundfile as sf
from scipy import signal as dsp

rate = 44100
folder = Path(os.environ['GAME_SCRATCH'])/'steps'
dest = Path('public/sound/foley.mp3')
random = np.random.default_rng(401029)
def samples(t):
    return round(rate*t)

def cut(src, pitch=1, maximum=2.1, trim=True, bottom=54, top=11900):
    data, sr = sf.read(folder/(src+'.ogg'), always_2d=True)
    data = data.mean(axis=1)
    data = dsp.resample(data, round(len(data)*rate/(sr*pitch)))
    data = dsp.sosfilt(dsp.butter(2, (bottom, top), 'bandpass', fs=rate, output='sos'), data)
    if trim:
        first = np.argmax(abs(data)>abs(data).max()*.036)
        data = data[max(0,first-samples(.008)):]
    data = data[:samples(maximum)]
    data = data/max(.0001,np.sqrt(np.mean(data*data)))
    data[-samples(.025):] *= np.linspace(1,0,samples(.025))
    return data

def combine(*parts):
    size = max(samples(t)+len(x) for t, _, x in parts)
    y = np.zeros(size)
    for t,gain,x in parts:
        i = samples(t)
        y[i:i+len(x)] += gain*x
    return y

def gain(x):
    # Equalise short sounds over the loudest 75 ms, including the attack.
    n = samples(.075)
    p = np.cumsum(np.r_[0.,x*x])
    return np.sqrt(max(p[n:]-p[:-n])/n)

def impact(family,i):
    return family+'_%03d'%(i%5)

bank = [np.zeros(samples(.078))]
cursor = len(bank[0])
library = {}
def add(name, data, target=.133, loop=False):
    global cursor
    if not loop:
        data[:12] *= np.linspace(0,1,12)
    else:
        # Overlap the two ends so the encoded loop has continuous phase.
        cross = samples(.333)
        ramp = np.linspace(0,np.pi/2,cross)
        data[:cross] = data[-cross:]*np.cos(ramp)+data[:cross]*np.sin(ramp)
        data = data[:-cross]
    data = data*min(target/max(.00001,gain(data)),.673/abs(data).max())
    extra = samples(.066)
    lead = data[-extra:] if loop else np.zeros(extra)
    tail = data[:extra] if loop else np.zeros(extra)
    library.setdefault(name,[]).append([round((cursor+extra)/rate,6),round(len(data)/rate,6)])
    bank.extend([lead,data,tail])
    cursor += 2*extra+len(data)

def resonant_plate(hit):
    # Rectangular, simply supported steel plate. Blend many short deflections
    # instead of striking a single tuned bell underneath each footstep.
    t=np.arange(samples(.52))/rate
    steel=np.zeros_like(t)
    u,v=random.uniform(.245,.785,2)
    for i in range(1,10):
        for j in range(1,9):
            hz=(i*i/1.408+j*j)*random.uniform(39.26,44.933)
            a=np.sin(np.pi*i*u)*np.sin(np.pi*j*v)
            steel+=np.sin(t*2*np.pi*hz)*np.exp(-t*(16.127+.018*hz))*a/(1.+.004*hz)
    y=dsp.fftconvolve(steel,hit[:samples(.017)])
    return y/max(.0001,gain(y))

def compress_noise(x):
    envelope=np.maximum(.25,np.sqrt(np.maximum(0,dsp.fftconvolve(x*x,np.ones(147)/147,mode='same'))))
    return x/np.power(envelope,.57)

# Dry heel, sole settling a little later, and an off-centre layer for the
# substrate. One clip per contact keeps the number of browser voices down.
for i in range(10):
    k=i%5
    r=random.uniform
    dry=cut(impact('footstep_concrete',i),r(.656,.879),top=9000)
    boot=cut('footstep%02d'%i,r(.736,.931),top=7700)
    felt=cut(impact('footstep_carpet',i),r(.691,.861),top=6012)
    wood=cut(impact('footstep_wood',i),r(.713,.922))
    plank=cut(impact('impactPlank_medium',i),r(.65,.85),.619,top=2190)
    ice=cut(impact('footstep_snow',i),r(.857,1.162),.429,top=9874)
    ring=resonant_plate(dry)
    wet=compress_noise(cut('splash_%02d'%([2,3,5,10,14,15,6,7,12,11][i]),r(1.142,1.437),.242,bottom=583,top=10573))
    body=(r(.024,.056),.518,boot)
    add('stone',combine((0,.687,dry),body,(.012,.259,felt)))
    add('wet',combine((0,.711,dry),(.016,.189,wet),body,(.061,.173,ice)))
    snow=dsp.sosfilt(dsp.butter(2,1734,'highpass',fs=rate,output='sos'),ice)
    friction=dsp.sosfilt(dsp.butter(2,1770,'highpass',fs=rate,output='sos'),boot)
    add('snow',combine((0,.534,ice),(.007,.364,felt),(.061,.296,boot),(.023,.596,snow),(.097,.629,friction)))
    add('carpet',combine((0,.641,felt),(.033,.238,boot)),.113)
    add('oak',combine((0,.886,wood),(.042,.317,plank),(.073,.153,boot)))
    add('iron',combine((0,.521,wood),(.009,.647,ring),(.042,.459,boot)))
    if i<5:
        add('runner',combine((0,1.167,ring),(.051,.573,boot),(.013,.341,dry)),.122)
        chime = cut(impact('impactBell_heavy',i),.799+.027*i,1.8,top=6763)
        add('bell',chime)
        add('tooth',cut(impact('impactMetal_light',i),r(.47,.786),.489,top=5216),.085)
        add('glass',cut(impact('impactGlass_light',i),r(.381,.64),.566,top=6338),.081)
    if i<4:
        add('sleeve',cut('cloth'+str(i+1),r(.85,1.1),.678,top=8448),.107)
    if i<3:
        add('page',cut('bookFlip'+str(i+1),r(.811,.974),.941,top=8413))
        add('hinge',cut('creak'+str(i+1),r(.59,.746),1.508,top=4632),.091)
for src in ['metalClick','metalLatch','beltHandle1','beltHandle2']:
    add('latch',cut(src,.812,1.163,top=8712))
for src in ['clothBelt','clothBelt2','handleSmallLeather','handleSmallLeather2']:
    add('strap',cut(src,.896,.857,top=6866),.124)
for src in ['doorOpen_1','doorOpen_2']:
    add('bolt',cut(src,.673,2.741,top=6854),.157)
# A polarized ringer with slightly unequal brass gongs. The short-short-
# short-long sentence is Nell's old signal through the bedroom wall.
def bedroom_wall():
    parts=[]
    for start,count in [(0.,6),(.36,6),(.72,6),(1.36,21)]:
        for i in range(count):
            t=np.arange(samples(.67))/rate
            at=start+.03318*i+random.uniform(0,.0028)
            material=cut(impact('impactMetal_light',i),random.uniform(1.07,1.332),.128,top=7400)
            x=np.zeros_like(t)
            modes=([(887,1.),(1477,.52),(2479,.78),(3752,.53),(4697,.31),(6722,.16)],
                   [(1037,.81),(1739,.44),(2827,.72),(4231,.36),(5758,.34),(7306,.19)])[i%2]
            for f,a in modes:
                w=2*np.pi*f*t
                x+=a*(np.sin(w)+.56*np.sin(w*1.0047))*np.exp(-(6.3+.0026*f)*t)
            x*=np.minimum(t*1183,1.)*np.minimum(1.,(.67-t)*70)
            x+=.143*random.normal(0,1,len(t))*np.exp(-222*t)
            parts.extend([(at,random.uniform(.79,1.),x),(at,.18,material)])
    return combine(*parts)
add('ringer',bedroom_wall(),.164)
# A stereo flock breaks left and right. Preserve the two channels as a
# matched pair, spatialised in the engine at different parts of the flock.
doves,sr=sf.read(folder/'loft.mp3',always_2d=True)
doves = doves[round(1.011*sr):round(3.459*sr)]
doves = dsp.resample(doves, round(len(doves)*rate/sr), axis=0)
doves = dsp.sosfilt(dsp.butter(5, (232,12810), 'bandpass', fs=rate, output='sos'), doves,axis=0)
doves[:samples(.019)] *= np.linspace(0,1,samples(.019))[:,None]
doves[-samples(.416):] *= np.linspace(1,0,samples(.416))[:,None]
for side,data in zip(['A','B'],doves.T):
    add('wings'+side,data.copy(),.119)
add('rain',cut('loop_rain',.977,8,False,213,9270),.142,True)
add('river',cut('loop_water_02',.731,11,False,66,5811),.132,True)

audio = np.concatenate(bank)
wav = folder/'foley.wav'
sf.write(wav,audio,rate,subtype='PCM_24')
subprocess.run(['ffmpeg','-v','error','-y','-i',str(wav),'-codec:a','libmp3lame','-b:a','144k','-map_metadata','-1',str(dest)],check=True)
decoded,sr = sf.read(dest)
assert sr == rate and abs(len(decoded)-len(audio))<6
# Check the actual file delivered in the build, including codec overshoot.
for name,clips in library.items():
    rms=[];peak=[]
    for start,duration in clips:
        x=decoded[samples(start):samples(start+duration)]
        rms.append(20*math.log10(gain(x)))
        peak.append(20*math.log10(np.max(abs(dsp.resample_poly(x,4,1)))))
        assert rms[-1]>-33 and peak[-1]<-1.4
    print(f'{name:9} {len(clips):2d}   attack {min(rms):5.1f} … {max(rms):5.1f},   peak {max(peak):5.1f}')
Path('src/samples.json').write_text(json.dumps(library,separators=(',',':'))+'\n')
print(sum(map(len,library.values())), 'takes',round(cursor/rate,2),'seconds',dest.stat().st_size,'bytes')
