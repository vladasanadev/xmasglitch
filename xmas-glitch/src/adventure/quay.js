// The stairs, landing and deck are shared between the simulation,
// spatial sound and the set. A sailor can board in either reality.
export const quay={
 entry:4.168, width:3.13, start:26, risers:12, run:.357, rise:.165,
 landing:-1.98, end:33.206, extent:11.45, tide:-2.803,
 gang:-1.542, gap:2.009, deck:-1.752, shipX:-4.672, shipZ:36.041,
 bellX:-.379,bellZ:37.245
}
const q=quay
export const spans=[[-26.5,q.entry-q.width/2],[q.entry+q.width/2,26.5]]
export const step=(j)=>[q.start+q.run*(j+.5),-q.rise*(j+1)]
export const highWater=q.start+q.risers*q.run
export const ropeEnds=[[-q.extent,q.gang-q.gap/2],[q.gang+q.gap/2,q.extent]]
export const stern=-10.018,bow=.905,beam=1.813
export function quayPlan(space){
 const box=(type,x,y,z,w,h,d,camera=false)=>space.box(type,x,y,z,w,h,d,{visible:false,camera:camera||type==='quayRail'||type==='gunwale'})
 const rail=(z,a,b,y=q.landing)=>box('quayRail',(a+b)/2,y,z,b-a,1.238,.127)
 for(const [a,b]of spans){
  box('railing',(a+b)/2,-8.31,26.08,b-a,9.79,.59,true)
  rail(highWater+.067,Math.max(-q.extent,a),Math.min(q.extent,b))
 }
 for(let j=0;j<q.risers;j++){
  const [z,y]=step(j)
  box('ferryStep',q.entry,-4,z,q.width,y+4,q.run,true)
 }
 space.box('ferrySign',q.entry,2.398,26.159,q.width+.11,.607,.194,{visible:false,collide:false})
 for(const s of [-1,1]){
  box('ferryPost',q.entry+s*q.width/2,0,26.229,.181,2.99,.232,true)
  for(let j=0;j<q.risers;j++){
   const [z,y]=step(j)
   box('quayRail',q.entry+s*q.width/2,y,z,.153,1.274,q.run)
  }
  box('quayRail',s*(q.extent-.047),q.landing,(highWater+q.end)/2,.153,1.173,q.end-highWater)
  box('quayRail',q.gang+s*q.gap/2,-2,33.654,.119,1.469,1.144)
 }
 box('pier',0,q.landing-.395,(highWater+q.end)*.5,q.extent*2,.395,q.end-highWater,true)
 for(const [a,b]of ropeEnds)rail(q.end-.031,a,b)
 box('gangway',q.gang,-2.21,33.799,q.gap,.353,1.629,true)
 box('ferry',(stern+bow)*.5,q.deck-1.4,q.shipZ,bow-stern,1.4,beam*2,true)
 for(const [a,b]of [[stern,q.gang-q.gap/2],[q.gang+q.gap/2,bow]])rail(q.shipZ-beam,a,b,q.deck)
 rail(q.shipZ+beam,stern,bow,q.deck)
 for(const x of [stern,bow])box('gunwale',x,q.deck,q.shipZ,.153,1.261,beam*2)
 box('wheelhouse',-6.66,q.deck,q.shipZ,4.65,2.583,2.019,true)
 box('bellMast',q.bellX,q.deck,q.bellZ,.439,2.147,.461,true)
 // Leave a walkable aisle past the freight.
 box('freight',8.539,q.landing,31.95,2.241,1.151,1.221,true)
}
