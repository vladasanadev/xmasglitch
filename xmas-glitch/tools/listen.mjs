// Capture only the game's Web Audio stereo master. No system or microphone
// recording. The same player path works on an optimized build or in Vite.
import {test,begin,tmp} from './browser.mjs'
import assert from 'node:assert/strict'
import {writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import {execFileSync} from 'node:child_process'

export function observeMix(){
 const connect=AudioNode.prototype.connect
 AudioNode.prototype.connect=function(...args){
  const out=connect.apply(this,args)
  if(window.mix||!(this instanceof DynamicsCompressorNode)||args[0]!==this.context.destination)return out
  const c=this.context
  const mix=window.mix={ctx:c,blocks:[],events:[],t0:c.currentTime,drop:0}
  const tap=c.createScriptProcessor(4096,2,2)
  tap.onaudioprocess=({inputBuffer,playbackTime})=>{
   if(!mix.blocks.length)mix.start=c.currentTime
   if(mix.last&&playbackTime-mix.last>(inputBuffer.duration*1.7))mix.drop++
   mix.last=playbackTime
   const left=inputBuffer.getChannelData(0),right=inputBuffer.getChannelData(1)
   const block=new Float32Array(inputBuffer.length*2)
   for(let i=0;i<left.length;i++){block[2*i]=left[i];block[2*i+1]=right[i]}
   const bytes=new Uint8Array(block.buffer)
   mix.blocks.push(btoa(String.fromCharCode(...bytes)))
  }
  connect.call(this,tap);connect.call(tap,c.destination)
  return out
 }
}
export async function pcm(p,base){
 const m=await p.evaluate(()=>{
  const {blocks,ctx,events,drop}=window.mix
  return {events,drop,count:blocks.length,rate:ctx.sampleRate}
 })
 const parts=[]
 for(let n=0;n<m.count;n+=36){
  const more=await p.evaluate(i=>window.mix.blocks.slice(i,i+36),n)
  for(let b of more)if(parts.length<m.count)parts.push(Buffer.from(b,'base64'))
 }
 const raw=Buffer.concat(parts)
 const sample=new Float32Array(raw.buffer,raw.byteOffset,raw.length/4)
 let peak=0,ss=0,first=null
 for(let i=0;i<sample.length;i++){
  const s=sample[i]
  peak=Math.max(peak,Math.abs(s))
  ss+=s*s
  if(first==null&&Math.abs(s)>.002)first=i/(2*m.rate)
 }
 assert.ok(first!==null&&first<.65&&peak<1&&peak>.042&&Number.isFinite(ss))
 const db=x=>Math.round(200*Math.log10(Math.max(.0000001,x)))/10
 console.log('Master',m.rate,first.toFixed(4),'s output start, peak and RMS dBFS',db(peak),db(Math.sqrt(ss/sample.length)),'blocks skipped',m.drop)
 for(let [label,time]of m.events)console.log(label,time.toFixed(3))
 await writeFile(base+'.json',JSON.stringify(m))
 execFileSync('ffmpeg',['-v','error','-f','f32le','-ar',String(m.rate),'-ac','2','-i','-','-y','-c:a','pcm_s24le',base+'.wav'],{input:raw})
 return m
}
if(process.argv[1].endsWith('/listen.mjs'))await test(async p=>{
 const mark=name=>p.evaluate(n=>{const m=window.mix;m.events.push([n,m.ctx.currentTime-m.t0])},name)
 const go=p.keyboard
 const visible=(key,timeout=9100)=>p.locator(key).first().waitFor({state:'visible',timeout})
 await visible('#start',80000)
 await begin(p)
 await mark('start')
 await p.waitForTimeout(3950)
 await mark('walk')
 await go.down('KeyW');await go.down('KeyD')
 await p.waitForTimeout(1060);await go.up('KeyD')
 await visible('#prompt')
 await go.up('KeyW')
 await p.waitForTimeout(441)
 assert.match(await p.locator('#prompt').textContent(),/telephone/i)
 await mark('dial')
 await go.press('f');await visible('#dialogue')
 await p.waitForTimeout(5921)
 await mark('voice')
 await go.press('f')
 for(const line of ['I kept calling','Where are you','Our bench']){
  await p.locator('#line').filter({hasText:line}).waitFor({state:'visible',timeout:11288})
  await mark(line)
 }
 await p.waitForTimeout(8581)
 await go.press('f')
 await visible('#prompt[data-command=shift]')
 await mark('shift')
 await go.press('e')
 await visible('body[data-world="1"]')
 await p.waitForTimeout(1464)
 await go.down('KeyW');await go.down('KeyA')
 await mark('puddles')
 await p.waitForTimeout(1467)
 await go.up('KeyA');await go.up('KeyW')
 await p.waitForTimeout(2547)
 console.log(await p.evaluate(()=>{
  const f=window.review?.app?.audio.foley
  return f?[f.error,f.buffer?.duration,f.total,f.peak,Object.fromEntries(f.heard)]:[performance.getEntriesByType('resource').some(r=>r.name.endsWith('foley.mp3'))]
 }))
 await pcm(p,join(tmp,process.env.MIX||'mix'))
},{width:1120,height:630,custom:observeMix,build:!!process.env.BUILD})
