export const clamp=(x,lo=0,hi=1)=>Math.max(lo,Math.min(hi,x))
export const mix=(a,b,t)=>a+(b-a)*t
export const damp=(a,b,rate,dt)=>mix(a,b,1-Math.exp(-rate*dt))
export const approach=(a,b,k)=>a<b?Math.min(a+k,b):Math.max(a-k,b)
export function smooth(t){t=clamp(t);return t*t*(3-2*t)}
export const delta=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a))
export const angle=(a,b,rate,dt)=>a+delta(a,b)*(1-Math.exp(-rate*dt))
export function random(seed){
 let n=seed|0
 return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}
}
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export const HALF=Math.PI/2, TAU=Math.PI*2
export const WINTER=0,FAULT=1,BOTH=2
export const phaseName=['Christmas','Glitch']
