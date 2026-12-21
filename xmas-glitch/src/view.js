import {assemble,breathe} from './schedule.js'
import {media} from './media.js'
import * as T from 'three'
import {GLASS} from './adventure/globe.js'
import {benchMark} from './player/bench.js'
import {pullFocus,focusEyes} from './player/coverage.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {clamp,mix} from './adventure/math.js'
import {loadForms} from './world/forms.js'
import {streamSurfaces} from './render/surfaces.js'
import {DRY,Mirror} from './render/mirror.js'
import {Reflections} from './render/reflections.js'
import {Splinters,crossedBody} from './render/pulse.js'
import {Lens} from './render/lens.js'
import {Threat} from './render/threat.js'
import {winterAir} from './render/breath.js'
import {footfall} from './adventure/stride.js'
import {Spray} from './render/steps.js'
import {snow} from './render/weather.js'
import {Sightline} from './render/sightline.js'
import {Loft} from './world/loft.js'
import {Crowd} from './world/crowd.js'
import {Portrait} from './render/portrait.js'
import {linkCharacters} from './render/character.js'
import {loadHeads,hollowHood} from './player/faces.js'
import {touching} from './player/reach.js'
import {loadGloves} from './player/hands.js'
import {Cast} from './player/actor.js'
import {Wren} from './player/wren.js'
import {River} from './render/river.js'
import {Rig} from './player/camera.js'
import {City} from './sets/city.js'

const add=(scene,m)=>{scene.add(m);return m}
const softbox=new T.Color(0x9bcbff),tungsten=new T.Color(0xffa445)
const aim=new T.Vector3(),right=new T.Vector3(),rise=new T.Vector3(),up=new T.Vector3(0,1,0)
// Advance in whole light-space texels to keep mortar, catenary cables
// and window mouldings from shimmering while the camera moves.
function trackLight(light,direction,target){
 const quantum=32/light.shadow.mapSize.width
 right.crossVectors(up,direction).normalize()
 rise.crossVectors(direction,right)
 const x=target.dot(right),y=target.dot(rise)
 const p=light.target.position.copy(target)
 p.addScaledVector(right,Math.round(x/quantum)*quantum-x)
 p.addScaledVector(rise,Math.round(y/quantum)*quantum-y)
 light.target.updateMatrixWorld()
 light.position.copy(p).addScaledVector(direction,43)
}
export class View {
 constructor(canvas,space){
  const r=this.renderer=new T.WebGLRenderer({canvas,powerPreference:'high-performance',alpha:false,antialias:false})
  r.outputColorSpace=T.SRGBColorSpace
  r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;r.shadowMap.autoUpdate=false
  this.scene=new T.Scene()
  // One pose per world. Every pass below uses the same transforms.
  this.scene.matrixWorldAutoUpdate=false
  this.scene.fog=new T.FogExp2(0x617087,.013)
  this.camera=new T.PerspectiveCamera(52,1,.058,2793)
  this.camera.layers.enable(DRY)
  this.carWindows=[new T.PerspectiveCamera(),new T.PerspectiveCamera()]
  this.rig=new Rig()
  this.origin=new T.Vector3()
  this.splinters=add(this.scene,new Splinters())
  this.lens=new Lens(r);this.mirrors=[new Mirror(this.lens.hdr),new Mirror(this.lens.hdr)]
  this.space=space
  this.compact=matchMedia('(pointer:coarse)').matches
  this.pixelScale=1;this.resize()
  this.phase=1;this.lastWorld=0;this.flash=0;this.lightFrame=0
 }
 resize(){
  const w=Math.max(1,innerWidth),h=Math.max(1,innerHeight)
  const d=Math.min(devicePixelRatio||1,1.75,Math.sqrt((this.compact?1220000:2240000)/(w*h)))*this.pixelScale
  const W=Math.round(w*d),H=Math.round(h*d)
  if(this.resolution===H&&this.renderer.domElement.width===W&&this.camera.aspect===w/h)return
  this.renderer.setSize(W,H,false)
  this.camera.aspect=w/h;this.camera.updateProjectionMatrix()
  this.lens.resize(W,H);this.mirrors.forEach(m=>m.resize(W,H))
  this.resolution=H
  for(const c of this.cities||[])c.river.mirror.resize(W,H)
 }
 async load(report=()=>{}){
  const loader=new GLTFLoader(),texture=new T.TextureLoader()
  const assets=this.assets={city:{}}
  const skyline=Promise.all(['bay','ruin','shops','tower'].map(async name=>{
   const map=await texture.loadAsync(media('shenzhen/'+name+'.webp'))
   map.colorSpace=T.SRGBColorSpace
   map.anisotropy=4
   assets.city[name]=map
  }))
  // Texture staging bytes are no longer needed after the upload.
  // Context loss is handled by reloading from the current checkpoint.
  const upload=map=>{
   this.renderer.initTexture(map)
   map.image.data=null
  }
  const {textures,ready}=streamSurfaces(this.compact,upload)
  assets.surfaces=textures
  // Start the cast, skyline and town concurrently with the surface stream.
  // Join both at the first draw. Promise.all observes failures immediately.
  await Promise.all([ready,this.build(assets,loader,skyline,report)])
  for(const city of this.cities)city.field.uniforms.uBaked.value=textures.fields[city.w].image.width>1?1:0
 }
 async build(assets,loader,skyline,report){
  let done=0
  await Promise.all(['vesper','hunter','echo','resident','visage','faces','town'].map(async id=>{
   if(id==='town')await Promise.all([skyline,loadForms()])
   else if(id==='faces')[assets.faces,assets.fingers]=await Promise.all([loadHeads(),loadGloves()])
   else if(id==='visage'){
    assets.fit=new Uint8Array(await fetch(media('cast/fit.bin')).then(r=>r.arrayBuffer()))
   }else if(import.meta.env.DEV)assets[id]=await loader.loadAsync(media('art/'+id+'.glb'))
   else{
    const url=globalThis.xmasArchive?media('art/'+id+'.vol'):'./dist/'+id+'.vol'
    const response=await fetch(url)
    if(!response.ok)throw Error('Missing actor '+id)
    const stream=response.body.pipeThrough(new DecompressionStream('gzip'))
    assets[id]=await loader.parseAsync(await new Response(stream).arrayBuffer(),'')
   }
   report(++done*.093)
  }))
  const s=this.scene
  hollowHood(assets.echo);hollowHood(assets.resident)
  this.cast=new Cast()
  await assemble(this.cast.build(s,assets))
  report(.663)
  this.crowd=new Crowd()
  await assemble(this.crowd.build(s,assets))
  this.wren=new Wren(s)
  this.portrait=new Portrait(s,this.compact,this.crowd)
  this.linkCharacters=linkCharacters(s,this.portrait)
  this.hemi=add(s,new T.HemisphereLight(0xfff4ef,0x878599,1.14))
  this.key=add(s,new T.DirectionalLight(0xffd4af,1.132));this.key.position.set(2,5.5,5.5)
  this.rim=add(s,new T.DirectionalLight(0xffbb67,4))
  this.rim.castShadow=true;s.add(this.rim.target)
  const map=this.compact?1024:2048
  this.rim.shadow.mapSize.set(map,map)
  Object.assign(this.rim.shadow.camera,{left:-16,right:16,bottom:-16,top:16,near:.32,far:104})
  this.rim.shadow.camera.updateProjectionMatrix()
  this.rim.shadow.bias=-.000231;this.rim.shadow.normalBias=.018;this.rim.shadow.radius=2.22
  this.shadowMaps=[this.rim.shadow,this.rim.shadow.clone()]
  this.edge=add(s,new T.PointLight(0xffac4c,3.67,6))
  this.fill=add(s,new T.PointLight(0xffb135,6,5))
  this.bounce=[-1,1].map(()=>add(s,new T.PointLight(0xffffff,0,11)))
  this.threat=new Threat(s)
  this.spray=new Spray(s,this.compact)
  this.snow=add(s,snow(this.compact))
  this.cities=[]
  for(let w of [0,1]){
   const c=new City(s,w,assets,this.space,this.mirrors[w])
   await assemble(c.build())
   c.river=new River(c,this.lens.hdr)
   c.river.mirror.resize(this.renderer.domElement.width,this.resolution)
   c.reflections=new Reflections(this.lens.hdr,this.compact)
   this.cities.push(c)
   report(.68+.112*w);await breathe()
  }
  this.lens.fringe.attach(s)
  this.loft=new Loft(this.cities)
  this.sightline=new Sightline(this)
 }
 async prime(g,report){
  const {rig}=this
  // Material compilation alone misses the mirror, fog, depth/velocity
  // targets, wet footprints and the first two-world composite. Exercise
  // them on a disposable state before relinquishing the loading screen.
  const step=async progress=>{
   report(progress)
   await breathe()
   this.draw(g,.016,false,false)
   await new Promise(requestAnimationFrame)
  }
  this.lastWorld=0;this.phase=1
  // The flat title never renders the old 3D menu. Warm the opening
  // camera and real play passes only.
  g.advance(1/60,{})
  this.cue('land',g)
  g.age+=.06
  await step(.834)
  // Exercise the two cuts of the first phone conversation. Do not
  // complete it, persist a flag, start audio or move the live player.
  const x=g.x,z=g.z,phone=g.objective.site
  if(phone?.id==='phone'){
   g.x=phone.x;g.z=phone.z+1.84
   g.act()
   if(g.dialogue?.anchor.id==='phone'){
    await step(.84)
    g.next()
    await step(.848)
   }
   g.x=x;g.z=z;g.dialogue=null;g.dialStarted=null
   rig.reset()
  }
  g.world=1
  await step(.856)
  this.phase=1
  await step(.872)
  g.world=0;this.lastWorld=0;this.phase=1
  rig.reset()
  report(.89)
  this.lens.shutter.previous=-1
  for(const mirror of this.mirrors)mirror.ready=false
  this.lightFrame=0;this.fromSeat=false
  this.spray.reset()
  for(const city of this.cities)city.floor.reset()
  rig.reset()
 }
 cue(name,g,value){
  if(name==='stepOff'){this.rig.reset();this.rig.yaw=-value*1.528;this.rig.pitch=.071;this.phase=1;this.lastWorld=g.world}
  if(name==='step'||name==='land'){
   const land=name==='land',floor=this.cities[g.world].floor
   for(let i=0;i<(land?2:1);i++){
    const at=land?footfall(g,i?1:-1,true):value
    const shoe=floor.step(g,at)
    this.spray.impact(g,shoe,land)
   }
  }
  if(name==='shard'||name==='parry')this.flash=.69
  if(name==='spawn'){this.loft.reset();this.rig.reset();this.phase=1;this.lastWorld=g.world}
 }
 draw(g,dt,menu=false,reduced=false){
  const {camera:cam,scene,cast}=this
  if(g.world!==this.lastWorld){
   // Two different eye heights on No. 7. Carry the departing lens at the
   // train's live speed until the wave has crossed the full field of view.
   this.fromSeat=g.rider?.sat&&!g.rider.arriving&&!this.rig.photo&&this.rig.postView
   if(this.fromSeat){
    this.carWindows[0].copy(cam,false)
    this.transferAt=this.carStation??g.tram.x
   }
   this.phase=0;this.lastWorld=g.world
   if(g.dialogue?.globe)this.origin.copy(GLASS)
   else this.origin.set(g.x+.292*Math.cos(g.heading),g.y+.924,g.z-.292*Math.sin(g.heading))
  }
  this.carStation=g.tram?.x
  this.phase=clamp(this.phase+dt/(reduced?.19:.671))
  const postShift=this.fromSeat&&g.rider?.sat&&!g.rider.arriving&&!this.rig.photo&&this.phase<.57
  this.splinters.update(this.origin,this.phase,g.world,reduced)
  this.lens.u.uPulse.value.set(this.origin.x,this.origin.y,this.origin.z,this.phase)
  this.flash=Math.max(0,this.flash-dt*1.44)
  this.lens.menu=menu
  this.rig.update(cam,g,this.lens,dt,menu,reduced)
  const opening=this.rig.opening
  const stage=this.lens.stage=menu?1:opening?.lights??0
  this.cast.update(g,dt,menu,cam,reduced,opening)
  if(stage>0){
   const far=this.lens.focusDepth
   focusEyes(cam,cast.hero,this.lens)
   this.lens.focusDepth=mix(far,this.lens.focusDepth,stage)
  }
  if(!menu&&!this.rig.photo&&g.dialogue)pullFocus(cam,g,cast,this.lens,reduced)
  const hidden=!!g.rider&&!this.rig.photo&&(!g.world||!g.rider.sat||g.rider.arriving)||!!this.rig.photo?.hideHero||!!g.dialogue?.globe
  this.wren.update(g,dt,cast.clock,menu||hidden||!!g.rider,reduced,cam)
  this.loft.update(g,dt,menu)
  cast.hero.root.visible=!hidden
  const hands=touching(g)
  if(hidden||hands)cast.echo.root.visible=false
  const shock=this.threat.update(g,dt,reduced)
  if(shock&&!reduced&&!this.rig.photo){
   cam.rotation.z+=Math.sin(g.age*64.)*shock*.012
   cam.rotation.x+=Math.sin(g.age*86.)*shock*.009
   cam.updateMatrixWorld()
  }
  const flakes=this.snow.uniforms
  this.snow.track(cam,dt,reduced)
  flakes.now.value=g.age;flakes.resolution.value=this.resolution
  const sun=this.rim
  aim.set(g.x,g.y+1.03,g.z)
  const stagger=this.phase>=.069&&dt<.039&&!this.rig.photo&&!g.aboard&&
   g.ground&&g.speed<4.51&&!g.boss&&this.pixelScale<=1
  this.lightFrame=stagger?this.lightFrame+1:0
  // Use the actor's mark, including when the player stepped through a projection.
  const mark=benchMark(g)??g
  this.fill.position.set(mark.x+mix(-.65,.626,stage),mark.y+mix(1.957,1.752,stage),mark.z+mix(1.907,1.457,stage))
  this.edge.position.set(mark.x+mix(1.92,-.344,stage),mark.y+mix(2.26,1.974,stage),mark.z-mix(1.62,1.07,stage))
  const level=g.aboard?-1:g.y>=5.28?6:g.z< -25?-1:0
  this.lens.field=this.cities[g.world].field;this.lens.shadow=this.shadowMaps[g.world]
  this.lens.departing=this.cities[1-g.world].field
  this.lens.retiringShadow=this.shadowMaps[1-g.world]
  this.lens.draw(scene,cam,g,this.phase,(k,height)=>{
   const city=this.cities[k],mirror=this.mirrors[k]
   const incoming=k===g.world
   if(postShift){
    if(!incoming){
     this.carWindows[1].copy(cam,false)
     cam.copy(this.carWindows[0],false)
     cam.position.x+=this.carStation-this.transferAt
    }else cam.copy(this.carWindows[1],false)
    cam.updateMatrixWorld()
    cast.hero.root.position.y=incoming?g.y:g.world?.619:4.416+.033*Math.sin(g.age*2.173)
   }
   const charge=city.field.uniforms.uPulse.value
   charge.copy(this.lens.u.uPulse.value)
   charge.w=reduced?2:incoming?this.phase:-this.phase
   // Both worlds have their own shadow projection and road mirror. As
   // geometry is erased, keep the illumination at its last live exposure.
   sun.shadow=this.shadowMaps[k]
   city.root.visible=true;this.cities[1-k].root.visible=false
   trackLight(sun,city.sun,aim)
   sun.color.set(k?0xff9946:0xffd9af);sun.intensity=k?7.2:3.61
   this.fill.color.set(k?0xffbc85:0xfed0a8)
   if(!k&&stage)this.fill.color.lerp(softbox,stage)
   this.fill.intensity=mix(k?2.187:1.773,.757,stage)+this.flash*12.879+(!reduced&&this.phase<.25?3.4*Math.sin(this.phase*12.566):0)
   this.hemi.color.set(k?0xffcb9d:0xd5e7ff)
   this.key.color.set(k?0xffdec0:0xc5defe)
   this.key.intensity=g.dialogue?.643:mix(.93,.643,stage)
   this.edge.color.set(k?0xff8127:0xffb178)
   if(!k&&stage)this.edge.color.lerp(tungsten,stage)
   this.edge.intensity=mix(k?4.521:3.134,15.671,stage)
   if(g.dialogue?.lines[g.dialogue.n][1].startsWith('Listen to your watch')&&g.dialogue.time<1.842&&!reduced){
    // A warm practical raking the crown and a soft blue kick from the
    // shopfront. Both move with the close lens.
    this.fill.position.set(-.212,.104,-.165).applyMatrix4(cam.matrixWorld)
    this.fill.color.set(0xffad67);this.fill.intensity=.29
    this.edge.position.set(.256,.112,-.211).applyMatrix4(cam.matrixWorld)
    this.edge.color.set(0x83d9ff);this.edge.intensity=.24
   }
   if(hands){
    // Blue light from the point where Yun slips through Mei's fingers.
    const t=g.dialogue.time,flare=Math.exp(-6.38*(t-1.382)**2)
    this.fill.position.set(-1.803,1.338,3.497)
    this.fill.intensity=.066+.227*flare
    this.fill.color.set(0x85dbff)
    this.edge.position.set(-1.608,1.594,3.966)
    this.edge.color.set(0xffb573)
    this.edge.intensity=.682
   }
   this.linkCharacters(city.field)
   scene.fog.color.set(k?0xe88341:0x617694)
   cast.hero.root.visible=postShift?!!k:!hidden&&(incoming||reduced||!crossedBody(this.origin,cast.hero.root.position,this.phase))
   this.cast.realm(g,k)
   this.crowd.update(g,k,cam,this.lens,menu,this.rig.photo)
   this.loft.draw(g,cam,k,this.compact)
   winterAir(g,cam,city.field,cast,this.crowd,k)
   flakes.world.value=k;flakes.resolution.value=height
   flakes.optic.value.set(this.lens.u.focus.value,this.lens.u.disc.value)
   const film=city.lamphouse,beam=film.beam
   flakes.projector.value.set(film.x,film.y,film.z,beam.span)
   flakes.axis.value.set(beam.dir.x,beam.dir.y,beam.dir.z,beam.width)
   this.spray.update(g,k,hidden||reduced||menu,city.field)
   city.update(g,cam,k===g.world?this.phase:1,height,this.compact||height<this.resolution,cast.hunters,this.lens.u.disc.value)
   this.snow.bindWeather(city.field,g,k)
   if(city.watchman){
    flakes.craft.value.copy(city.watchman.position)
    for(const [i,{lamp}]of city.watchman.eyes.entries()){
     flakes.eyes.value[i].set(lamp.x,lamp.y,lamp.z)
     flakes.aim.value[i].copy(lamp.beam.dir)
    }
   }
   if(hidden)city.field.uniforms.uPlayer.value.set(1e3,0,1e3,0)
   this.threat.lights(city.field)
   this.wren.spill(city.field)
   city.field.fillCharacter(this.bounce,g)
   // The scene and the two world roots are identity groups. Do not
   // evaluate the sleeping world or every invisible cell on each pass.
   for(const actor of scene.children){
    if(!actor.visible)continue
    if(actor!==city.root)actor.updateMatrixWorld()
    else for(const set of actor.children)if(set.visible)set.updateMatrixWorld()
   }
   city.globe.draw(this.renderer)
   if(cast.hero.root.visible)city.floor.soles(cast.bootMesh)
   if(incoming){
    // Only people cast shadows into the very narrow portrait map.
    city.root.visible=false
    this.portrait.draw(this.renderer,scene,cam,g,menu,k,stage)
    city.root.visible=true
   }
   if(sun.shadow.map&&this.phase>=.994)city.reflections.draw(this.renderer,this.scene,city,g)
   // Interleave the road mirror and the broad directional shadow when
   // the camera is moving slowly. Local face shadows stay at frame rate.
   const cached=stagger&&mirror.reuse(cam,level,g,this.phase<.57)
   const shadowFrame=!stagger||this.lightFrame%2===0
   // The mirror excludes fine dry surfaces on layer 1. If it updates
   // the sun first, those casters wink in and out of the main view.
   // Let it sample the previous map, then update from the full lens.
   const depth=this.renderer.shadowMap
   depth.needsUpdate=false
   if(incoming&&sun.shadow.map&&(!cached||!shadowFrame)){
    city.bulbs.uniforms.screenHeight.value=mirror.target.height
    mirror.render(this.renderer,scene,cam,level,g)
   }
   city.river.update(this.renderer,scene,cam,g,city,incoming&&!!sun.shadow.map)
   city.bulbs.uniforms.screenHeight.value=height
   depth.needsUpdate=!sun.shadow.map||incoming&&shadowFrame
  },reduced,this.flash)
 }
}
