import {test} from './browser.mjs'
await test(async(p,shot)=>{
 for(let [id,a,shade] of [['cast',0,false],['cast-geometry',0,true],['cast-profile',1.57,false]]){
  await p.evaluate(async ([t,m])=>{window.locationRay=await (await import('/tools/bind-pose.js')).portrait(t,m)},[a,shade])
  await shot(id)
  if(id==='cast'){
   const xyz=await p.evaluate(()=>Array.from({length:10},(_,j)=>[384,468,552].map(x=>locationRay(x,114+49*j))))
   console.log(JSON.stringify(xyz))
  }
 }
},{width:768,height:768})
