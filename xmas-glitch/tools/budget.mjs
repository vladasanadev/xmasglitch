// Attribute submitted triangles to real draw passes. GPU drivers can
// reject them later, so report the submission cost separately from fps.
import {test,tmp} from './browser.mjs'
import {writeFile} from 'node:fs/promises'
import {join} from 'node:path'

const points={menu:[0,0,15],titleRain:[1,0,15],market:[0,0,15],rain:[1,0,15],swap:[1,0,15],arcade:[0,-3,13,0,-1],shop:[0,-16.13,-5.964,0,-1.37],express:[1,0,-132,11],choir:[0,0,-283,6],port:[0,-1.7,-222,6],boss:[1,0,-306,6]}
await test(async p=>{
 await p.waitForFunction(()=>window.review?.ready,null,{timeout:45000})
 await p.evaluate(()=>window.review.freeze())
 for(const key of process.env.ONLY?.split(',')||Object.keys(points)){
  const entries=await p.evaluate(async({tuple,key})=>{
   const {game:g,view:v}=window.review,r=v.renderer
   const [world,x,z,y=0,yaw=0]=tuple
   const menu=key==='menu'||key==='titleRain'
   g.started=!menu;g.flags=menu?{}:{call:true,nell:true}
   Object.assign(g,{world,x,y,z,age:9.51,heading:Math.PI-yaw,ground:true})
   v.rig.reset();v.rig.yaw=yaw
   v.phase=1;v.lastWorld=world
   for(let j=0;j<6;j++){v.draw(g,.016,menu);await new Promise(requestAnimationFrame)}
   const raw=r.renderBufferDirect,rows=[]
   let frame
   r.renderBufferDirect=function(camera,scene,geo,mat,obj,group){
    const before=r.info.render.triangles
    const old=r.info.render.calls
    const rt=r.getRenderTarget()
    raw.call(r,camera,scene,geo,mat,obj,group)
    const count=r.info.render.triangles-before
    const n=r.info.render.calls-old
    if(!n)return
    let pass=rt===v.lens.fringe?.target?'fringe':rt===v.portrait?.target?'eye':rt===v.portrait?.strip?'rim':camera===v.camera?'main':mat.isMeshDepthMaterial?'depth':camera.isOrthographicCamera?'effect':rt?.isWebGLCubeRenderTarget?'probe':rt?.texture?.name||'aux'
    let parent=obj
    while(parent.parent&&parent.parent!==v.scene&&parent.parent!==v.cities[0].root&&parent.parent!==v.cities[1].root)parent=parent.parent
    const name=geo.name||obj.name||geo.type
    const kind=mat.name||mat.type
    const instances=obj.isInstancedMesh?obj.count:1
    rows.push({frame,pass,kind,name,geo:geo.id,object:obj.id,tris:count,draws:n,instances,parent:parent.name||parent.id})
   }
   try{
    r.info.autoReset=false
    for(frame=0;frame<6;frame++){
     r.info.reset()
     if(key==='swap'&&frame%3===0)g.world=1-g.world
     g.age+=.016;g.walk+=.061;g.speed=3.72
     g.gait=(g.gait+.061/2.078)%1
     v.draw(g,.016,menu)
     await new Promise(requestAnimationFrame)
    }
    return rows
   }finally{r.renderBufferDirect=raw;r.info.autoReset=true}
  },{tuple:points[key],key})
  const agg={}
  for(const e of entries){
   const row=agg[e.pass]??={draws:0,tris:0}
   row.draws+=e.draws;row.tris+=e.tris
  }
  console.log(key,Object.entries(agg).map(([k,r])=>k+' '+Math.round(r.draws/6)+'/'+(r.tris/6e6).toFixed(2)+'M').join(' '))
  await writeFile(join(tmp,(process.env.PREFIX||'budget-')+key+'.json'),JSON.stringify(entries))
 }
},{width:1440,height:810,touch:!!process.env.TOUCH})
