"""Offline takes using MLX Audio VoiceDesign. No voice references are used."""
import json
import os
import time
from pathlib import Path
import numpy as np
import soundfile as sf
import mlx.core as mx
from mlx_audio.tts.utils import load_model

cast = [
    "A woman in her early thirties. Low, warm, slightly husky alto, soft North American English, restrained and quietly determined, hiding a great deal of pain. Intimate natural film dialogue. Dry studio recording.",
    "A young adult woman with a delicate lilting, slightly airy voice. Higher register, American English. Gentle, wry, a smile just beneath the words, trying to be brave. Intimate natural conversation. Clear dry studio take.",
    "An older woman postmaster in her sixties. Rich, lightly gravelly English contralto with a gentle Northern English accent. Speaks with a dry, conspiratorial wit, briskly. Clear studio dialogue.",
    "A friendly woman in her late thirties with a bright, relaxed, warm American English voice. Measured, thoughtful, telling a secret to a close friend. Intimate studio dialogue.",
    "An older male railway conductor with a soft, deep, resonant bass voice and a London English accent. Unhurried, weary but reassuring. Clear film dialogue, dry close microphone.",
    "Male American voice, early fifties. Soft grainy baritone, quiet, shaky, loving. Urgently leaving a message for his daughters. Natural dialogue, close microphone."
]
scratch=Path(os.environ['GAME_SCRATCH'])
script=json.loads((scratch/'voices.json').read_text())
dest=scratch/'takes'
dest.mkdir(exist_ok=True)
source=next((Path.home()/'.cache/huggingface/hub/models--mlx-community--Qwen3-TTS-12Hz-1.7B-VoiceDesign-8bit/snapshots').glob('*/model.safetensors')).parent
model=load_model(str(source))
mx.set_cache_limit(256*1024**2)
indices=os.environ.get('TAKES','')
for k in (map(int,indices.split(',')) if indices else range(len(script))):
    row=script[k]
    name=dest/(row['id']+os.environ.get('SUFFIX','')+'.wav')
    if name.exists():continue
    actor=row['actor']
    mx.random.seed([274,821,315,4308,622,4094][actor]+int(os.environ.get('TWEAK',int(k in (0,10,23,27,28)))))
    text=row['text'].strip('“”').replace('404','four oh four').replace('’',"'")
    if k in (10,23,27,28):text=' '+text
    start=time.monotonic()
    results=list(model.generate_voice_design(text=text,instruct=cast[actor],language='English',
        temperature=.675,top_k=31,top_p=.891,max_tokens=max(65, int(len(text)*1.54)+43)))
    audio=np.concatenate([np.asarray(r.audio,dtype=np.float32).flatten() for r in results])
    if not np.isfinite(audio).all() or np.max(np.abs(audio))<.02:raise ValueError('Invalid audio '+name.name)
    sr=results[0].sample_rate
    sf.write(name,audio*.88/np.max(abs(audio)),sr,subtype='PCM_24')
    print(k,row['name'],name.name,round(len(audio)/sr,2),'seconds in',round(time.monotonic()-start,1),flush=True)
    mx.clear_cache()