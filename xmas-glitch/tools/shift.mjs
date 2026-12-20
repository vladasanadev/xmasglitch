import {test} from './browser.mjs'
import assert from 'node:assert/strict'
const takes={
 square:[0,0,15,0,.018,-.021],market:[1,2.986,6.31,0,.351,-.079],
 door:[1,20.11,-5,.089,1.571,.034],stairs:[0,0,-36,3.64,-.11,-.131],
 flying:[0,0,-76.94,7.12,.079,.143],rose:[0,.13,-277,6,.037,-.108],
 finish:[1,.412,-308,6,.007,-.071]
}
const frames=(process.env.FRAMES||'0,4,9,14,18,23,27,34,42').split(',').map(Number)
await test(async(p,shot)=>{
 await p.waitForFunction(()=>window.review?.ready,{},{timeout:45000})
 await p.evaluate(soft=>{window.softer=soft;window.review.freeze()},!!process.env.REDUCED)
 if(process.env.FADE)await p.evaluate(s=>window.review.view.lens.fadingScale=s,+process.env.FADE)
 for(const key of (process.env.ONLY||'square,market,flying').split(',')){
  await p.evaluate(async tuple=>{
   const {view:v,game:g}=window.review
   const [world,x,z,y,yaw,pitch]=tuple
   Object.assign(g,{x,y,z,world,age:5.32,heading:Math.PI-yaw,speed:0,ground:true,echo:null,flags:{call:true,gate:true,nell:true,arrived:z< -211},dialogue:null,ride:0,aboard:false})
   v.rig.reset()
   Object.assign(v.rig,{yaw,pitch})
   v.lastWorld=world;v.phase=1
   for(let j=0;j<12;j++){v.draw(g,1/60);await new Promise(requestAnimationFrame)}
  },takes[key])
  let n=0
  for(const frame of frames){
   const stats=await p.evaluate(async ([steps,moving])=>{
    const {view:v,game:g}=window.review
    for(let j=0;j<steps;j++){
     if(j===0&&v.phase===1){g.echo={x:g.x,y:g.y,z:g.z,heading:g.heading,world:g.world,life:8.8,held:null};g.world=1-g.world;g.shifts++;v.cue('swap',g)}
     if(moving){
      const speed=3.135+1.5*Math.cos(g.age)
      g.walk+=speed/60;g.speed=speed;g.gait=(g.gait+speed/60/(speed>4.51?3.238:2.078))%1
      g.z-=speed/60
      if(g.z< -75&&g.z> -82){g.air+=1/60;g.ground=false}
      v.rig.yaw+=.0015
     }
     g.age+=1/60;v.draw(g,1/60,false,!!window.softer)
     await new Promise(requestAnimationFrame)
    }
    return [g.world,v.phase,v.renderer.info.programs.length]
   },[frame-n,!!process.env.MOVE])
   assert.equal(stats[0],frame?1-takes[key][0]:takes[key][0])
   console.log(key,frame,stats[1].toFixed(3),stats[2])
   n=frame;await shot((process.env.PREFIX||'shift-')+key+'-'+frame)
  }
 }
},{width:Number(process.env.WIDTH||1440),height:Number(process.env.HEIGHT||810)})
