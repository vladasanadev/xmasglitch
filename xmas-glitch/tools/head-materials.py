"""Download only the needed materials from the CC0 face library for offline packing."""
import os, re, sys, struct, zipfile, subprocess, zlib
from pathlib import Path
base=Path(os.environ['GAME_SCRATCH'])/'heads'
base.mkdir(exist_ok=True,parents=True)
sources=[
    ('skins01','young_lightskinned_female_diffuse_Ginger2.png','sister'),
    ('skins01','old_eurasian_female_diffuse.png','postmistress'),
    ('makehuman_system_assets','middleage_darkskinned_male_diffuse.png','conductor'),
    ('makehuman_system_assets','young_darkskinned_female_diffuse.png','baker'),
    ('makehuman_system_assets','old_lightskinned_male_diffuse.png','elder')
]
def part(pack,segment,max_bytes,host='files'):
    origin=f'https://{host}.makehumancommunity.org/asset_packs/{pack}/{pack}_cc0.zip'
    return subprocess.check_output(['curl','-fsSL','--retry','2','--max-time','62','--max-filesize',str(max_bytes),'--range',segment,origin])
for pack,name,key in sources:
    out=base/(key+'.png')
    if out.exists(): continue
    head=base/(pack+'.headers')
    tail=base/(pack+'.tail')
    if not head.exists() or not tail.exists():
        url=f'https://files.makehumancommunity.org/asset_packs/{pack}/{pack}_cc0.zip'
        subprocess.run(['curl','-fsSL','--range','-334225','--max-filesize','1800000','-D',str(head),url,'-o',str(tail)],check=True)
    start=int(re.search(r'content-range: bytes (\d+)-',head.read_text(),re.I).group(1))
    with zipfile.ZipFile(tail) as z:
        info=next(i for i in z.infolist() if i.filename.endswith('/'+name))
        begin=start+info.header_offset
        length=info.compress_size
        for host in ('files','files2'):
            try:
                block=part(pack,f'{begin}-{begin+length+1023}',length+1040,host)
                if block[:4]!=b'PK\x03\x04': raise IOError('Missing member '+key)
                offset=30+sum(struct.unpack_from('<HH',block,26))
                data=zlib.decompress(block[offset:offset+length],-15)
                if zlib.crc32(data)!=info.CRC: raise IOError('Corrupt response')
                out.write_bytes(data)
                print(key,len(data),flush=True)
                break
            except Exception as e:
                if host=='files2':raise
                print(key,'retrying on mirror',str(e)[0:80])
raw='https://raw.githubusercontent.com/makehumancommunity/makehuman/master/makehuman/data/'
def acquire(source):
    out=base/source.replace('targets/expression/units/','').replace('targets/macrodetails/','').replace('3dobjs/','').replace('/','-')
    if not out.exists():
        subprocess.run(['curl','-fsSL','--retry','2','--max-time','42',raw+source,'-o',str(out)],check=True)
acquire('3dobjs/base.obj')
for shape in ['caucasian-female-young','asian-female-old','african-male-young','african-female-young','caucasian-male-old']:
    acquire('targets/macrodetails/'+shape+'.target')
for group in ('caucasian','african','asian'):
    for shape in ['eye-left-closure','eye-right-closure','eyebrows-left-inner-up','eyebrows-right-inner-up','mouth-open','mouth-pursing','mouth-corner-puller']:
        acquire('targets/expression/units/'+group+'/'+shape+'.target')