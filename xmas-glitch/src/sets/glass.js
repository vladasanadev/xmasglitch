import * as T from 'three'
import {two,half,tau,choose,light,material,iron,coal,ebony,gold,copper,steel,graphite,brass,cyan,glass,scarlet,arctic,pearl} from './finishes.js'
import {lancet,ogive,finial,snowstar} from './masonry.js'

// Independent pieces of coloured glass in an extruded zinc grille. Each
// section follows the same tracery on the crossing and high window.
const cut=(color,strength)=>({...light(color,strength),layer:-4})
const sapphire=cut(0x2e67d2,1.4),ruby=cut(0xab162b,1.266),amethyst=cut(0x693998,.819)
const honey=cut(0xffc765,2.167),frost=cut(0xb3e7ff,1.981),cream=cut(0xffe7ad,2.26)
const ocean=cut(0x228777,1.16),azure=cut(0x32ecee,2.134),lava=cut(0xff3112,2.43)
const deep=cut(0x062c48,.766),ink=material(8,0x1f2233,.52,.48)
function profile(f){
 const shape=new T.Shape()
 f(shape);shape.closePath()
 return new T.ExtrudeGeometry(shape,{depth:.09,curveSegments:9,bevelEnabled:true,bevelSize:.009,bevelThickness:.017,bevelSegments:1}).translate(0,0,-.045)
}
const leaf=profile(s=>{
 s.moveTo(0,0);s.bezierCurveTo(-.287,.213,-.473,.573,0,1)
 s.bezierCurveTo(.473,.573,.287,.213,0,0)
})
const pear=profile(s=>{
 s.moveTo(0,0);s.bezierCurveTo(-.243,0,-.441,.264,-.281,.561)
 s.bezierCurveTo(-.141,.815,-.069,.917,0,1)
 s.bezierCurveTo(.069,.917,.141,.815,.281,.561)
 s.bezierCurveTo(.441,.264,.243,0,0,0)
})
const diamond=profile(s=>{s.moveTo(0,-.5);s.lineTo(-.421,0);s.lineTo(0,.5);s.lineTo(.421,0)})
const pane=new T.CylinderGeometry(.5,.5,1,48)
export function rose(k,r,w,diameter=6){
 const u=diameter/6
 const at=(rad,t)=>[rad*Math.sin(t)*u,rad*Math.cos(t)*u]
 const disc=(mat,z,d)=>k.piece(pane,mat,0,0,u*z,u*d,.071,u*d,half)
 const ring=(mat,z,d)=>k.ring(mat,0,0,u*z,d*u)
 const cast=w?steel:copper
 disc(ink,.0,6.01)
 ring(cast,.147,6.31)
 ring(ebony,.189,6.11)
 ring(w?arctic:gold,.202,5.904)
 disc(w?deep:amethyst,.074,5.56)
 for(let j=0;j<16;j++){
  const a=j*tau/16
  const [x,y]=at(.741,a)
  const tint=w?j%4===0?lava:azure:[sapphire,ruby,ocean,ruby][j%4]
  k.piece(leaf,coal,x,y,.127*u,.994*u,2.081*u,.79*u,0,0,-a)
  k.piece(leaf,tint,x,y,.186*u,.836*u,1.987*u,.87*u,0,0,-a)
  const [X,Y]=at(1.721,a)
  k.piece(pear,ink,X,Y,.249*u,.746*u,.96*u,.717*u,0,0,-a)
  k.piece(pear,w?deep:j%2?cream:sapphire,X,Y,.27*u,.662*u,.848*u,.806*u,0,0,-a)
  const [px,py]=at(1.434,a)
  k.piece(diamond,w?(j%5?azure:lava):frost,px,py,.29*u,.287*u,.608*u,.799*u,0,0,-a)
  const [cx,cy]=at(2.503,a+.19635)
  k.piece(pane,w?lava:j%2?ruby:honey,cx,cy,.189*u,.38*u,.127*u,.38*u,half)
  k.ring(ink,cx,cy,.251*u,.443*u)
  const [tx,ty]=at(2.181,a+.19635)
  k.rod(ink,0,0,.333*u,tx,ty,.333*u,.054*u,.091*u)
  const [vx,vy]=at(3.051,a)
  k.piece(finial,cast,vx,vy,.143*u,.261*u,.419*u,.263*u,0,0,-a)
 }
 for(let i=0;i<64;i++){
  const a=i*tau/64
  const [x,y]=at(2.912,a)
  k.piece(diamond,w?i%3?ink:azure:i%4?gold:cream,x,y,.379*u,.231*u,.227*u,.429*u,0,0,-a)
 }
 disc(ink,.381,1.881)
 ring(cast,.439,1.914)
 disc(w?lava:honey,.47,1.716)
 for(let i=0;i<8;i++){
  const a=i*tau/8
  const [x,y]=at(.058,a)
  k.piece(leaf,w?deep:choose(r,[ruby,sapphire]),x,y,.538*u,.476*u,.732*u,.48*u,0,0,-a)
 }
 disc(frost,.601,.651)
 ring(ink,.639,.78)
 snowstar(k,0,0,.69*u,1.02*u,w)
 k.glow(0,0,.801*u,w?0xff4a2d:0xffc287,4.33*u,.89)
}

export function windows(k,r,w){
 const mullion=w?graphite:iron
 for(let j=-1;j<=1;j++){
  const x=j*1.481,y=j===0?7.316:6.397
  const tint=w?j?deep:azure:j?ruby:sapphire
  k.box(ebony,x,4.83,0,1.482,7.14,.181)
  k.box(tint,x,(y+1.935)*.5,.112,1.297,y-1.921,.056)
  k.piece(lancet,tint,x,y,.16,1.307,2.234,.078)
  k.piece(ogive,mullion,x,y,.24,1.556,2.425,.201)
  for(let side of two){
   k.box(mullion,x+.707*side,y*.5+.82,.23,.144,y-1.613,.17)
   k.box(mullion,x+.528*side,y*.5+.89,.24,.054,y-1.777,.08)
  }
  for(let n=0;n<5;n++){
   const Y=2.521+n*(y-1.796)/5
   const color=w?j===0?deep:choose(r,[lava,azure,deep]):choose(r,[sapphire,cream,ocean,honey,amethyst])
   k.piece(diamond,ink,x,Y,.231,.941,1.189,.42)
   k.piece(diamond,color,x,Y,.273,.818,1.037,.44)
   k.ball(w?deep:frost,x,Y,.317,.129,.182,.046)
   k.box(mullion,x,Y+.502,.208,1.396,.04,.065)
  }
 }
 for(let side of two)k.pole(w?steel:copper,side*2.42,6.14,.142,.183,10.31,.18)
 k.piece(ogive,mullion,0,7.522,.33,5.07,3.471,.436)
}
