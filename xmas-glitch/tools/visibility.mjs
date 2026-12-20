// Compare real, linear HDR buffers before temporal reconstruction and
// colour grading. Keep all simulation clocks, material uniforms and even
// the subpixel lens offsets unchanged between the two renders.
import {test} from './browser.mjs'
await test(async p=>{
 await p.waitForFunction(()=>window.review?.ready,null,{timeout:45000})
 await p.evaluate(()=>window.review.freeze())
 const frames=await p.evaluate(async()=>{
  const {game:g,view:v}=window.review,r=v.renderer,render=r.render
  const report=[],lenses=[v.camera,...v.mirrors.map(m=>m.camera)]
  let label='',active=false
  r.render=function(scene,camera){
   if(!active||scene!==v.scene||!lenses.includes(camera))return render.call(r,scene,camera)
   const t=r.getRenderTarget()
   const {width:w,height:h}=t
   const a=new Uint16Array(4*w*h),b=new Uint16Array(a.length)
   try{
    v.sightline.enabled=false
    render.call(r,scene,camera)
    r.readRenderTargetPixels(t,0,0,w,h,a)
    if(!a.some((v,i)=>i%4!==3&&v>32))throw Error('Empty buffer at '+label)
    v.sightline.enabled=true
    render.call(r,scene,camera)
    r.readRenderTargetPixels(t,0,0,w,h,b)
   }finally{v.sightline.enabled=true}
   let diff=0,x0=w,x1=0,y0=h,y1=0
   for(let i=0;i<a.length;i+=4){
    if(a[i]===b[i]&&a[i+1]===b[i+1]&&a[i+2]===b[i+2])continue
    diff++
    const x=(i/4)%w,y=h-1-Math.floor(i/4/w)
    x0=Math.min(x,x0);x1=Math.max(x,x1);y0=Math.min(y,y0);y1=Math.max(y,y1)
   }
   report.push({label,pass:camera===v.camera?'main':'wet',total:w*h,diff,box:diff?[x0,x1,y0,y1]:null})
  }
  try{
   g.started=true;g.flags={call:true,nell:true}
   const places=[
    ['first',0,15,0],['cinema',-5.87,13,-1.1],['bench',-3.01,2,1.43],['door',10.1,-5.54,1.52],
    ['desk',-16.13,-5.964,-1.37],['street',-16,-5.33,1.5],['post',19.03,-5.1,-1.64],
    ['station',3,-19,2.741],['roofs',-8.42,-35,-3.09,6],['window',9.9,-14,1.1],
    ['docks',1,29,-.44],['yard',4,-261,-2,6],['tunnel',.01,-123,.4,11]
   ]
   for(let world of [0,1]){
    for(const [name,x,z,yaw,y=0] of places){
     label=world+' '+name
     Object.assign(g,{world,x,y,z,age:8.131,heading:Math.PI-yaw,ground:true})
     v.rig.reset();v.rig.yaw=yaw
     v.lastWorld=world;v.phase=1
     v.draw(g,.04)
     active=true
     v.draw(g,.04)
     active=false
     await new Promise(requestAnimationFrame)
    }
   }
  }finally{r.render=render}
  return report
 })
 console.log(frames.length,'buffers',frames.reduce((x,y)=>x+y.total,0),'pixels',frames.reduce((x,y)=>x+y.diff,0),'different')
 if(frames.some(f=>f.diff)){
  console.log(frames.filter(f=>f.diff))
  throw Error('Culling changed covered pixels')
 }
},{width:+process.env.WIDTH||1152,height:+process.env.HEIGHT||648})
