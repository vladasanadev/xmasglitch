import {casement} from '../world/casement.js'
import {two,half,shapes,choose,light,material,stone,slate,brick,green,steel,graphite,rust,grille,oak,ebony,tar,frost,brass,copper,iron,glass,fire,arctic,scarlet,glowing,signal} from './finishes.js'

const lemon=light(0xffbb67,1.56),fireplace=light(0xf78338,1.36),cold=light(0x5e85aa,.343)
const beam=material(3,0x623525,2.52,.32),patina=material(8,0x568079,2.927,.58)
const slateBlue=material(5,0x456070,1.76,.46)
const lead=material(8,0x5a565f,2.652,.482)
const coal=material(14,0x504b47,3.874,.291)
const limestone=material(14,0xdec8af,3.682,.29)
const trim=[stone,limestone,slate,beam,patina]

// The edges of houses facing the railway are especially visible against
// the mist. Separate flues, flashing and dormers break the snow line.
export function eaves(k,r,W,H,D,rise,surface){
 const bar=choose(r,[green,slateBlue,beam,lead])
 const x=W*(.137+.211*r())*(r()<.5?-1:1)
 const z=(r()-.5)*D*.51
 const height=rise*.9+1.17+1.42*r()
 k.box(choose(r,[brick,coal,limestone]),x,H+height*.5-.63,z,.759,height,1.38)
 k.box(lead,x,H+height-.944,z,.803,.28,1.49)
 k.box(stone,x,H+height-.698,z,.992,.242,1.536)
 k.box(frost,x,H+height-.514,z,1.021,.184,1.603)
 for(const dir of two){
  const h=.42+r()*.46
  k.pole(brick,x,H+height-.536+.5*h,z+dir*.38,.395,h,.395)
  k.pole(rust,x,H+height-.489+h,z+dir*.38,.484,.141,.484)
  k.pole(tar,x,H+height-.411+h,z+dir*.38,.343,.038,.343)
  if(dir===1&&height>5.783)k.vent(x,H+height-.385+h,z+dir*.38,1.422*height,.163,1.168,0x92817b,65,.871,.172)
 }
 k.box(bar,0,H+rise,0,.244,.611,D+1.075)
 for(let sign of two){
  k.within(0,H,0,sign>0?0:Math.PI,()=>{
   const z=D*.5
   k.box(bar,0,rise*.2117,z+.066,W*.636,.182,.196)
   for(let j of two){
    const x=j*W*.256
    k.box(bar,x,rise*.21,z+.139,.126,rise*.461,.186)
    k.rod(bar,x,rise*.419,z+.168,j*.918,.013,z+.168,.112)
   }
   casement(k,r()<.58?lemon:cold,0,.356+.281*rise,z+.163,W*.133,rise*.462,false,r())
   if(r()<.471){
    k.box(bar,0,.116,z+.392,W*.381,.163,.771)
    k.box(frost,0,.217,z+.392,W*.398,.112,.808)
   }
  })
  k.within(0,H,0,sign>0?half:-half,()=>{
   k.box(bar,0,-.042,W*.5+.281,D+1.02,.196,.346)
   for(let j=-1;j<=1;j++){
    if(r()<.29)continue
    const x=j*D*.294
    const h=rise*(.273+.157*r())
    const width=1.446+.45*r()
    const depth=.297*W
    const d=W*.5-.241
    k.box(surface,x,h*.53,d-depth*.5,width,h+.188,depth)
    k.roof(bar,x,h+.059,d-depth*.5,width,.846,depth+.073)
    for(const sign of two){
     const a=Math.atan2(.816,width*.5)
     k.box(slate,x+sign*width*.239,h+.412,d-depth*.5,Math.hypot(width*.5,.836)+.397,.168,depth+.477,0,0,-sign*a)
     k.box(frost,x+sign*width*.239,h+.553,d-depth*.5,Math.hypot(width*.5,.836)+.446,.153,depth+.536,0,0,-sign*a)
    }
    casement(k,choose(r,[cold,fireplace,cold,lemon]),x,h*.583+.069,d+.046,.662*width,h*.743,false,r())
   }
  })
 }
 if(r()<.389){
  const dir=x>0?-1:1
  const y=rise+H
  const x2=dir*W*.421,z2=D*.382
  k.pole(choose(r,trim),x2,H, z2,1.74,rise*1.51,1.74)
  k.pole(beam,x2,y-.352*rise,z2,1.83,.182,1.83)
  k.pole(patina,x2,y-.277*rise,z2,1.961,.136,1.961)
  k.piece(shapes.cone,patina,x2,y+1.261,z2,2.096,4.788,2.097)
  k.piece(shapes.cone,frost,x2+.073,y+1.594,z2,1.864,4.451,1.854)
  k.pole(copper,x2,y+3.762,z2,.064,.999,.064)
  k.ball(brass,x2,y+4.184,z2,.19,.217,.19)
 }
}
export function storey(k,r,W,D,Y,H,style,cyber){
 const trimStyle=cyber?style%2?iron:patina:style%3?limestone:beam
 if(cyber){
  const a=r()*W-W*.5
  if(r()>.26)k.box(lead,a*.87,Y,D*.5,.079,H+.045,.206)
  if(r()<.394){
   k.box(graphite,a*.61,Y-H*.321,D*.5+.331,2.11,.823,.96)
   k.box(grille,a*.61,Y-H*.343,D*.5+.751,1.839,.588,.243)
   for(let j of two)k.box(rust,a*.61+.79*j,Y-H*.357,D*.5+.77,.067,.691,.28)
  }
  if(r()<.204){
   const x=W*(r()-.5)*.557
   k.box(tar,x,Y+.811,D*.5+.154,3.579,.241,.458)
   k.box(r()<.331?signal:arctic,x,Y+.822,D*.5+.397,3.43,.071,.036)
  }
  return
 }
 const y=Y-H*.407
 k.box(trimStyle,0,y,D*.5,W+.07,.162,.248)
 k.box(lead,0,y+.041,D*.5+.152,W+.14,.076,.123)
 if(r()>.342)k.box(frost,0,y+.104,D*.5+.141,W+.142,.074,.152)
 for(const sign of two){
  k.box(trimStyle,sign*W*.461,Y,D*.5,.185,H+.21,.264)
  if(style===0)k.rod(beam,sign*.461*W,y+.044,D*.5+.063,sign*.275*W,y+H-.212,D*.5+.063,.145)
 }
 if(r()<.289){
  const x=W*(r()-.5)*.457
  const width=.428*W
  k.box(beam,x,Y-.92,D*.5+.546,width+.09,.266,1.211)
  k.box(frost,x,Y-.756,D*.5+.523,width+.167,.133,1.277)
  for(let j of two)k.rod(beam,x+width*.395*j,Y-1.801,D*.5,x+width*.395*j,Y-1.031,D*.5+1.021,.17)
  k.box(trimStyle,x,Y+.015,D*.5+1.051,width,.103,.144)
  for(let j=-4;j<=4;j++)k.box(beam,x+width*j*.116,Y-.381,D*.5+1.052,.097,.798,.122)
 }
}
export function towerPlant(k,r,W,H,D){
 const grey=choose(r,[iron,steel,rust,lead])
 const side=r()<.5?1:-1
 const u=side*W*.432
 for(let n=0;n<3;n++){
  const x=u-.391*n*side
  k.pole(n===1?rust:grey,x,H*.5,D*.5+.228,.234,H+1.181,.243)
  for(let j=0;j<6;j++)k.pole(iron,x,H*(.5+j/12),D*.5+.228,.321,.153,.323)
 }
 k.box(grey,-u,H*.5,0,W*.274,H*1.01,D*.612)
 k.box(graphite,-u-side*W*.139,H*.5,0,.147,H*.99,D*.458)
 const color=r()<.51?signal:arctic
 for(let b of two){
  k.box(color,-u-side*W*.13,H*.614,b*D*.252,.131,H*.621,.096)
  k.box(lead,-u,H*.897,b*D*.289,W*.311,1.21,.211)
 }
 const rim=H*(.619+r()*.257)
 k.box(lead,0,rim,0,W+.97,.503,D+1.54)
 k.box(steel,0,rim-.481,0,W+.81,.364,D+1.21)
 for(let sign of two){
  const n=Math.round(W/.529)
  for(let j=0;j<n;j++)k.box(grey,(j/n-.48)*W,rim+1.341,sign*(D*.5+.29),.217,2.71,.462)
 }
 if(r()<.47){
  const x=W*.411,y=H+2.14
  k.pole(grey,x,H,0,2.784,6.83,2.767)
  for(let i=0;i<3;i++)k.pole(graphite,x,y-.681+i*.731,0,2.986,.312,2.974)
  k.pole(signal,x,y+1.549,0,.431,.093,.43)
  k.glow(x,y+1.549,0,0xff360b,3.06,1.65)
  k.vent(x,y+1.536,0,18.431,.846,.991,0xff6428,94,1.31,.146)
 }
}
