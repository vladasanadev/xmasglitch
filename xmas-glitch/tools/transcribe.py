"""Local speech comparison for pickups. Staging and audition files stay outside the game."""
import json,os,re
from pathlib import Path
from difflib import SequenceMatcher
import mlx_whisper
import numpy as np
import mlx.core as mx
base=Path(os.environ['GAME_SCRATCH'])
model=next((Path.home()/'.cache/huggingface/hub/models--mlx-community--whisper-small.en-mlx/snapshots').glob('*/weights.npz')).parent
mx.set_cache_limit(300*1024**2)
lines=json.loads((base/'voices.json').read_text())
def clean(x):return re.sub('[^a-z]','',x.lower().replace('404','fourohfour').replace('four hundred and four','fourohfour'))
for i,row in enumerate(lines):
 src=base/'takes'/(row['id']+'.wav')
 target=src.with_suffix('.json')
 if not src.exists():continue
 if target.exists() and target.stat().st_mtime>=src.stat().st_mtime:continue
 result=mlx_whisper.transcribe(str(src),path_or_hf_repo=str(model),language='en',word_timestamps=True,verbose=None,temperature=0.)
 text=result['text']
 words=[(w['word'],round(w['start'],3),round(w['end'],3)) for item in result['segments'] for w in item.get('words',[])]
 score=SequenceMatcher(None,clean(text),clean(row['text'])).ratio()
 target.write_text(json.dumps({'spoken':text,'match':score,'words':words}))
 if score<.982:print(i,round(score,3),text,flush=True)