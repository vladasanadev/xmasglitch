import {clamp} from '../adventure/math.js'

// Yun is a projection. It is possible to step all the way through her or
// speak from the top of the bench. Give the two-shot, close cameras,
// lights and actors one common pair of marks on open ground. Neither
// cutting away nor returning to play changes the player's coordinates.
export function benchMark(g){
 const id=g.dialogue?.anchor?.id
 if(id!=='nell'&&id!=='after')return null
 const dx=g.x+2.16,dz=g.z-2.94
 const r=Math.hypot(dx,dz)
 const direction=r<.42?.439:clamp(Math.atan2(dx,dz),-.891,.933)
 const distance=clamp(r,1.349,2.437)
 return {x:-2.16+Math.sin(direction)*distance,y:0,z:2.94+Math.cos(direction)*distance,direction}
}
