// Examine the seams, eyewear and coat from every side under actual set lights.
// Only the local review build exposes the camera.
import {test} from './browser.mjs'

const names=(process.env.ONLY||'hero,nell,rook,bar,porter').split(',')
const angles=(process.env.ANGLES||'0,90,180,270').split(',').map(Number)
const distances=(process.env.DIST||'.95').split(',').map(Number)
await test(async (p,shot)=>{
 await p.waitForFunction(()=>window.review?.ready,null,{timeout:45000})
 await p.evaluate(()=>window.review.freeze())
 for(const name of names){
  await p.evaluate(who=>{
   const {game:g,view:v}=window.review
   const [x,z,y,w]={
    hero:[.618,11.815,0,0],nell:[-1.46,4.11,0,1],rook:[16.2,-5.63,.089,0],
    bar:[19.53,10.44,.089,0],porter:[-4.7,-226,6,0]
   }[who]
   Object.assign(g,{x,y,z,world:w,age:9.51,heading:.25,started:true,dialogue:null,flags:{call:true,arrived:y>5}})
   const a=who==='hero'?v.cast.hero:who==='nell'?v.cast.nell:v.crowd.speakers[who]
   g.scene({id:who==='hero'?'phone':who,x:2.8,y:1.5,z:8},[[who==='hero'?'Mei':who,'…']])
   g.dialogue.time=1.743
   v.lastWorld=g.world;v.phase=1
   v.rig.photo={hideHero:who!=='hero'}
   v.rig.update=(cam,g,lens)=>{
    window.review.lensCamera=cam
    const tgt=a.root.position.clone()
    tgt.y+=a.root.scale.y*1.59
    const phi=a.root.rotation.y+window.review.inspectAngle
    const length=window.review.inspectDistance
    cam.position.set(tgt.x+Math.sin(phi)*length,tgt.y+.082,tgt.z+Math.cos(phi)*length)
    cam.lookAt(tgt)
    lens.focusDepth=length-.076;lens.aperture=0
    cam.fov=33;cam.updateProjectionMatrix();cam.updateMatrixWorld()
   }
  },name)
  for(const angle of angles)for(const lensDistance of distances){
   await p.evaluate(async([angle,distance,pull])=>{
    const {game:g,view:v}=window.review
    window.review.inspectAngle=angle*Math.PI/180
    window.review.inspectDistance=distance
    if(pull)g.dialogue=null
    for(let i=0;i<8;i++){
     v.draw(g,.017)
     await new Promise(requestAnimationFrame)
    }
   },[angle,lensDistance,distances.length>1])
   if(process.env.RAY)console.log(await p.evaluate(async point=>{
    const {Raycaster}=await import('/tools/pick.js')
    const {lensCamera:cam,view}=window.review
    const ray=new Raycaster()
    const [x,y]=point.split(',').map(Number)
    ray.layers.mask=cam.layers.mask
    ray.setFromCamera({x:2*x/innerWidth-1,y:1-2*y/innerHeight},cam)
    const hits=ray.intersectObject(view.cast.hero.root,true)
    return hits.filter(h=>h.object.visible).slice(0,4).map(({object:m,distance,face})=>{
     const {position:b,zone}=m.geometry.attributes
     return [distance.toFixed(4),m.name||m.type,[face.a,face.b,face.c].map(i=>[i,zone?.getX(i),...['X','Y','Z'].map(k=>Math.round(1000*b['get'+k](i)))].join('/')).join(' ')]
    })
   },process.env.RAY))
   await shot((process.env.PREFIX||'fitting-')+name+angle+(distances.length>1?'-'+lensDistance:''))
  }
  console.log(name,angles.length*distances.length)
 }
},{width:Number(process.env.WIDTH||768),height:Number(process.env.HEIGHT||680)})
