import {shift} from './motion.js'

// The gift is on the south edge of the same plinth in both worlds.
// Only the insert camera moves. The player can stand on any side.
export const GLASS={x:-5.283,y:1.123,z:-3.213,r:.219}
const tag=['For Mei & Yun','Someone carved Yun’s name back into the brass. The winding key is missing.']
const key=['A key in the glass','It fits the train on the other side.']
const wound=['The spring catches','The tiny wheels are straining. Bring the train back to Christmas.']
const verse=['In Dad’s handwriting','“Two window seats. I promised you both.”']
const memory=['Two window seats','Every time the train came round, Yun would wave.']

export function inspect(g,o){
 const mode=g.ending||!g.world&&g.flags.primed?'music':g.world?g.flags.primed?'charged':'key':'tag'
 const line=mode==='music'?g.flags.globe?memory:verse:mode==='charged'?wound:mode==='key'?key:tag
 g.scene(o,[[...line]])
 const d=g.dialogue
 d.globe=mode
 if(mode==='music')sing(g)
}
function sing(g){
 g.learn('globe')
 g.globeAt=g.age
 g.emit('souvenir')
}
function change(g,stage,line,cut=true){
 const d=g.dialogue
 d.globe=stage
 d.lines=[[...line]]
 if(cut)d.time=0
 g.emit('say',d.lines[0])
}
export function wind(g){
 if(g.dialogue?.globe!=='key')return false
 g.learn('primed')
 g.woundAt=g.age
 g.emit('wind')
 change(g,'charged',wound,false)
 return true
}
export function turnGlass(g){
 const d=g.dialogue
 if(!d?.globe||d.globe==='music'||g.cooldown>0||g.ending)return
 const world=g.world
 shift(g)
 if(world===g.world)return
 if(g.world)change(g,g.flags.primed?'charged':'key',g.flags.primed?wound:key)
 else if(g.flags.primed){
  change(g,'music',verse)
  sing(g)
 }else change(g,'tag',tag)
}

// The carriage eases under the lamp, then the escapement picks up speed.
// The camera and the toy both follow this angular displacement.
export function trainAngle(t){
 const distance=t+.226*Math.expm1(-t/.226)
 const ease=x=>Math.log1p(Math.exp(-2*Math.abs(x)))+2*Math.max(0,x)
 const underLamp=x=>ease(x-1.32)-ease(x-4.02)
 return -.814+.538*distance-.183*(underLamp(distance)-underLamp(0))
}
