import {test,begin} from './browser.mjs'
import assert from 'node:assert/strict'
const prefix=process.env.PREFIX||'wren-'
const camera=!!process.env.MACRO
const set=[
 ['square',0,15,0,0,0,{}],
 ['phone',2.44,10.31,1,0,0,{call:true}],
 ['booth',3.523,10.126,1,-.785,0,{call:true}],
 ['shops',0,4.48,1,-.951,0,{call:true,nell:true}],
 ['shutter',19.975,-6,0,1.441,.089,{call:true,nell:true,spring:true,rook:true}],
 ['beam',.296,-61.612,0,0,6,{gate:true,spring:true,stamp:true,nell:true,call:true}],
 ['roofs',-.214,-46.7,1,.612,6,{gate:true,spring:true,stamp:true,nell:true,call:true}],
 ['landing',-.336,-220.98,0,-.685,6,{gate:true,spring:true,stamp:true,nell:true,call:true,ticket:true,arrived:true}],
 ['ferry',3.94,27.83,0,3.12,-.59,{call:true}],
 ['inside',-13.99,-5.677,0,-1.12,.089,{call:true,nell:true,stamp:true}]
]
await test(async(p,save)=>{
 await p.locator('#start').waitFor({timeout:45000})
 await begin(p)
 await p.waitForFunction(()=>window.review?.ready)
 await p.waitForFunction(()=>!window.review.app.entering)
 await p.evaluate(()=>window.review.freeze())
 for(const [id,...setup] of set){
  if(process.env.ONLY&&!process.env.ONLY.split(',').includes(id))continue
  const check=await p.evaluate(async ([data,macro,time])=>{
   const {game:g,view:v,app:a}=window.review
   const [x,z,w,yaw,y,flags]=data
   Object.assign(g,{x,y,z,heading:Math.PI-yaw,started:true,flags,ground:true,world:w,age:time,speed:0,help:7,dialogue:null})
   g.floor=g.space.support(g,x,y+.21,z,w)
   if(g.floor)g.y=g.floor.top
   v.rig.reset();v.rig.yaw=yaw;v.rig.pitch=.08
   v.lastWorld=w;v.phase=1
   v.wren.route.reset();v.wren.root.visible=false
   v.rig.update(v.camera,g,v.lens,.351,false,false)
   for(let j=0;j<92;j++)v.wren.update(g,1/60,v.cast.clock,false,false,v.camera)
   v.wren.start=g.age-.66
   if(macro){
    document.getElementById('screen').style.visibility='hidden'
    v.rig.update=(cam,g,lens)=>{
     const bird=v.wren.root,center=bird.position.clone()
     cam.position.set(.781,.161,.604).applyQuaternion(bird.quaternion).add(center)
     cam.fov=31;cam.lookAt(center);cam.updateProjectionMatrix();cam.updateMatrixWorld()
     lens.aperture=6.7;lens.focusDepth=.947
    }
   }
   v.draw(g,.23)
   for(let j=0;j<5;j++){await new Promise(requestAnimationFrame);v.draw(g,.02)}
   if(!macro){
    document.getElementById('screen').hidden=false
    a.ui.render()
   }
   const o=v.wren.marker
   return [g.objective.site?.id,o?.id,o?.shift,o?.crouch,g.y.toFixed(2)]
  },[setup,camera,+process.env.TIME||8.117])
  console.log(id,...check)
  assert.equal(check[0],check[1])
  await save(prefix+id)
 }
},{width:+process.env.WIDTH||1440,height:+process.env.HEIGHT||810,touch:!!process.env.TOUCH})
