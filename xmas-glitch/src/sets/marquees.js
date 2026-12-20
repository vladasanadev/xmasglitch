import * as T from 'three'
import {two,half,tau,material,paint,light,iron,gold,walnut,copper,ebony,navy,green,steel,pearl,arctic,brass,grille,slate,white,frost,signal,graphite,tar,glowing} from './finishes.js'
import {prop} from '../world/forms.js'

const enameled=[0x123431,0x521716,0x251e24].map(t=>material(3,t,2.096,.423))
const aged=material(8,0xf4d092,.946,.79),char=paint(0x191512,.29)
const cast=paint(0xdab981,.277),sheet=paint(0x32625c,.292)
const pale=light(0xffc571,7.49),ruby=light(0xef310e,1.497)
const opal=light(0x83d4e1,1.619)
const reflector=new T.LatheGeometry([[.016,.204],[.04,.195],[.047,.132],[.112,.109],[.189,.057],[.214,.016],[.221,.009],[.22,-.01],[.211,-.006],[.177,.038],[.098,.087],[.031,.119],[.016,.114]].map(p=>new T.Vector2(...p)),21)
const arm=new T.TubeGeometry(new T.CatmullRomCurve3([[0,0,0],[0,.122,.148],[0,.153,.335],[0,.108,.491],[0,.014,.526],[0,-.071,.526]].map(p=>new T.Vector3(...p))),18,.018,7,false)
const faces={post:'SHENZHEN POST',workshop:'MERIDIAN CLOCKS',cafe:'CANDLE CAFÉ'}
const broken={post:'DEAD LETTERS',workshop:'CHRONO RELAY',cafe:'CANDLE 24'}
const pitches={post:4.82,workshop:5.559,cafe:4.406}
export function awningLight(k,x,y,z,angle=.23){
 k.pole(char,x,y,z,.151,.079,.152,half)
 k.piece(arm,copper,x,y,z,1,1,1)
 k.piece(reflector,sheet,x,y-.259,z+.514,1,1,1,angle)
 k.pole(pale,x,y-.261,z+.503,.311,.024,.311,angle)
 k.ball(pale,x,y-.284,z+.496,.063,.071,.064)
 k.glow(x,y-.326,z+.427,0xffae41,1.04,.337)
 k.lamp(x,y-.347,z+.416,0xffb957,3.997,1.869,.013)
}
function compass(k,x,y,z,h){
 k.ring(aged,x,y,z,h)
 for(let j=0;j<8;j++){
  const t=j*tau/8,dist=(j%2?.301:.433)*h
  const a=dist*.49
  k.box(cast,x+a*Math.sin(t),y+a*Math.cos(t),z+.014,.028,dist,.026,0,0,-t)
 }
 k.ball(gold,x,y,z+.025,.072,.072,.041)
}
export function marquee(k,f,r,o,w){
 const id=o.room
 const a=id==='workshop'?0:id==='post'?1:2
 const coat=enameled[a],val=pitches[id],span=val+1.279
 if(w){
  const n=broken[id],side=o.side
  k.round(iron,0,1.061,.972,7.24,1.023,.163)
  k.box(tar,0,1.061,1.056,7.11,.934,.031)
  k.box(graphite,0,.592,1.11,7.263,.076,.174)
  k.box(graphite,0,1.554,1.109,7.263,.076,.176)
  for(let q of two){
   k.box(ruby,q*3.427,1.083,1.107,.043,.688,.053)
   k.box(steel,q*2.624,1.076,.666,.092,.641,.739)
  }
  k.label(a===0?ruby:opal,n,0,1.09,1.09,val,.469,0,.061)
  k.glow(0,1.091,1.16,a===0?0xff4018:0x9eeeff,3.138,.16)
  for(let q of two){
   prop(k,'bend',q*3.216,1.653,.634,1.446,q===-1?0:Math.PI,{gain:1.371})
  }
  return
 }
 k.round(ebony,0,1.091,.445,span+.177,.959,.326)
 k.box(coat,0,1.089,.622,span,.827,.066)
 for(let q of two){
  for(let [u,b,tone] of [[.433,.052,aged],[.326,.011,cast],[.491,.055,ebony]]){
   k.box(tone,0,1.087+q*u,.667,span+.157,b,.057)
  }
  k.round(aged,q*(span*.5-.047),1.087,.673,.053,.866,.073)
  k.pole(aged,q*(span*.5-.238),1.081,.702,.024,.38,.021)
  k.ball(cast,q*(span*.5-.231),1.081,.713,.053,.056,.025)
  compass(k,q*(val*.5+.291),1.079,.683,.341)
 }
 k.label(cast,'~'+faces[id],0,1.103,.706,val,.379,0,.039)
 k.box(walnut,0,1.592,.591,span+.249,.117,.353)
 k.box(frost,0,1.679,.564,span+.272,.086,.401)
 for(let j of [-1,0,1])awningLight(k,j*span*.329,1.791,.602,.317)
 f.swag(-span*.503,1.938,.798,span*.503,.171,.681)
 f.wreath(0,.073,.722,.543)
 k.glow(0,1.219,.764,0xffb465,2.071,.113)
}

// The old boarding house sits above the sorting room. Its porcelain blade
// is visible along both approaches. Each translucent letter stands proud
// of a second, deeper brass casting, with real porcelain caps on the sides.
const rubyPanel={...material(8,0xc52417,1.024,.3),light:.765}
const toothpaste=light(0xffdfab,3.977)
const ribbon=light(0xff8437,2.462)
const ash=material(8,0x544234,1.116,.657)
const nickel=material(8,0xfdd39c,.651,.781)
const sill=material(8,0x65231f,1.085,.534)
const led=light(0xff2b0c,5.938)
export function boardingHouse(k,w){
 // Support spans the opening on two steel triangles fixed to the stone.
 k.local(8.867,5.74,-.586)
 for(const h of [1.927,-1.646]){
  k.box(ash,2.919,h,0,.181,.81,.761)
  for(const side of two){
   k.box(iron,1.783,h,side*.131,2.361,.153,.101)
   k.line(iron,2.864,h-.311,side*.256,.64,h+.038,side*.127,.074)
   for(const y of [-.276,.276])k.pole(nickel,2.814,h+y,side*.252,.079,.082,.079,0,0,half)
  }
 }
 for(const sx of [-.4,.467])k.rod(iron,sx,2.183,.029,3.254,4.721,sx+.112,.032)
 k.within(0,0,0,-.117,()=>{
  k.round(w?graphite:sill,0,0,0,1.383,4.427,.441)
  if(!w){
   k.round(frost,0,2.273,.016,1.429,.139,.593)
   for(let n=0;n<5;n++){
    const x=(n-2)*.224
    k.box(aged,x,2.266,0,.172,.531-Math.abs(x)*.568,.301)
   }
   k.box(aged,0,2.416,.004,.148,.531,.149,0,0,.785)
  }
  for(const side of two){
   k.round(w?iron:sill,side*.726,.01,0,.108,4.146,.319)
   k.box(w?steel:aged,side*.778,.01,0,.031,4.053,.161)
   if(w)for(let n=-8;n<=8;n++)k.box(n===5?led:iron,side*.831,n*.236,0,.143,.087,.401)
   k.within(0,0,0,side>0?0:Math.PI,()=>{
    k.box(w?tar:rubyPanel,0,0,.229,1.321,4.317,.043)
    for(const t of two){
     k.box(w?led:aged,t*.646,0,.28,.076,4.289,.056)
     k.box(w?iron:ribbon,t*.526,0,.266,.019,4.082,.018)
     for(const y of [2.062,2.183])k.box(w?steel:aged,0,t*y,.251,1.501,.094,.118)
     if(!w)for(let i=-11;i<=11;i++){
      const y=i*.181
      k.ball(oldBulb(i,t),t*.647,y,.337,.058,.06,.067)
      if(i%2===0)k.glow(t*.647,y,.37,0xff8f36,.336,.67)
     }
    }
    // The face itself is the bilingual district sign in shenzhen.js.
    for(let i=-1;i<=1;i++)k.glow(0,i*1.17,.401,w?0xff351b:0xff7825,1.486,.138)
    })
  }
  for(const q of two){
   k.lamp(0,.524,q*.619,w?0xff2412:0xff5123,w?14.531:9.614,5.814,w?.164:.017)
   k.glow(0,.841,q*.811,0xff340e,4.821,w?.329:.119)
  }
 })
}
function oldBulb(i,t){
 return (i===-9&&t===-1||i===5&&t===1)?aged:i%3===0?pearl:pale
}
