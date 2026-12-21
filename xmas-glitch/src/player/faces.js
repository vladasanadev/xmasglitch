import {media} from '../media.js'
import * as T from 'three'
import {distantHead,headwear} from './knit.js'
import {dentition} from './dentition.js'
import {skinGLSL} from './complexion.js'
import {portraitSurface} from './subdivision.js'
import {acting} from './acting.js'
import {eyes,globe} from './cornea.js'
import {lashLine,arch} from './lashes.js'
import {nellsHair,silverHair} from './coiffure.js'
import {roll,fleece} from './groom.js'
import {movingFace,groom} from './visage.js'
import {dressHead,collar} from './tailor.js'
import {clamp,smooth,random} from '../adventure/math.js'

const roles=['sister','postmistress','conductor','baker','elder']
const iris=[0x366367,0x4b301f,0x56381b,0x452717,0x5d654f]
const hair=[0x69321d,0x45342d,0x261a17,0x2a1814,0x655547]
const eyeLine=new T.Vector3(0,1.64,.092)
async function data(path){
 const file=await fetch(media('cast/'+path+'.bin'))
 if(!file.ok)throw Error('Unable to load the cast')
 return file.arrayBuffer()
}
const f32=(raw,n=1)=>new T.BufferAttribute(Float32Array.from(raw,x=>x/n),3)
export async function loadHeads(read=data,loader=new T.TextureLoader()){
 const base=read('cast')
 const portraits=Promise.all(roles.map(name=>Promise.all([read(name),loader.loadAsync(media('cast/'+name+'.webp'))])))
 const [raw,heads]=await Promise.all([base,portraits])
 const [n,m]=new Uint32Array(raw,0,2)
 const uv=new T.BufferAttribute(new Uint16Array(raw,8,n*2),2,true)
 const index=new T.BufferAttribute(new Uint16Array(raw,8+n*4,m),1)
 return Promise.all(roles.map(async(name,i)=>{
  const [file,map]=heads[i]
  const mark=Array.from({length:4},(_,i)=>new T.Vector3().fromArray(new Float32Array(file,12*i,3)))
  const surface=new T.BufferGeometry()
  const pos=f32(new Int16Array(file,48,3*n),142000)
  for(let j=0;j<n;j++){
   pos.setY(j,pos.getY(j)+eyeLine.y)
   pos.setZ(j,pos.getZ(j)+eyeLine.z)
  }
  surface.setAttribute('position',pos)
  surface.setAttribute('uv',uv)
  surface.setIndex(index)
  surface.computeVertexNormals()
  const morph=surface.morphAttributes
  surface.morphTargetsRelative=true
  morph.position=[];morph.normal=[]
  for(let j=0;j<5;j++){
   const offset=f32(new Int16Array(file,48+(j+1)*n*6,3*n),500000)
   const trial=new T.BufferGeometry()
   trial.setIndex(index)
   const moved=pos.clone()
   for(let k=0;k<3*n;k++)moved.array[k]+=offset.array[k]
   trial.setAttribute('position',moved)
   trial.computeVertexNormals()
   const norm=trial.attributes.normal
   for(let k=0;k<3*n;k++)norm.array[k]-=surface.attributes.normal.array[k]
   morph.position.push(offset);morph.normal.push(norm)
  }
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const skin=new T.MeshStandardMaterial({map,roughness:.669})
  skin.userData.dermal=true
  skin.onBeforeCompile=shader=>{
   shader.uniforms.browColor={value:new T.Color(hair[i])}
   shader.uniforms.faceCenter={value:mark[0]}
   shader.uniforms.lips={value:mark[2]}
   shader.vertexShader='varying vec3 headPos;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
     headPos=position;`)
   shader.fragmentShader=skinGLSL+'varying vec3 headPos;uniform vec3 faceCenter,lips,browColor;\n'+shader.fragmentShader
   .replace('#include <map_fragment>',`#include <map_fragment>
     vec3 face=headPos-vec3(0.,faceCenter.yz);
     vec2 orbit=abs(vec2(abs(face.x)-faceCenter.x,face.y));
     float outer=smoothstep(.038,.077,abs(face.x));
     float hood=1.-.34*outer-.517*smoothstep(.036,.081,face.y)-.36*smoothstep(.072,.124,-face.y);
     float ao=1.-.37*exp(-2750.*dot(orbit,orbit));
     diffuseColor.rgb*=ao*max(.21,hood)*smoothstep(-.082,.015,face.z+abs(face.x)*.416);
     float a=(abs(face.x)-faceCenter.x)*48.;
     float arc=.02+.0017*a-.0049*a*a;
     float s=face.y-arc;
     float fuzz=.81+.21*sin(abs(face.x*10598.)-face.y*2530.);
     float root=(1.-smoothstep(.0004,.0024,abs(s)/fuzz));
     float brow=root*(1.-smoothstep(.58,1.03,abs(a)))*smoothstep(-.015,.016,face.z);
     float feather=(1.-smoothstep(.001,.0057,abs(s)))*(1.-smoothstep(.62,1.12,abs(a)));
     diffuseColor.rgb=mix(diffuseColor.rgb,browColor,clamp(brow*.6+feather*.33,0.,.91));
     vec3 lipLoc=headPos-lips;
     float red=1.-smoothstep(.0034,.011,length(lipLoc*vec3(.359,1.,.48)));
     diffuseColor.rgb*=mix(vec3(1.),vec3(.94,.56,.57),red);
     float height,oil;
     complexion(headPos,red,1.-smoothstep(.003,.018,length(orbit)),.49,diffuseColor.rgb,height,oil);
    `)
   .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
     roughnessFactor=mix(roughnessFactor-.169*oil,.424,red);`)
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
     normal=fineSkinNormal(-vViewPosition,normal,height);`)
  }
  skin.customProgramCacheKey=()=> 'hoodSkin'
  return {surface,skin,mark,eye:iris[i],name}
 }))
}

// Add a rigid part in metres, in the same pre-skinning frame as the body.
export function atBone(root,name){
 const bone=root.getObjectByName(name)
 root.updateWorldMatrix(true,true)
 const anchor=new T.Group()
 anchor.matrix.copy(bone.matrixWorld).invert().multiply(root.matrixWorld)
 anchor.matrixAutoUpdate=false
 bone.add(anchor)
 return anchor
}

export function hollowHood(source){
 const mesh=source.scene.getObjectByProperty('isSkinnedMesh',true)
 const {position:p}=mesh.geometry.attributes
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  const edge=Math.hypot(x/.082,(y-1.634)/.119)
  if(edge>1.095||z<.003)continue
  const weight=(1-smooth((edge-.76)/.335))*smooth((z-.003)/.034)
  p.setZ(i,z-(z+.022)*weight)
 }
 p.needsUpdate=true
}

function mesh(group,geometry,material){
 const o=new T.Mesh(geometry,material)
 o.receiveShadow=true;o.userData.character=true
 group.add(o)
 return o
}
export function fitFace(root,heads,id,seed,principal=true,hero=null){
 if(hero)groom(root,hero.fit)
 const skull=atBone(root,'Head')
 const {surface:cage,skin,mark,eye}=hero?{...movingFace(heads[0],hero.visage),eye:0x7b633a}:heads[id]
 const surface=principal?portraitSurface(cage,!!hero):cage
 root.mouth={node:skull,point:mark[2]}
 const hairMotion=hero?null:principal&&id===0?nellsHair(skull):principal&&id===1?silverHair(skull):null
 const trim=!hero&&id===0&&principal?fleece(root.getObjectByProperty('isSkinnedMesh',true),null,true):null
 if(hero){
  root.turn=roll(atBone(root,'Spine'))
  root.portrait=surface
 }
 if(id>0)collar(atBone(root,'Spine'),id,!principal,seed)
 if(!hero)dressHead(skull,id,seed,principal)
 if(!principal)headwear(skull,id,seed)
 const face=mesh(skull,surface,skin)
 const brow=principal?arch(skull,surface,hero?-1:id):null
 const lashes=principal?lashLine(skull,surface,!!hero):null
 face.userData.castDetail=true
 const pupil={value:.149}
 const globePair=mark.slice(0,2).map(p=>{
  const material=eyes(eye,pupil,Math.sign(p.x))
  const globeEye=mesh(skull,globe(principal),material)
  globeEye.onBeforeRender=()=>{
   material.userData.orbit.value.copy(globeEye.quaternion)
   material.userData.lid.value.y=face.morphTargetInfluences[0]
  }
  globeEye.layers.set(1)
  globeEye.position.copy(p)
  if(hero)globeEye.scale.set(.01754,.01776,.01689)
  else globeEye.scale.set(.01653,.01663,.01692)
  return globeEye
 })
 if(principal)root.mouth.eyes=globePair
 const speak=principal?dentition(skull,surface):null
 const localAim=new T.Vector3(),performance={}
 let lastEyeTime=-1
 const randomize=random(seed*341+4401),delay=randomize()*38
 // Keep a complete silhouette even when a speaker is smaller than a
 // fingernail on screen. Only switch out the hair strands and facial rig.
 const fine=skull.children.slice()
 const anchor=['nell','rook','porter','bar'][id]
 const low=hero?null:distantHead(cage,hair[id],id,seed,principal)
 if(low)skull.add(low)
 return (g,visible=true,distance=0,menu=false,partner=null,title=null)=>{
  trim?.(visible&&(distance<5.26||!!g.dialogue),g.dialogue?0:distance)
  skull.visible=visible
  if(!visible)return
  if(low){
   const subject=g.dialogue?.anchor.id
   const framed=principal&&(subject===anchor||id===0&&subject==='after')
   const far=!framed&&distance>(principal?9.76:7.96)
   low.visible=far
   for(const child of fine)child.visible=!far
   if(far)return
  }
  hairMotion?.(g,distance<2.788||!!g.dialogue,g.dialogue?0:distance)
  const d=g.dialogue,t=g.age
  const active=d&&principal&&(hero?d.lines[d.n][0]==='Mei':d.lines[d.n][0]!=='Mei'&&
    ({nell:0,after:0,rook:1,porter:2,bar:3})[d.anchor.id]===id)
  const voice=active?syllable(d):0
  const u=delay+.19*Math.sin(t*.535)+t
  if(principal){
   const target=(g.world?.171:menu?.112:.134)+.007*Math.sin(t*1.677+delay)
   const elapsed=lastEyeTime<0||lastEyeTime>t?5:t-lastEyeTime
   pupil.value+=(target-pupil.value)*(1.-Math.exp(-elapsed*(target<pupil.value?7.96:2.491)))
   lastEyeTime=t
  }
  const blink=Math.min(1,smooth(1-Math.abs(u%4.178-1.104)/.118)+smooth(1-Math.abs(u%9.241-4.15)/.115))
  const morph=face.morphTargetInfluences
  const note=title||(active&&id===0?acting(d,hero?'Mei':'Yun',performance):null)
  const relaxed=(hero?(title?.041:.076):id===2?.042:id===0?.006:.064)+(note?.lids||0)
  const bright=active?d.spread||0:0
  const round=active&&d.round!=null?d.round:voice*(.45+.44*Math.sin(t*13.8))
  const hiss=active?d.consonant||0:0
  const blinkAmount=title?Math.max(note.blink,blink):note?Math.max(note.blink,blink*smooth((d.time-1.681)/.477)):blink
  morph[0]=relaxed+blinkAmount*(.964-relaxed)
  morph[1]=voice*.353+hiss*.052+(note?.open||0)*(1-voice)
  morph[2]=round*.342
  morph[3]=id===3||g.ending?.258+.085*Math.sin(t*1.53):.044+.066*Math.sin(t*.63)
  morph[3]=clamp(morph[3]+.317*bright+.092*hiss-.074*round+(note?.smile||0),-.247,.674)
  morph[4]=(hero?.012:id===0?.239:.065)+.11*Math.sin(t*.86)+voice*.19+(note?.inner||0)
  if(brow){
   morph[5]=note?.arch||0
   morph[6]=note?.knit||0
   morph[7]=note?.dimples||0
   for(let k=0;k<3;k++)brow.morphTargetInfluences[k]=morph[4+k]
  }
  speak?.(morph,hiss)
  const track=!!title||principal&&(!!d||!hero&&distance<5.3)&&!menu
  if(track){
   if(partner)localAim.copy(partner)
   else if(hero){
    const a=d.anchor
    const level=a.id==='nell'?1.54:a.id==='phone'?1.52:a.id==='bar'?1.61:a.id==='porter'?7.602:a.y
    localAim.set(a.x,level??g.y+1.57,a.z)
   }else localAim.set(g.x,g.y+1.633,g.z)
   // The bind-space socket has a fixed local matrix. Force its parent
   // transform before measuring the current eyeline, even on a hard cut.
   skull.updateWorldMatrix(true,false,true)
   skull.worldToLocal(localAim)
  }
  // Fixations interrupted by brief saccades. Matching the time course in
  // both eyes keeps the subject in focus as the camera cuts to a close-up.
  const glance=fixation(u*1.676,54.95)
  const vertical=fixation(u*1.141,23.48)
  let pitch=0
  for(const e of globePair){
   let h=-Math.sign(e.position.x)*.017,v=(id===2?.069:hero?.031:.017)
   if(track){
    const dist=Math.max(partner?.091:.32,localAim.z-e.position.z)
    const x=localAim.x-e.position.x
    h=clamp(Math.atan2(x,dist),-.313,.313)
    const angle=Math.atan2(e.position.y-localAim.y,Math.hypot(dist,x))
    v=partner?clamp(angle,-.243,.315):clamp(angle,-.138,.183)
   }
   if(title){
    // The visible aperture is offset from the centre of the globe.
    // Aim from the exposed iris, keeping a little white under the far lid.
    const axis=Math.atan2(localAim.x-e.position.x,localAim.z-e.position.z)
    h=clamp(axis*.774+title.look*.878,-.367,.411)
    v=clamp(v+.089+title.drop,-.235,.252)
   }else if(note&&note.beat!=='watch'&&note.beat!=='listen'){
    h=clamp(h+note.look,-.314,.314)
    v=clamp(v+note.drop,-.247,.318)
   }
   else if(menu)h+=.131+.147*smooth((Math.sin(t*.417-.81)-.376)/.22)
   const aimX=h+(track?.013:.047)*glance
   const aimY=v+(partner?.008:hero?.078:.058)+(track?.011:.024)*vertical
   e.rotation.set(aimY,aimX,0,'YXZ')
   pitch+=e.rotation.x*.5
  }
  if(principal){
   // A downward gaze carries the upper lid with it. Suppress this
   // adjustment during a blink so the lids always meet.
   const follow=clamp((pitch-.113)*.386,-.066,.093)
   morph[0]+=follow*(1-blinkAmount)
   if(lashes)lashes.morphTargetInfluences[0]=morph[0]
  }
 }
}
function fixation(t,seed){
 const i=Math.floor(t)
 const ramp=smooth((t-i)/.118)
 return (1-ramp)*Math.sin((i-1)*seed)+ramp*Math.sin(i*seed)
}
export function syllable(d){
 if(d.jaw!=null)return d.jaw
 const t=d.time,words=d.lines[d.n][1],letter=t*14.87
 if(letter>=words.length)return 0
 const volume=x=>/\s|[,‘’“”?!\-\.]/.test(x)?.0:/[aeouiy]/i.test(x)?.94:.33
 const a=Math.floor(letter)
 return clamp(smooth(10*t)*(volume(words[a])+(volume(words[a+1]||' ')-volume(words[a]))*smooth(letter-a)))
}
