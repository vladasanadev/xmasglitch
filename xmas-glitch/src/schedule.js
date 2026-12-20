// Let taps and compositor frames through during CPU-heavy scene assembly.
// Safari can yield without the nested timer clamp via a message channel.
let channel
const queue=[]
export function breathe(){
 if(globalThis.scheduler?.yield)return globalThis.scheduler.yield()
 if(!channel){
  channel=new MessageChannel()
  channel.port1.onmessage=()=>queue.shift()()
 }
 return new Promise(resolve=>{queue.push(resolve);channel.port2.postMessage(0)})
}
export async function assemble(parts){
 let start=performance.now()
 for(const _ of parts){
  if(performance.now()-start<7)continue
  await breathe()
  start=performance.now()
 }
}
