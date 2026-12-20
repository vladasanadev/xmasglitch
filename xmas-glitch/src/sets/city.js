import * as T from 'three'
import {clamp,random, BOTH} from '../adventure/math.js'
import {present} from '../adventure/space.js'
import {LightField} from '../render/surfaces.js'
import {roadMesh} from '../render/relief.js'
import {souvenir} from './souvenir.js'
import {postline} from './postline.js'
import {lustre} from './lustre.js'
import {Street} from '../render/ground.js'
import {DRY} from '../render/mirror.js'
import {chooseProfile} from '../world/turning.js'
import {Kit,finishes} from '../world/kit.js'
import {Fir,firMaterial} from '../world/fir.js'
import {Glints,lightMaterial} from '../world/lighting.js'
import {Express} from '../world/express.js'
import {shenzhen} from './shenzhen.js'
import {sky} from './atmosphere.js'
import {valley} from './valley.js'
import {squareProp,overhead} from './square.js'
import {platformSet,terminal} from './terminal.js'
import {dialTone} from './dialtone.js'
import {midnight,midnightSet} from './midnight.js'
import {choir,choirSet} from './choir.js'
import {railSet} from './viaduct.js'
import {roofSet,skybridges} from './roofs.js'
import {archiveGate} from './lock.js'
import {cableway} from './cableway.js'
import {lanes} from './lanes.js'
import {stationWindows} from './windows.js'
import {ferry} from './ferry.js'
import {quay} from './quay.js'
import {aurora} from './aurora.js'
import {avenue} from './boulevard.js'
import {patrol} from './patrol.js'
import {workings} from './meridian.js'
import {boardingHouse} from './marquees.js'
import {structure} from './architecture.js'
import {rooms} from './curios.js'
import {furnish} from './interiors.js'
import {iron,stone,slate,brick,basalt,oak,grille,steel,coal,copper,green,frost,walnut,light} from './finishes.js'

const exposed=new Set(['street','walk','choirFloor','roof','cloister','landing','terrace','concourse','platform','causeway'])
const itemCentre=new T.Vector3()
const floorGeo=new T.PlaneGeometry()
const skip=new Set(['car','engine','gate'])

export class City{
 constructor(scene,w,assets,space,mirror){
  this.root=new T.Group();this.root.name=w?'Fault':'Shenzhen';this.w=w
  this.field=new LightField(w,assets.surfaces)
  this.mat=finishes(this.field)
  this.bulbs=lightMaterial(this.field)
  this.foliage=firMaterial(this.field)
  this.slim=assets.surfaces?.normal?.image?.width===512
  this.mirror=mirror
  this.floor=new Street(this.field,mirror)
  this.surfaces=[]
  this.cells=[]
  this.ready=false
  this.assets=assets
  this.space=space
  scene.add(this.root)
  this.sun=new T.Vector3(...(w?[-.304,.542,-1]:[.527,.658,-.841])).normalize()
  this.dynamics=[]
  this.suspended=[]
 }
 // The offline light baker still consumes the same sequence synchronously.
 assemble(){for(const _ of this.build()){}}
 *build(){
  sky(this);valley(this);yield
  skybridges(this);terminal(this);yield
  this.cell(0,0,16,24,(k,f,r)=>overhead(k,f,r,this.w),{shadow:false})
  if(this.w)this.express=new Express(this)
  const groups=new Map(),bough={hooks:[],needles:[]}
  for(const o of this.space.parts){
   if(!o.visible||o.realm!==BOTH&&o.realm!==this.w||skip.has(o.kind))continue
   const code=o.when||o.mobile||(o.kind==='coach'&&this.w)?'id'+o.id:Math.floor(o.x/11)+','+Math.floor(o.z/14)
   if(!groups.has(code))groups.set(code,[])
   groups.get(code).push(o)
  }
  for(const list of groups.values()){
   yield
   const first=list[0]
   const xmin=Math.min(...list.map(o=>o.x-o.ex)),xmax=Math.max(...list.map(o=>o.x+o.ex))
   const zmin=Math.min(...list.map(o=>o.z-o.ez)),zmax=Math.max(...list.map(o=>o.z+o.ez))
   this.cell((xmin+xmax)*.5,(zmin+zmax)*.5,(xmax-xmin)*.5,(zmax-zmin)*.5,(k,f,r,root)=>{
    const indoor=new Kit(root,this.mat,this.field,k.glints,false)
    indoor.inShop=true
    for(const o of list){
     k.local(o.mobile?0:o.x,o.mobile?o.homeY:o.y,o.mobile?0:o.z,o.yaw)
     if(exposed.has(o.kind)){
      const ground=new T.Mesh(roadMesh(o.kind,this.slim)||floorGeo,this.floor.material(o.w,o.kind!=='street'&&o.kind!=='concourse'&&o.kind!=='platform',o.kind==='choirFloor',o.kind==='walk'))
      if(ground.geometry!==floorGeo)this.surfaces.push({ground,kind:o.kind})
      ground.position.set(o.x,o.top,-0+o.z)
      ground.rotation.x=-Math.PI/2;ground.scale.set(o.w,o.d,1)
      ground.layers.set(DRY);ground.receiveShadow=true
      root.add(ground)
      k.box(this.w?basalt:brick,0,o.h*.5-.019,0,o.w,o.h-.021,o.d)
     }
     if(structure(k,f,r,o,this.w)!==false)continue
     if(squareProp(k,f,r,o,this.w,bough)!==false)continue
     if(o.z> -13&&o.z<19&&Math.abs(o.x)>11){
      indoor.local(o.x,o.y,o.z,o.yaw)
      if(furnish(indoor,f,r,o,this.w)!==false)continue
     }
     if(roofSet(k,f,r,o,this.w)!==false)continue
     if(railSet(k,f,r,o,this.w)!==false)continue
     if(platformSet(k,f,r,o,this.w)!==false)continue
     if(choirSet(k,f,r,o,this.w)!==false)continue
     if(midnightSet(k,f,r,o,this.w)!==false)continue
     if(!exposed.has(o.kind))throw new Error('No set for '+o.kind)
    }
    indoor.flush()
   },{dynamic:first.when||first.mobile?first:null,range:76})
  }
  yield;choir(this);midnight(this);yield;dialTone(this);rooms(this);yield
  this.cell(10.7,-.51,2.76,1.724,k=>boardingHouse(k,this.w),{range:53})
  workings(this);archiveGate(this)
  if(this.w){
   this.watchman=patrol(this)
   this.floor.uniforms.uRotor.value=this.watchman.position
  }else this.lifts=cableway(this)
  yield;avenue(this);yield;lanes(this);yield;quay(this);ferry(this);yield;stationWindows(this);aurora(this);yield
  this.globe=souvenir(this)
  lustre(this,bough)
  this.mail=postline(this)
  yield;shenzhen(this)
  this.ready=true
 }
 cell(x,z,w,d,draw,{shadow=true,range=69,dynamic=null,tick=null}={}){
  const root=new T.Group()
  const r=random(17557+this.cells.length*503+x*511+z*751)
  const glints=new Glints(root,this.field)
  const k=new Kit(root,this.mat,this.field,glints,shadow)
  const f=new Fir(root,k,r)
  draw(k,f,r,root)
  k.flush();f.flush(this.foliage);glints.flush(this.bulbs)
  if(root.userData.suspended)this.suspended.push(root.userData.suspended)
  const props=root.children.filter(m=>m.userData.fine)
  const windows=root.children.filter(m=>m.userData.windowLevels)
  const foliage=root.children.filter(m=>m.userData.needleLevels)
  this.cells.push({root,x,z,w,d,range,dynamic,tick,foliage,props,windows})
  this.root.add(root)
  return root
 }
 update(g,cam,phase,resolution,compact,actors,blur=0){
  this.updateRange?.(g,cam,compact,phase,blur)
  // The foreground remains at its native sample density. In the distant
  // field the silhouette error can grow to a fraction of a CoC radius.
  const falloff=1/(1+.28*blur)
  const background=blur>5
  for(const {ground,kind} of this.surfaces)ground.geometry=roadMesh(kind,background||this.slim)
  this.express?.update(g)
  this.watchman?.update(g)
  this.lifts?.(g)
  this.mail?.(g)
  for(const animate of this.suspended)animate(g,cam)
  this.field.update(g,cam,this.sun,phase)
  this.floor.update(actors)
  const focal=resolution*.5*cam.projectionMatrix.elements[5]
  const reflected=this.mirror.target.height/resolution
  for(const c of this.cells){
   const o=c.dynamic
   if(o?.mobile){
    c.x=o.x;c.z=o.z
    c.root.position.set(o.x,o.y-o.homeY,o.z)
   }
   const dx=Math.max(0,Math.abs(c.x-cam.position.x)-c.w)
   const dz=Math.max(0,Math.abs(c.z-cam.position.z)-c.d)
   const distance=Math.sqrt(dx*dx+dz*dz)
   c.root.visible=distance<c.range&&(!o||present(o,this.w,g))
   if(!c.root.visible)continue
   if(!o?.mobile)for(const p of c.props){
    const b=p.boundingSphere
    itemCentre.copy(b.center)
    if(c.tick)itemCentre.applyQuaternion(c.root.quaternion).add(c.root.position)
    p.visible=itemCentre.distanceTo(cam.position)-b.radius<p.userData.fine
   }
   if(c.turned)for(const o of c.turned)if(o.visible)chooseProfile(o,cam,focal*falloff,reflected)
   for(const o of c.windows){
    const b=o.boundingSphere
    const limit=background?3.079:o.userData.machine?(compact?5.84:8.69):o.userData.snowBank?(compact?4.4:7.72):(compact?16:24)
    const near=b.center.distanceTo(cam.position)-b.radius*.59<limit
    o.geometry=o.userData.windowLevels[near?0:1]
   }
   for(const o of c.foliage){
    const d=o.boundingSphere.center.distanceTo(cam.position)/Math.sqrt(falloff)
    const lod=d>(compact?14:23)?3:d>(compact?6:14)?0:d<4.97&&!compact&&o.userData.premium?2:1
    o.geometry=o.userData.needleLevels[lod]
   }
   c.tick?.(g,c.root,cam)
  }
  this.bulbs.uniforms.screenHeight.value=resolution
 }
}
