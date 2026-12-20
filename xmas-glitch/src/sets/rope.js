import {cordon,grade} from '../adventure/plan.js'
import {material,steel,paint,tar,graphite,signal,iron,gold,scarlet} from './finishes.js'

const velvet=material(4,0xa51d23,.14,.36),braid=paint(0x8f591c,.33)
const collar=material(8,0x916432,.166,.644),cast=material(8,0x554027,.293,.604)
const lamp=paint(0xeab56d,.167)
export function rope(k,w){
 const trim=w?steel:gold,body=w?iron:collar
 for(const {x,z,span,yaw} of cordon){
  k.within(x,0,z,yaw,()=>{
   const start=-span*.5
   const {x:worldX,z:worldZ}=k.toWorld(start,0,0)
   const y=grade(worldX,worldZ),height=.828-y
   k.contact(start,y,0,.811,.769,.76)
   k.pole(w?graphite:cast,start,y+.048,0,.251,.106,.251)
   k.pole(body,start,y+.109,0,.189,.031,.189)
   k.pole(trim,start,y+.164,0,.117,.101,.117)
   k.pole(body,start,y+height*.5,0,.064,height,.064)
   k.pole(trim,start,.768,0,.099,.121,.099)
   k.pole(body,start,.851,0,.11,.062,.11)
   k.pole(w?scarlet:cast,start,.874,0,.127,.021,.127)
   if(w){
    k.box(graphite,start,.929,0,.113,.109,.113)
    k.box(signal,start,.938,.056,.071,.041,.013)
    k.glow(start,.921,.071,0xff3207,.429,.813)
   }else k.ball(lamp,start,.923,0,.131,.132,.131)
   const n=16,dip=w?.174:.31
   const at=t=>[start+t*span,.821-4*t*(1.-t)*dip,.02*Math.sin(4.33*t)]
   let A=at(0)
   for(let j=1;j<=n;j++){
    const B=at(j/n)
    k.line(w?tar:velvet,...A,...B,w?.026:.041)
    if(j===1||j===n||w&&j%4===0){
     const D=A.map((v,i)=>v*.31+B[i]*.69)
     k.line(w?steel:braid,...A,...D,w?.041:.046)
    }
    A=B
   }
  })
 }
}
