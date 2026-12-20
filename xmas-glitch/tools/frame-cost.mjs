// Compare grouped draw submissions in the same warmed-up context. A one
// pixel fence includes GPU completion and read-back in *every* sample.
// These numbers compare passes. Use speed.mjs for interactive frame rates.
import {test} from './browser.mjs'
await test(async p=>{
 await p.waitForFunction(()=>window.review?.ready,null,{timeout:45000})
 const report=await p.evaluate(async({list,n,swap})=>{
  const {game:g,view:v}=window.review
  window.review.freeze()
  const r=v.renderer,c=r.getContext(),pixel=new Uint8Array(4)
  const raw=r.renderBufferDirect
  let pass='full'
  r.renderBufferDirect=function(camera,scene,geo,mat,obj,part){
   const kind=mat.name||mat.type,texture=this.getRenderTarget()?.texture.name
   if(pass==='mirror'&&texture==='Street reflection')return
   if(pass==='shade'&&mat.isMeshDepthMaterial)return
   if(pass==='post'&&!camera.isPerspectiveCamera&&!mat.isMeshDepthMaterial)return
   if(pass==='surface'&&/Photographic|Local horizon|Scattered|Radiance/.test(kind))return
   if(pass==='townMirror'&&texture==='Street reflection'&&kind==='Town materials')return
   if(pass==='townMain'&&camera===v.camera&&kind==='Town materials')return
   if(pass==='round'&&kind==='Town materials'&&obj.userData.form===0)return
   if(pass==='boxes'&&kind==='Town materials'&&obj.userData.form===1)return
   if(pass==='columns'&&kind==='Town materials'&&obj.userData.form>=2)return
   if(pass==='sky'&&/Scattered|Lunar|Light shafts|Scattering|Airborne|Polar|Atmosphere/.test(kind))return
   if(pass==='blend'&&mat.transparent)return
   if(pass==='weather'&&/Weather|Dendritic|Drizzle/.test(kind))return
   if(pass==='ground'&&kind==='Frozen surface')return
   if(pass==='build'&&kind==='Town materials')return
   if(pass==='flora'&&/spruce|Street oak/.test(kind+' '+obj.name))return
   if(pass==='cast'&&(obj.userData.character||obj.isSkinnedMesh))return
   if(pass==='offscreen'&&camera!==v.camera)return
   if(pass==='main'&&camera===v.camera)return
   if(pass==='all')return
   raw.call(r,camera,scene,geo,mat,obj,part)
  }
  r.info.autoReset=false
  Object.assign(g,{x:0,y:0,z:15,world:0,age:11,speed:2,heading:Math.PI,started:true})
  v.rig.reset();v.rig.yaw=0
  const stats={}
  function cost(j){
   if(swap){v.lastWorld=g.world=1;v.phase=.11}
   g.age+=1/60;g.gait=(j/72)%1
   r.info.reset()
   const t=performance.now()
   v.draw(g,1/60,false)
   const mid=performance.now()
   c.readPixels(2,2,1,1,c.RGBA,c.UNSIGNED_BYTE,pixel)
   return [performance.now()-t,mid-t,r.info.render.calls,r.info.render.triangles]
  }
  for(let i=0;i<34;i++){cost(i);await new Promise(requestAnimationFrame)}
  for(let k=0;k<2;k++)for(const label of k?list.slice().reverse():list){
   pass=label
   const rows=stats[label]??=[]
   for(let j=-2;j<n;j++){
    const v=cost(j+12)
    if(j>=0)rows.push(v)
   }
   await new Promise(requestAnimationFrame)
  }
  r.renderBufferDirect=raw;r.info.autoReset=true
  return Object.fromEntries(Object.entries(stats).map(([label,rows])=>{
   const mean=i=>{
    const a=rows.map(row=>row[i]).sort((a,b)=>a-b).slice(2,-2)
    return +(a.reduce((q,v)=>q+v)/a.length).toFixed(2)
   }
   return [label,[mean(0),mean(1),Math.round(mean(2)),Math.round(mean(3)/1000)]]
  }))
 },{list:(process.env.ONLY||'full,mirror,shade,main,post,weather,ground,blend,build,flora,cast,offscreen,all').split(','),n:+(process.env.N||12),swap:!!process.env.SWAP})
 console.log(report)
},{width:1440,height:810})
