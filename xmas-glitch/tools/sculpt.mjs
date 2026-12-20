// Examine the face from fixed angles in the game's own renderer.
// A head-relative camera lets us compare features between fittings
// without mistaking a change of pose or focal length for a shape change.
import {test} from './browser.mjs'

const angles=(process.env.ANGLES||'0,23,59,90,320,271').split(',').map(Number)
const blinks=process.env.BLINK?.split(',').map(Number)??[null]
const vowels=process.env.JAW?.split(',').map(Number)??[null]
const extent=Number(process.env.SIZE||818)
const filters=process.env.GROOM?.split(',')??['']
await test(async(p,save)=>{
 await p.waitForFunction(()=>window.review?.ready,null,{timeout:45000})
 await p.evaluate(({subject,light,fov,centerY})=>{
  window.review.freeze()
  const {game:g,view:v}=window.review
  Object.assign(g,{x:0,y:0,z:subject==='hero'?15:4.21,world:0,age:3.746,heading:0,
   started:true,dialogue:null,flags:{call:true}})
  v.lastWorld=0;v.phase=1
  v.rig.photo={hideHero:subject!=='hero'}
  const actor=v.cast[subject],mount=actor.body.mouth.node
  const pt=mount.position.clone()
  v.rig.update=(cam,g,lens)=>{
   const theta=window.review.inspectAngle
   mount.updateWorldMatrix(true,false,true)
   const center=centerY||(subject==='hero'?1.616:1.621)
   cam.position.copy(mount.localToWorld(pt.set(1.224*Math.sin(theta),center,.057+1.224*Math.cos(theta))))
   cam.up.set(0,1,0).transformDirection(mount.matrixWorld)
   cam.lookAt(mount.localToWorld(pt.set(0,center,.057)))
   cam.fov=fov;cam.updateProjectionMatrix();cam.updateMatrixWorld()
   lens.focusDepth=cam.position.distanceTo(pt)-.029;lens.aperture=0
  }
  if(light){
   const before=v.portrait.draw.bind(v.portrait)
   v.portrait.draw=(r,s,c,g)=>{
    before(r,s,c,g,true,0)
    const u=v.portrait.uniforms
    u.uPortraitC.value.setHex(0xfffbf5).multiplyScalar(2.024)
    u.uBounceHue.value.setHex(0xfff0de).multiplyScalar(1.31)
    u.uHairBack.value.w=.195
   }
  }
  const face=actor.face
  actor.face=(...args)=>{
   face(...args)
   if(window.review.groom){
    const filter=window.review.groom
    for(const part of mount.children){
     if(!part.name.startsWith('Copper ·'))continue
     part.visible=filter==='all'||filter!=='none'&&filter.split('+').some(s=>part.name.includes(s))
    }
   }
   if(window.review.blink!=null){
    for(const part of mount.children){
     if(part.material?.userData?.dermal||part.name==='Eyelid · margin'){
      part.morphTargetInfluences[0]=window.review.blink
     }
    }
   }
   for(const eye of actor.body.mouth.eyes)eye.rotation.set(.067,-Math.sign(eye.position.x)*.02,0)
  }
 },{subject:process.env.SUBJECT||'hero',light:!process.env.STREET,fov:+process.env.FOV||9.682,centerY:+process.env.CENTER||0})
 for(const a of angles)for(const filter of filters)for(const blink of blinks)for(const jaw of vowels){
  await p.evaluate(async ([a,blink,filter,jaw])=>{
   window.review.groom=filter
   const {game:g,view:v}=window.review
   window.review.inspectAngle=a*Math.PI/180
   window.review.blink=blink
   if(jaw!=null){
    g.scene({id:'phone',x:0,y:1.53,z:13},[['Mei','...']])
    Object.assign(g.dialogue,{jaw,round:0,consonant:0,time:.71})
   }
   for(let i=0;i<9;i++){
    v.draw(g,0)
    await new Promise(requestAnimationFrame)
   }
  },[a,blink,filter,jaw])
  await save((process.env.PREFIX||'sculpt-')+a+(filter?'-'+filter:'')+(blink==null?'':'-'+blink)+(jaw==null?'':'-jaw'+jaw))
 }
 console.log('Measured',angles.length*blinks.length*filters.length*vowels.length,'views')
},{height:extent,width:extent})
