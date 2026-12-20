import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {readFile} from 'node:fs/promises'
import {groom} from '../src/player/visage.js'
import {hardware} from '../src/player/hardware.js'
import {shoulders} from '../src/player/shoulders.js'
import {neckline,fleece,roll} from '../src/player/groom.js'
import {jawline} from '../src/player/mandible.js'
import {movingFace} from '../src/player/visage.js'
import {portraitSurface} from '../src/player/subdivision.js'
import {atBone,loadHeads} from '../src/player/faces.js'
import {acting,performanceLayer} from '../src/player/acting.js'
import {timepiece} from '../src/player/timepiece.js'
import {locomotion} from '../src/player/locomotion.js'

const local=f=>readFile(new URL('../public/'+f,import.meta.url))
async function model(){
 const file=await local('art/vesper.glb')
 const rawLength=file.readUInt32LE(12)
 const gltf=JSON.parse(file.subarray(20,rawLength+20))
 delete gltf.images;delete gltf.textures
 gltf.materials=[{name:'unlit'}]
 gltf.buffers[0].uri='data:application/octet-stream;base64,'+file.subarray(rawLength+28).toString('base64')
 const old=globalThis.ProgressEvent
 try{
  if(!old)globalThis.ProgressEvent=class{}
  return await new GLTFLoader().parseAsync(JSON.stringify(gltf),'')
 }finally{if(!old)delete globalThis.ProgressEvent}
}
test('the collar, throat and shoulders follow the same rig in each animation clip',async()=>{
 const {scene,animations}=await model()
 const mesh=groom(scene,new Uint8Array(await local('cast/fit.bin')))
 const seam=roll(atBone(scene,'Spine'))
 shoulders(mesh)
 neckline(mesh)
 const fasteners=hardware(mesh)
 assert.equal(fasteners.skeleton,mesh.skeleton)
 const front=fasteners.geometry
 assert.ok(front.index.count>=40000)
 assert.ok(front.attributes.position.count===front.attributes.finishQuality.count)
 for(const id of front.index.array)assert.ok(id<front.attributes.position.count)
 const visible=fleece(mesh,seam)
 const upper=scene.getObjectByName('Shearling · shoulders')
 const rim=scene.getObjectByName('Shearling · roll')
 assert.ok(upper.geometry.attributes.position.count>21000)
 const curl=rim.geometry.attributes.position
 const sides=[0,0]
 for(let i=0;i<curl.count;i+=7){
  if(curl.getZ(i)>.016)sides[Number(curl.getX(i)>0)]++
 }
 assert.ok(Math.min(...sides)>500&&Math.max(...sides)/Math.min(...sides)<1.3,'uneven pile on the front lapels')
 assert.equal(upper.skeleton,mesh.skeleton)
 visible(false)
 assert.ok(!rim.visible&&!upper.visible&&mesh.visible&&seam.visible)
 visible(true)
 const point=new T.Vector3()
 for(const m of [mesh,upper,rim,fasteners]){
  const {position,normal,skinIndex,skinWeight}=m.geometry.attributes
  for(let i=0;i<position.count;i++){
   assert.ok(Number.isFinite(point.fromBufferAttribute(position,i).length()))
   assert.ok(Number.isFinite(point.fromBufferAttribute(normal,i).length()))
   if(!skinWeight)continue
   let sum=0
   for(let l=0;l<4;l++){
    const w=skinWeight.getComponent(i,l)
    assert.ok(w>=0&&w<=1)
    if(w)assert.ok(m.skeleton.bones[skinIndex.getComponent(i,l)])
    sum+=w
   }
   assert.ok(Math.abs(sum-1)<1e-5)
  }
 }
 const mixer=new T.AnimationMixer(scene),centre=new T.Vector3()
 for(const clip of animations){
  mixer.stopAllAction()
  mixer.clipAction(clip).play()
  for(let step=0;step<6;step++){
   mixer.setTime(step*clip.duration/6)
   scene.updateMatrixWorld(true);mesh.skeleton.update()
   scene.getObjectByName('neck').getWorldPosition(centre)
   for(let i=0;i<fasteners.geometry.attributes.position.count;i+=91){
    fasteners.getVertexPosition(i,point);fasteners.localToWorld(point)
    assert.ok(point.distanceTo(centre)<.69,clip.name+' closure at '+step)
   }
   for(let i=0;i<upper.geometry.attributes.position.count;i+=37){
    upper.getVertexPosition(i,point)
    upper.localToWorld(point)
    assert.ok(point.distanceTo(centre)<.41,clip.name+' at '+step)
   }
  }
 }
})

function speak(text,time=.526){
 return {anchor:{id:'nell'},n:0,time,lines:[['Mei',text]],jaw:.15}
}
test('recognition, resolve and hesitation have separate face and body cues',()=>{
 const shock=acting(speak('You look exactly the same.'),'Mei')
 const will=acting(speak('We’re getting you out.',1.005),'Mei')
 const lost=acting(speak('And if I get lost?',1.24),'Mei')
 assert.ok(shock.arch>.84&&shock.inner>.9&&shock.lean<-.09)
 assert.ok(will.knit>.69&&will.lean>.094&&will.pitch>.1)
 assert.ok(lost.reach>.96&&lost.drop>.231&&lost.pitch>.44)
 assert.equal(acting(null,'Yun'),null)
 assert.equal(acting(speak('We’re getting you out.'),'Yun'),null)
})
test('a moving wrist stays readable and playing a pose twice cannot wind up a joint',async()=>{
 const {scene:body}=await model()
 const root=new T.Group()
 root.add(body);root.scale.setScalar(1.009)
 timepiece(body)
 const clock=root.getObjectByName('Meridian N° 404')
 const face=root.getObjectByName('Head'),wrist=root.getObjectByName('RightHand')
 const layer=performanceLayer({root,body},'Mei')
 const mixer=new T.AnimationMixer(body)
 mixer.clipAction(locomotion(body).idle).play()
 const dial=new T.Vector3(),eye=new T.Vector3(),normal=new T.Vector3()
 const g={dialogue:speak('And if I get lost?')}
 for(const yaw of [-3.08,1.724,-1.51,0]){
  root.rotation.y=yaw;root.position.set(-2.1,0,4.13)
  mixer.setTime(0)
  let last=null
  for(let i=0;i<168;i++){
   mixer.update(1/60)
   const before=wrist.quaternion.clone(),upper=root.getObjectByName('RightArm')
   const rest=upper.quaternion.clone()
   g.dialogue.time=i/60
   layer.play(g)
   const q=wrist.quaternion.clone()
   root.updateMatrixWorld(true)
   clock.localToWorld(dial.set(0,0,35))
   face.getWorldPosition(eye)
   clock.getWorldDirection(normal)
   if(i>=57&&i<=113){
    assert.ok(normal.dot(eye.sub(dial).normalize())>.69,'crystal facing away at '+i)
   }
   if(last)assert.ok(q.angleTo(last)<.19,'abrupt wrist turn at '+i)
   last=q
   layer.clear()
   assert.ok(wrist.quaternion.equals(before)&&upper.quaternion.equals(rest))
   layer.play(g)
   assert.ok(wrist.quaternion.angleTo(q)<.001)
   layer.clear()
  }
 }
})

test('the four street contacts still lie directly on the tread of the fitted model',async()=>{
 const {scene}=await model()
 const {bootPoints}=await import('../src/render/ground.js')
 const mesh=groom(scene,new Uint8Array(await local('cast/fit.bin')))
 shoulders(mesh)
 neckline(mesh)
 const mixer=new T.AnimationMixer(scene)
 mixer.clipAction(locomotion(scene).idle).play()
 const corners=bootPoints.map(()=>new T.Vector3())
 for(let i=0;i<24;i++){
  mixer.setTime(.45*i)
  scene.updateMatrixWorld(true)
  for(let j=0;j<bootPoints.length;j++){
   const p=mesh.getVertexPosition(bootPoints[j],corners[j]).applyMatrix4(mesh.matrixWorld)
   assert.ok(p.y>-.023&&p.y<.036)
   assert.ok((j<2?-p.x:p.x)>.065)
  }
  for(let j=0;j<4;j+=2){
   const distance=corners[j].distanceTo(corners[j+1])
   assert.ok(distance>.132&&distance<.211)
  }
 }
})

test('the speaking jaw joins its skinned neck throughout every clip',async()=>{
 const {scene,animations}=await model()
 const heads=await loadHeads(async name=>new Uint8Array(await local('cast/'+name+'.bin')).buffer,
  {loadAsync:async()=>new T.Texture()})
 const {surface}=movingFace(heads[0],new T.Texture())
 const portrait=portraitSurface(surface,true)
 const face=new T.Mesh(portrait)
 const skull=atBone(scene,'Head')
 skull.add(face)
 const mesh=groom(scene,new Uint8Array(await local('cast/fit.bin')))
 shoulders(mesh);neckline(mesh,portrait)
 const rim=jawline(portrait),base=mesh.geometry.attributes.position.count-rim.length
 assert.ok(rim.length>80)
 const mixer=new T.AnimationMixer(scene),p=new T.Vector3(),q=new T.Vector3()
 for(const clip of animations){
  mixer.stopAllAction();mixer.clipAction(clip).play()
  for(let i=0;i<10;i++){
   mixer.setTime(clip.duration*i/10)
   face.morphTargetInfluences.fill(.076)
   face.morphTargetInfluences[i%face.morphTargetInfluences.length]=.77
   scene.updateMatrixWorld(true);mesh.skeleton.update()
   for(let j=0;j<rim.length;j++){
    mesh.getVertexPosition(base+j,p).applyMatrix4(mesh.matrixWorld)
    face.getVertexPosition(rim[j],q).applyMatrix4(face.matrixWorld)
    assert.ok(p.distanceTo(q)<.00001,'seam under ear in '+clip.name+' pose '+i+' at '+j)
   }
  }
 }
})

test('individual strands fade with distance before the coarser groom takes over',async()=>{
 const {copperHair,nellsHair,silverHair}=await import('../src/player/coiffure.js')
 for(const hair of [copperHair,nellsHair,silverHair]){
  const skull=new T.Group()
  const update=hair(skull)
  const tips=skull.children.find(o=>o.material?.transparent)
  const shader={uniforms:{},vertexShader:'',fragmentShader:''}
  tips.material.onBeforeCompile(shader)
  let previous=1
  for(let k=0;k<=80;k++){
   const distance=1.5+.02*k
   update({age:k*.017,speed:2},distance<2.788,distance)
   const gain=shader.uniforms.flyAmount.value
   assert.ok(gain<=previous&&gain>=0&&previous-gain<.034,'visible pop at '+distance)
   assert.equal(tips.visible,gain>.002)
   previous=gain
  }
  assert.equal(previous,0)
 }
})

test('the fitted cornea has a continuous outward normal and both lids follow their actual margin',async()=>{
 const {globe}=await import('../src/player/cornea.js')
 for(const principal of [true,false]){
  const {position:p,normal:n}=globe(principal).attributes
  const v=new T.Vector3(),u=new T.Vector3()
  let peak=0
  for(let i=0;i<p.count;i++){
   v.fromBufferAttribute(p,i);u.fromBufferAttribute(n,i)
   peak=Math.max(peak,v.z)
   assert.ok(Math.abs(u.length()-1)<.0001)
   assert.ok(v.dot(u)>.96)
  }
  assert.ok(peak>1.04&&peak<1.06)
 }
 const {eyelidCurves}=await import('../src/player/lashes.js')
 const heads=await loadHeads(async name=>new Uint8Array(await local('cast/'+name+'.bin')).buffer,
  {loadAsync:async()=>new T.Texture()})
 const {surface}=movingFace(heads[0],new T.Texture())
 const p=portraitSurface(surface,true)
 const a=new T.Vector3(),b=new T.Vector3(),d=new T.Vector3()
 for(const [right,left] of eyelidCurves){
  assert.equal(right.length,left.length)
  for(const blink of [0,.38,.75,.964])for(let j=0;j<right.length;j++){
   function sample(v,i){
    return v.fromBufferAttribute(p.attributes.position,i).addScaledVector(d.fromBufferAttribute(p.morphAttributes.position[0],i),blink)
   }
   sample(a,right[j]);sample(b,left[j])
   a.x=-a.x-.0016
   assert.ok(a.distanceTo(b)<.00062,'misplaced guide at '+left[j])
  }
 }
})

test('the two eyes use their own gaze and share pupil adaptation',async()=>{
 const {eyes}=await import('../src/player/cornea.js')
 const pupil={value:.14}
 const left=eyes(0x7b633a,pupil,-1),right=eyes(0x7b633a,pupil,1)
 const params=material=>{
  const shader={uniforms:{},vertexShader:'#include <begin_vertex>',fragmentShader:'#include <map_fragment>'}
  material.onBeforeCompile(shader)
  return shader.uniforms
 }
 const a=params(left),b=params(right)
 assert.equal(a.pupil,b.pupil)
 assert.notEqual(a.headFromIris.value,b.headFromIris.value)
 assert.equal(a.eyelid.value.x,-b.eyelid.value.x)
 a.headFromIris.value.setFromEuler(new T.Euler(.18,-.112,0,'YXZ'))
 assert.ok(new T.Vector3(0,0,1).applyQuaternion(a.headFromIris.value).y<-.17)
 assert.ok(b.headFromIris.value.equals(new T.Quaternion()))
})

test('the hairline roots sample the forehead of the finished sculpt',async()=>{
 const {forelockSurface}=await import('../src/player/roots.js')
 const heads=await loadHeads(async name=>new Uint8Array(await local('cast/'+name+'.bin')).buffer,
  {loadAsync:async()=>new T.Texture()})
 const skull=portraitSurface(movingFace(heads[0],new T.Texture()).surface,true)
 const front=forelockSurface(skull)
 const head=new T.Mesh(skull,new T.MeshBasicMaterial({side:T.DoubleSide}))
 const ray=new T.Raycaster()
 for(let y=1660;y<1717;y+=8.66)for(let x=-58;x<=58;x+=6.491){
  const z=front(x,y)
  ray.set(new T.Vector3(x*.001,y*.001,.32),new T.Vector3(0,0,-1))
  const hit=ray.intersectObject(head)[0]
  assert.ok(hit&&Number.isFinite(z))
  assert.ok(Math.abs(z-1000*hit.point.z)<1.e-5)
 }
 assert.equal(front(90,1700),null)
})
