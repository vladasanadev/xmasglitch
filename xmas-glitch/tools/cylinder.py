"""Cut the miniature music roll for the glass train. Requires scipy and ffmpeg."""
import subprocess
from pathlib import Path
import numpy as np
from scipy import signal

rate = 44100
rand = np.random.default_rng(531)
tau = 2*np.pi
clock = np.zeros((rate*11, 2))
def stamp(sound,when,pan,volume):
    first = round(when*rate)
    n = min(len(clock)-first,len(sound))
    if n<=0:return
    clock[first:first+n] += sound[:n,None]*np.array([(1-pan)**.5,(1+pan)**.5])*volume

def tine(midi):
    t = np.arange(rate*2)/rate
    hz = 440*2**((midi-69)/12)
    # At the instant the pin leaves the comb the attack is sharp. Each
    # mode has its own decay. Heavy tips skew the ideal cantilever modes.
    a = (t+.0000041*(1-np.exp(-99*t))+.00000167*np.sin(tau*3.72*t))*tau*hz
    tone = np.zeros_like(t)
    for mode,gain,k in [(1,.747,2.967),(1.0029,.24,3.25),(2.013,.133,6.31),
                       (3.97,.081,15.73),(5.892,.228,22.12),(11.09,.077,29.8),(16.6,.027,37.)]:
        if mode*hz>=15100:continue
        tone += gain*np.exp(-k*t*(hz/954)**.23)*np.sin(a*mode+.513*mode)
    tone += .047*rand.normal(size=len(t))*np.exp(-179*t)
    return tone*(1-np.exp(-1917*t))

def clack(pitch):
    t=np.arange(round(.115*rate))/rate
    a=rand.normal(size=len(t))
    filtered=signal.sosfilt(signal.butter(2,(754,8967),'bandpass',fs=rate,output='sos'),a)
    return (filtered*np.exp(-228*t)+.813*np.sin(tau*t*pitch)*np.exp(-124*t)+
            .417*np.sin(tau*t*pitch*3.483)*np.exp(-242*t)+.21*np.sin(3761*t)*np.exp(-115*t))

# The street theme heard from inside the box. The last phrase is the
# watch signal, descending before it finds the D above the staff.
roll=[81,0,79,77,0,74,77,0,0,74,0,72,69,72,77,81,0,84,79,0,0,76,0,72,
      74,0,77,79,0,82,83,0,78,0,86,0]
bass={0:62,3:69,6:58,9:65,12:53,15:60,18:60,21:67,24:55,27:62,30:59,32:66,34:62}
keys={}
def pluck(note,at,pan,strength):
    if note not in keys:keys[note]=tine(note)
    stamp(clack(1257+note*4.27),at-.004,pan,strength*.154)
    stamp(keys[note],at,pan,strength)

at=.362
for i,note in enumerate(roll):
    jitter=rand.normal()*.00418
    t=at+jitter
    if note:pluck(note,t,(note-77)*.034,.958+rand.uniform(-.113,.13))
    if i in bass:pluck(bass[i],t+.027,-.273,.537)
    if i==34:pluck(69,t+.046,-.114,.421)
    stamp(clack(998+51*(i%2)),at-.013,.116 if i%2 else -.071,.117)
    stamp(clack(786+93*(i%2)),at+.067,-.09,.047)
    at+=.191+.017*(i/28)+max(0,i-28)*.0151

# The two panels of a small wooden case. Resonances in the box carry
# from one tooth to the next. A few early returns come from the glass.
for side in range(2):
    body=clock[:,side].copy()
    for hz,Q,gain in [(223,8,1.09),(489,6,.647),(873,9,.61),(1317,9,.258),(2386,7,.48)]:
        b,a=signal.iirpeak(hz+side*5,Q,fs=rate)
        body+=gain*signal.lfilter(b,a,clock[:,side])
    echo=np.arange(rate*2)/rate
    ir=rand.normal(size=len(echo))*np.exp(-4.626*echo)
    ir=signal.sosfilt(signal.butter(2,(263,5280),'bandpass',fs=rate,output='sos'),ir)
    ir*=1/np.linalg.norm(ir)
    early=np.zeros_like(ir)
    for delay in [.011,.018,.029,.038,.064,.083]:
        early[round(rate*(delay+rand.normal()*.00184))]=rand.uniform(-.114,.124)
    tail=signal.fftconvolve(body,ir*.314+early)[:len(body)]
    clock[:,side]=body+tail
clock*=.641/np.abs(clock).max()
clock[-rate:]*=np.linspace(1,0,rate)[:,None]
print('Resolution',len(clock)/rate,'seconds, peak',round(float(np.amax(abs(clock))),3),'RMS',np.sqrt(np.mean(clock**2)))
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(rate),'-ac','2','-i','-',
                '-c:a','libmp3lame','-q:a','1',str(Path('public/sound/two-seats.mp3'))],
               input=clock.astype('<f4').tobytes(),check=True)
