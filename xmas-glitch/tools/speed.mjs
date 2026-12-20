import {test} from './browser.mjs'
await test(async (p,shot)=>{
 await p.waitForFunction(()=>window.review?.ready,{},{timeout:45000})
 console.log(await p.evaluate(()=>{
  const {view:v}=window.review
  window.review.freeze()
  const c=v.renderer.getContext(),ext=c.getExtension('WEBGL_debug_renderer_info')
  return 'ready '+(performance.now()/1000).toFixed(2)+'s at '+c.drawingBufferWidth+'x'+c.drawingBufferHeight+' '+(ext?c.getParameter(ext.UNMASKED_RENDERER_WEBGL):'unknown')
 }))
 if(process.env.FADE)await p.evaluate(s=>window.review.view.lens.fadingScale=s,+process.env.FADE)
 if(process.env.RELIEF!=null)await p.evaluate(amt=>{for(const c of window.review.view.cities)c.floor.uniforms.uRelief.value=amt},+process.env.RELIEF)
 if(process.env.SAMPLES)await p.evaluate(samples=>{
  for(const t of window.review.view.lens.views){t.dispose();t.samples=samples}
 },+process.env.SAMPLES)
 const views={globe:[0,-5.183,-1.481],arcade:[0,-3,13,0,-1],quay:[0,4.18,27.18,-.504,3.149],ferry:[0,-1.52,36.19,-1.752,3.1],drift:[1,-1.521,36.13,-1.752,3.16],face:[0,2.196,9.088,0,.311],menu:[0,0,15],market:[0,0,15],dark:[1,0,14],swap:[1,.7,12],boughs:[0,-5,-1.428],shop:[0,-16,-5.96,0,-1.54],glide:[1,0,-135,10],choir:[0,0,-278,6],tower:[1,0,-307,6]}
 for(const name of process.env.ONLY?.split(',')||Object.keys(views)){
  const result=await p.evaluate(async ({tuple,n,s,name,no})=>{
   const {view:v,game:g}=window.review,r=v.renderer
   const [w,x,z,y=0,yaw=0]=tuple
   if(no.startsWith('mat:')&&!r.userDataBudget){
    const pass=r.renderBufferDirect
    const match=new RegExp(no.slice(4),'i')
    r.renderBufferDirect=function(camera,scene,geo,mat,obj,group){
     if(match.test(mat.name||mat.type))return
     return pass.call(r,camera,scene,geo,mat,obj,group)
    }
    r.userDataBudget=true
   }
   if(no.includes('reflection'))v.mirrors.forEach(m=>m.enabled=false)
   if(no.includes('shadow'))r.shadowMap.enabled=false
   if(no.includes('fir'))for(const city of v.cities)city.foliage.visible=false
   if(no.includes('people'))v.crowd.update=()=>{}
   if(no.includes('render'))v.draw=()=>{}
   if(no.includes('blank'))for(const c of v.cities)c.mat.visible=false
   if(no.includes('compact'))v.compact=true
   if(v.pixelScale!==s){v.pixelScale=s;v.resize()}
   v.rig.reset();v.rig.yaw=yaw
   g.started=true;Object.assign(g,{x,y,z,world:w,heading:Math.PI-yaw,age:9.51});g.flags={call:true,nell:true}
   g.dialogue=null
   g.crossing=name==='drift'
   g.launched=g.crossing?g.age-1:null
   if(g.crossing||name==='ferry')g.flags.ferryman=true
   if(name==='globe'){
    g.flags.primed=true;g.act()
    if(g.dialogue?.globe!=='music')throw Error('Missing globe')
    g.age+=2.63;g.dialogue.time=2.63
   }
   if(name==='face'){
    g.scene({id:'phone',x:2.8,y:1.46,z:8},[['Telephone','…'],['Mei','Where did you go?']])
    g.dialogue.n=1;g.dialogue.time=1.179
   }
   v.phase=1;v.lastWorld=w
   const fps=[],cost=[]
   let p=0
   for(let i=-13;i<n;i++){
    const now=await new Promise(requestAnimationFrame)
    if(i>=0)fps.push(now-p)
    p=now
    if(name==='swap'&&v.phase>.93)g.world=1-g.world
    if(name==='globe')g.dialogue.time+=.016
    g.age+=.016
    g.z=z-.4*Math.sin(i/56)
    g.walk+=.029;g.speed=1.697
    g.gait=(g.gait+.029/1.39)%1
    v.rig.yaw=yaw+.123*Math.sin(i/30)
    r.info.autoReset=false;r.info.reset()
    const t=performance.now()
    v.draw(g,.016,name==='menu')
    if(i>=0)cost.push(performance.now()-t)
    r.info.autoReset=true
   }
   const sum=a=>a.reduce((a,b)=>a+b,0)
   const quantile=(a,q)=>a.sort((a,b)=>a-b)[Math.floor(a.length*q)].toFixed(1)
   return [
    (n*1e3/sum(fps)).toFixed(1)+' fps',
    'p50 '+quantile(fps,.5)+'ms p95 '+quantile(fps,.95)+'ms',
    'JS '+(sum(cost)/n).toFixed(1)+'ms p95 '+quantile(cost,.95)+'ms',
    r.info.render.calls+' draws '+(r.info.render.triangles/1e6).toFixed(2)+'M tris'
   ].join('   ')
  },{tuple:views[name],n:Number(process.env.N||84),s:Number(process.env.SCALE||1),name,no:process.env.OMIT||''})
  console.log(name,result)
  if(process.env.PREFIX)await shot(process.env.PREFIX+name)
 }
},{width:Number(process.env.WIDTH||1440),height:Number(process.env.HEIGHT||810),touch:!!process.env.TOUCH})
