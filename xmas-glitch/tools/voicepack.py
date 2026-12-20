"""Print dry, peak-safe mono dialogue. Add telephone and room effects live."""
from pathlib import Path
from scipy.signal import sosfilt, butter, resample_poly
import soundfile as sf
import json,subprocess,os,numpy as np
base=Path(os.environ['GAME_SCRATCH'])
out=Path('public/sound/voice')
out.mkdir(exist_ok=True,parents=True)
script=json.loads((base/'voices.json').read_text())
duration=0
peaks=[]
speaking=[]
cuts={3:.93,7:.85,10:.93,23:1.48,27:.97,28:1.079}
for i,row in enumerate(script):
    name=row['id']
    src=base/'takes'/(name+'.wav')
    x,sr=sf.read(src)
    x=x[int(cuts.get(i,0)*sr):]
    x=sosfilt(butter(2,77,btype='highpass',fs=sr,output='sos'),x)
    x=sosfilt(butter(2,10100,btype='lowpass',fs=sr,output='sos'),x)
    x[:120]*=np.linspace(0,1,120)
    x[-400:]*=np.linspace(1,0,400)
    frames=sr//50
    def rms(a):
        energy=np.mean(a[:len(a)//frames*frames].reshape(-1,frames)**2,1)
        return np.sqrt(energy[energy>max(energy)*.005].mean())
    a=.128*x/rms(x)
    x=.727*np.tanh(a/.736)
    if abs(x[-1])>.001 or abs(x[0])>.001:raise ValueError('Cut syllable')
    x=np.pad(x,(630,1360))
    dst=out/(name+'.mp3')
    subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-f','f32le','-ar',str(sr),'-ac','1','-i','-','-b:a','80k','-map_metadata','-1',str(dst)],
        input=x.astype('float32').tobytes(),check=True)
    decoded,rate=sf.read(dst)
    peak=20*np.log10(abs(resample_poly(decoded,4,1)).max())
    if peak> -1.15:raise ValueError('True peak too high '+name)
    duration+=len(decoded)/rate
    peaks.append(peak)
    speaking.append(20*np.log10(rms(decoded)))
print(len(peaks),'lines,',round(duration,2),'seconds, maximum true peak',round(max(peaks),2),'dBTP. Active speech RMS range',round(min(speaking),1),round(max(speaking),1))