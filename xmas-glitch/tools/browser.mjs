// Common headless capture harness. No system browser or native pointer lock.
import { chromium } from 'playwright'
import { createServer, preview } from 'vite'
import { mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'

export const root=fileURLToPath(new URL('../',import.meta.url))
export const tmp=process.env.GAME_SCRATCH||'/private/tmp/christmas404-review'

function inputIsolation(){
    let held=null;
    const change=()=>queueMicrotask(()=>document.dispatchEvent(new Event('pointerlockchange')));
    Object.defineProperty(Document.prototype,'pointerLockElement',{configurable:true,
      get(){return held&&held.isConnected&&held.ownerDocument===this?held:null}});
    Element.prototype.requestPointerLock=function(){held=this;change();return Promise.resolve()};
    Document.prototype.exitPointerLock=function(){if(!held)return;held=null;change()};
}
export async function test(run,{touch=false,width=1440,height=810,build=false,custom,deviceScaleFactor=1,timeout=178000}={}){
 const remote=process.env.TARGET
 await mkdir(tmp,{recursive:true})
 let srv,b,closing=false
 const finish=async()=>{
  if(closing)return
  closing=true
  try{await b?.close()}finally{await srv?.close()}
 }
 const stop=()=>finish().finally(()=>process.exit(4))
 const timer=setTimeout(stop,timeout)
 process.once('SIGTERM',stop);process.once('SIGINT',stop)
 try{
  if(!remote){
   const host={host:'127.0.0.1',port:0,strictPort:false}
   srv=build?await preview({root,build:{outDir:join(tmp,'build')},preview:host}):await createServer({root,cacheDir:join(tmp,'vite'),server:{...host,hmr:false,watch:null}})
   if(!build)await srv.listen()
  }
  b=await chromium.launch({headless:true,args:['--disable-features=MacAppCodeSignClone','--enable-unsafe-swiftshader',process.env.SOFT?'--use-angle=swiftshader':'--use-angle=metal']})
  const context=await b.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,deviceScaleFactor})
  await context.addInitScript(inputIsolation)
  if(custom)await context.addInitScript(custom)
  const p=await context.newPage()
  const errors=[]
  p.on('pageerror',e=>{console.error(e.stack?.slice(0,1600)||e.message);errors.push(e.message)})
  p.on('console',m=>{
   if(m.type()==='error'){console.error(m.text().slice(0,3100));errors.push(m.text().slice(0,100))}
   if(m.type()==='warning'&&!m.text().includes('GPU stall')){if(m.text().includes('GL_INVALID'))errors.push(m.text());else console.warn(m.text().slice(0,360))}
  })
  p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url().split('?')[0])})
  await p.goto(remote||srv.resolvedUrls.local[0]+'?review',{waitUntil:'load',timeout:30000})
  await p.evaluate(()=>document.fonts.ready)
  const shot=async name=>p.screenshot({path:join(tmp,name+'.jpg'),type:'jpeg',quality:94,timeout:20000})
  await run(p,shot,context)
  if(errors.length)throw new Error(errors.slice(0,3).join(', '))
 }finally{
  clearTimeout(timer);process.removeListener('SIGTERM',stop);process.removeListener('SIGINT',stop);await finish()
 }
}
export async function begin(p){
 await p.locator('#start').click()
 await p.waitForSelector('[data-screen="play"]',{timeout:30000})
}

