import {test} from './browser.mjs'
await test(async(p)=>{
 await p.waitForFunction(()=>window.review?.ready,{},{timeout:45000})
 const result=await p.evaluate(async([w,detail,reflection])=>{
  const {view:v,game:g}=window.review,r=v.renderer
  window.review.freeze()
  g.started=true;Object.assign(g,{x:0,y:0,z:15,age:9.51,world:w})
  v.rig.reset();v.phase=1;v.lastWorld=w
  for(let j=0;j<18;j++){v.draw(g,.017);await new Promise(requestAnimationFrame)}
  const categories=new Map()
  const draw=r.renderBufferDirect
  r.renderBufferDirect=function(camera,scene,geo,m,o,group){
   const id=camera===v.camera?'frame':camera===v.portrait.camera?'portrait':camera.isOrthographicCamera?'shadow':'refl'
   let set=o.parent
   while(set&&!categories.has(set)&&set.parent&&set.parent!==v.cities[w].root&&set.parent!==v.scene)set=set.parent
   const city=v.cities[w],cell=city.cells.find(c=>c.root===set)
   let k=m.name||o.name||m.type
   if(o.userData.needleLevels)k='trees'
   else if(o.isSkinnedMesh||o.userData.character)k=o.isSkinnedMesh?'actors':'groom'
   else if(cell&&o.isInstancedMesh){
    k=cell.z< -20?'distant':Math.abs(cell.x)>12?'inside':'street'
    if(o.geometry.attributes.finish?.getX(0)<=-10)k+=' prop'
   }
   let key=detail&&geo.name?geo.name.slice(0,28):k.slice(0,19)
   if(detail===2){
    const size=(geo.index?.count||geo.attributes.position?.count||0)/3
    key=(geo.name||k)+' '+size
   }
   let s=categories.get(key)
   if(!s){s={name:key,n:0,calls:0,shadow:0,frame:0,refl:0,portrait:0};categories.set(key,s)}
   const n=(geo.index?.count||geo.attributes.position?.count||0)/3*(o.isInstancedMesh?o.count:1)
   s.n+=n;s.calls++;s[id]+=n
   return draw.apply(this,arguments)
  }
  if(reflection)v.mirrors[w].ready=false
  try{v.draw(g,.017)}finally{r.renderBufferDirect=draw}
  return [...categories.values()].sort((a,b)=>b.n-a.n).slice(0,detail===2?31:18).map(s=>[s.name,s.calls,...[s.n,s.frame,s.refl,s.shadow,s.portrait].map(n=>Math.round(n/1e3))].join(' '))
 },[Number(process.env.WORLD||0),Number(process.env.DETAIL||0),!!process.env.MIRROR])
 console.log('Set, draws, total k, main, refl, shadow, portrait\n'+result.join('\n'))
})
