import * as T from 'three'
import {quay as q,stern,bow,beam} from '../adventure/quay.js'
import {two,tau,half,shapes,material,light,stone,green,steel,graphite,rust,grille,walnut,oak,ebony,tar,white,navy,gold,frost,copper,iron,glass,fire,filament,pearl,arctic,scarlet,signal,strand} from './finishes.js'
import {bell,finial} from './masonry.js'
import {drift} from './paving.js'

const bronze=material(8,0xf3b06a,1.94,.791)
const paint=material(8,0x0f2b29,1.581,.611),signalRed=material(8,0xa42a12,1.21,.532)
const oldWood=material(3,0x803a1b,.857,.618),decking=material(13,0xd6ad8e,1.67,.413)
const cream=material(4,0xfae1ad,1.241,.59),char=material(8,0x161519,.839,.473)
const line=material(10,0xc89863,.521,.279),tread=material(8,0x31424b,1.176,.571)
const redLight=light(0xff3017,4.37),jade=light(0x30fbbc,4.311),sodium=light(0xffb147,2.61)
const warm=0xffb351,blue=0x42dfff,error=0xff350e
const z0=q.shipZ,ax=q.shipX
const bellX=q.bellX-ax,bellZ=q.bellZ-z0
const clamp01=t=>Math.max(0,Math.min(1,t))
// Half breadth, measured at unequal frame spacings. The waterline narrows
// sharply at the bow and runs almost flat for two thirds of the boat.
const curve=new T.CatmullRomCurve3([
 [-6.96,.014,.198],[-6.84,.837,.159],[-6.371,1.482,.121],[-5.47,1.971,.054],
 [-4.26,2.089,0],[-1.1,2.117,0],[2.526,2.093,.006],[4.876,2.049,.026],
 [5.707,1.856,.061],[6.617,1.227,.168],[7.231,.514,.278],[7.476,.014,.364]
].map(p=>new T.Vector3(...p)))
const N=44
const ribs=curve.getPoints(N)
function pointAt(i,side,y=0,flare=0){
 const {x,y:b,z:rise}=ribs[i]
 const w=b*(1-.241*y*y)+flare
 return [x*(1-.026*y*y),rise+y,w*side]
}
function hullShape(cap){
 const verts=[],uv=[],index=[]
 const rows=cap?[-1,1]:[-1.791,-1.406,-1.099,-.77,-.574,-.148,.007,.219]
 for(const side of cap?[1]:two){
  const head=verts.length/3
  for(let j=0;j<rows.length;j++)for(let i=0;i<=N;i++){
   const point=pointAt(i,cap?rows[j]:side,cap?-.01:rows[j])
   verts.push(...point)
   uv.push(i/N,j/(rows.length-1))
   if(!i||!j)continue
   const a=head+j*(N+1)+i,b=a-N-1
   const order=[b-1,b,a,b-1,a,a-1]
   index.push(...((side===1&&!cap)?order:order.reverse()))
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(verts,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(index);geo.computeVertexNormals()
 geo.name=cap?'Foredeck':'Riveted hull'
 return geo
}
const sidePlate=hullShape(false),lid=hullShape(true)
function buildHull(k,w,r){
 const plate=w?tread:paint,rail=w?steel:bronze
 k.piece(sidePlate,plate,0,0,0,1,1,1)
 k.piece(lid,w?grille:decking,0,0,0,1,1,1)
 for(const s of two){
  const a=s>0?redLight:jade
  for(let j=0;j<N;j++){
   for(const [h,mat,width]of [[-.881,w?signal:signalRed,.157],[-.432,tar,.124],[-.367,graphite,.042],[.148,rail,.062],[.21,w?graphite:oldWood,.084]]){
    if(s<0&&h>0&&ribs[j].x>=q.gang-ax-q.gap*.5-.28&&ribs[j].x<=q.gang-ax+q.gap*.5)continue
    k.rod(mat,...pointAt(j,s,h,.028),...pointAt(j+1,s,h,.028),width,width)
   }
   if(j%2)continue
   const [x,y,z]=pointAt(j,s,-.216,.021)
   k.ball(rail,x,y,z,.037,.037,.03)
   k.ball(rail,x,y-.287,z,.037,.037,.03)
  }
  for(let j=0;j<9;j++){
   const x=-5.19+j*1.172
   if(s<0&&x>1.5)continue
   k.pole(char,x,-.15,2.053*s,.412,.142,.412,half)
   k.ring(rail,x,-.15,2.133*s,.379)
   k.pole(j%5===0?char:w?arctic:fire,x,-.15,2.117*s,.305,.01,.305,half)
  }
  for(let j=0;j<18;j++){
   k.box(w?steel:j%3===1?decking:oak,0,-.016,1.918*(j/17-.5)*s-.99*s,9.83,.037,.108)
  }
  const extent=bow-ax,left=stern-ax
  function guard(x1,x2,z){
   const n=Math.ceil((x2-x1)/1.317)
   for(let i=0;i<=n;i++){
    const x=x1+(x2-x1)*i/n
    k.pole(plate,x,.593,z,.053,1.189,.053)
    k.pole(rail,x,1.027,z,.084,.078,.086)
    k.pole(rail,x,.175,z,.086,.321,.093)
    k.ball(rail,x,1.157,z,.082,.089,.077)
   }
   for(const h of [.419,.84,1.142])k.line(h<1?iron:w?rust:oldWood,x1,h,z,x2,h,z,h<1?.033:.064)
  }
  if(s>0)guard(left,extent,s*beam)
  else{
   guard(left,q.gang-ax-q.gap*.5,s*beam)
   guard(q.gang-ax+q.gap*.5,extent,s*beam)
  }
  for(const x of [left,extent]){
   k.line(iron,x,.551,s*beam,x,.551,0,.032)
   k.line(rail,x,1.141,s*beam,x,1.141,0,.058)
   k.pole(iron,x,.584,s*.502,.061,1.168,.061)
  }
  for(const x of [-4.911,-1.74,1.063]){
   k.ring(tar,x,-.438,2.163*s,.724)
   k.piece(shapes.torus,char,x,-.438,2.146*s,.652,.653,3.338)
   k.ring(graphite,x,-.438,2.221*s,.608)
   for(let d of two)k.line(line,x,-.126,2.221*s,x+d*.244,.963,beam*s,.026)
  }
  k.pole(ink,5.332,1.211,s*1.756,.286,.117,.286)
  k.pole(a,5.332,1.364,s*1.756,.197,.201,.187)
  k.pole(ink,5.332,1.493,s*1.756,.244,.063,.245)
  k.glow(5.332,1.364,s*1.756,s>0?error:0x29ff96,1.474,.912)
  k.lamp(5.291,1.417,s*1.764,s>0?error:0x43ff98,.813,2.821)
 }
 for(const s of [-1,1]){
  const x=s>0?6.318:-5.971
  k.pole(ink,x,.311,0,.457,.508,.457)
  k.pole(rail,x,.548,0,.556,.063,.556)
  for(let i=0;i<5;i++)k.ring(line,x,.239+.042*i,0,.524,half)
  for(let i=0;i<7;i++)k.piece(shapes.torus,line,x-.047*s,.053+i*.042,.738,.897,.599,.937,half,.1,.01+i*.047)
 }
 if(!w)for(let i=0;i<11;i++)drift(k,r,r()*8.8-4.37,.012,1.857,.425+.913*r(),.063+.088*r(),.368+r()*.291)
}
const ink=material(8,0x293037,1.411,.54)
function wheel(k,x,y,z){
 for(const r of [.694,.749])k.ring(oldWood,x,y,z,r,0,half)
 for(let i=0;i<8;i++){
  const u=i*tau/8,dy=Math.sin(u),dz=Math.cos(u)
  k.line(oldWood,x,y,z,x,y+dy*.461,z+dz*.461,.041)
  k.ball(bronze,x,y+dy*.411,z+dz*.411,.048,.052,.048)
 }
 k.pole(copper,x,y,z,.187,.171,.187,0,0,half)
 k.pole(iron,x+.143,y,z,.062,.2,.062,0,0,half)
}
function floatRing(k,x,y,z,w){
 k.rod(ink,x-.421,y+.471,z-.086,x+.421,y-.474,z-.086,.062,.054)
 for(let i=0;i<24;i++){
  const a=tau*i/24
  const x0=x+.37*Math.sin(a),y0=y+.37*Math.cos(a)
  const x1=x+.37*Math.sin(a+tau/24),y1=y+.37*Math.cos(a+tau/24)
  k.line(i%6<2?cream:w?scarlet:signalRed,x0,y0,z,x1,y1,z,.17)
  if(i%6===1)k.rod(line,x0,y0,z,x0+.055*Math.sin(a),y0+.055*Math.cos(a),z-.033,.024)
 }
 k.ring(line,x,y,z-.021,.969)
}

function deckhouse(k,f,r,w){
 const paintwork=w?graphite:cream,rail=w?steel:bronze,frame=w?rust:oldWood
 // The helmsman sees over the sheer through a shallow projecting bay.
 // Leave the openings clear at eye height. Looking in reveals the wheel,
 // sounding tubes, gauges and route log under a hanging oil lamp.
 k.box(w?rust:ebony,0,.398,0,4.619,.807,1.998)
 k.box(frame,0,2.217,0,4.737,.366,2.038)
 for(const s of two){
  const side=s*1.011
  k.box(paintwork,0,.423,side,4.634,.746,.037)
  for(let j=0;j<7;j++){
   const x=(j-3)*.636
   k.box(w?ink:paint,x,.421,side*1.021,.541,.526,.031)
   k.box(paintwork,x,.421,side*1.042,.427,.426,.023)
   if(j%2===0)k.ball(rail,x,.417,side*1.056,.091,.09,.026)
  }
  for(let i=0;i<9;i++){
   const x=(i-4)*.559
   k.box(frame,x,1.449,side,i%2?.041:.099,1.37,.111)
   k.box(rail,x,1.721,side*.981,.014,.461,.023)
  }
  for(let h of [.096,.816,1.793,2.067]){
   k.box(frame,0,h,side,4.674,h===1.793?.043:.117,.122)
   if(h!==1.793)k.box(rail,0,h+.041,side*1.072,4.666,.023,.023)
  }
  k.box(paintwork,0,2.252,side,4.598,.281,.092)
  for(let i=0;i<5;i++)k.box(frame,s*2.291,1.487,(i-2)*.49,.089,1.428,.065)
  k.box(frame,s*2.291,1.792,0,.123,.047,1.991)
  k.box(paintwork,s*2.316,.56,0,.09,1.066,2.069)
  for(let j=-4;j<=4;j++)k.box(frame,s*2.368,.582,j*.223,.041,.857,.013)
  for(let j of two)k.box(rail,s*2.366,.563+j*.409,0,.067,.054,2.048)
  k.box(rail,s*2.34,1.011,0,.111,.074,2.117)
  k.box(rail,s*2.34,2.077,0,.124,.069,2.117)
  // Lanterns under the brow cast a warm pool down the bronze trim.
  for(let end of two){
   const x=2.221*end,z=s*1.067
   k.pole(frame,x,1.157,z,.137,2.368,.137)
   k.pole(rail,x,1.184,z,.147,.083,.144)
   k.box(rail,x,1.899,z*1.108,.187,.087,.24)
   k.pole(w?arctic:sodium,x,1.755,z*1.15,.122,.226,.122)
   k.pole(rail,x,1.649,z*1.15,.159,.064,.159)
   k.glow(x,1.804,z*1.15,w?blue:warm,1.157,.754)
   k.lamp(x+.073,1.747,z*1.231,w?blue:warm,2.137,3.641)
  }
  k.box(w?ink:paint,0,2.281,s*1.086,3.235,.369,.084)
  k.label(w?arctic:pearl,w?'RETURN  404':'THE  STARLING',0,2.282,s*1.137,2.819,.177,s<0?Math.PI:0,.024)
  floatRing(k,-1.486,1.239,s*1.179,w)
 }
 k.box(frame,-1.121,1.427,0,.107,1.239,1.949)
 for(let i=0;i<4;i++){
  k.box(w?arctic:sodium,-1.051,1.668,(i-1.5)*.389,.044,.434,.312)
  k.box(steel,.147+.169*i,.871,.797,.048,.026,.251)
 }
 k.box(frame,1.828,.893,0,.777,.24,1.663)
 wheel(k,1.199,1.382,.006)
 for(let s of two){
  k.rod(rail,1.762,.938,.628*s,1.762,1.412,.628*s,.076)
  k.pole(copper,1.762,1.207,.628*s,.262,.113,.262,0,0,half)
  k.pole(white,1.829,1.207,.628*s,.226,.024,.226,0,0,half)
  k.box(char,1.844,1.226,.628*s,.012,.126,.019,.471*s)
  k.line(rail,.934,.811,s*.798,.934,1.726,s*.798,.064)
  k.piece(shapes.taper,rail,.853,1.726,s*.798,.217,.196,.217,0,0,-half)
 }
 k.box(oak,-.119,.961,.338,1.282,.113,.761)
 k.box(w?arctic:cream,-.097,1.036,.368,.417,.051,.299,0,-.286)
 for(let i=0;i<3;i++)k.box(i===2?ink:oldWood,.371,1.058+i*.063,.522,.199,.049,.31,0,.086*i)
 k.line(frame,0,1.637,-.034,0,2.287,-.034,.017)
 k.pole(w?scarlet:honey,0,1.62,-.034,.281,.235,.281)
 k.piece(shapes.taper,rail,0,1.771,-.034,.548,.168,.548)
 k.glow(.147,1.566,-.036,w?error:warm,1.491,.847)
 k.lamp(.736,1.582,.011,w?error:warm,6.571,4.416,.047)
 for(let i of two)k.round(w?graphite:paint,0,2.429,i*.61,5.091,.136,1.296,-i*.106)
 if(!w){
  f.wreath(.0,2.362,1.219,.844)
  for(let i of two){
   k.round(frost,0,2.517,i*.61,5.131,.108,1.274,-i*.106)
   strand(k,-2.444,2.466,i*1.259,2.407,2.466,i*1.259,.513,.23)
  }
 }else{
  for(let s of two){
   k.box(ink,0,2.581,s*.981,5.121,.112,.281)
   for(let j=0;j<19;j++)k.box(steel,(j-9)*.276,2.641,s*.981,.084,.111,.249)
   k.box(signal,0,2.47,1.267*s,5.083,.052,.047)
  }
 }
}
const honey=light(0xffce69,1.763)
function boiler(k,w){
 const colour=w?rust:signalRed
 k.pole(char,0,.899,0,1.228,1.771,1.228)
 for(let h of [.177,.697,1.474,1.697])k.pole(w?steel:bronze,0,h,0,1.274,.086,1.274)
 k.pole(colour,0,2.886,0,.817,2.548,.817)
 k.pole(w?graphite:cream,0,3.534,0,.827,.391,.827)
 k.pole(char,0,4.287,0,.877,1.182,.877)
 for(let h of [2.04,3.234,3.746,4.66,4.849])k.pole(h>4?w?rust:steel:char,0,h,0,.917,.073,.917)
 k.pole(tar,0,4.911,0,.75,.034,.75)
 for(let s of two){
  k.rod(char,0,1.661,s*.839,0,.226,s*.839,.321)
  k.line(steel,0,1.661,s*.839,0,3.31,s*.591,.106)
  k.line(w?signal:copper,0,3.31,s*.591,0,3.438,s*.449,.102)
  k.line(iron,0,3.981,s*.398,2.324,2.416,s*1.123,.042)
 }
 k.vent(0,4.946,0,5.899,.256,w?.717:.521,w?0x546878:0x8294a4,44,1.371,.147)
 k.vent(.21,1.779,-.925,1.961,.074,.331,w?0x864737:0x8daabd,21,1.761,.149)
}

function forecastle(k,f,w){
 const metal=w?steel:bronze,paintwork=w?graphite:paint
 // Taper the mast in three sections. The bell below is free to swing.
 k.pole(paintwork,bellX,.147,bellZ,.369,.268,.369)
 k.piece(shapes.taper,metal,bellX,1.424,bellZ,.164,2.623,.164)
 k.piece(shapes.taper,paintwork,bellX,3.862,bellZ,.126,2.437,.126)
 k.piece(shapes.taper,metal,bellX,5.61,bellZ,.087,1.179,.087)
 k.piece(finial,metal,bellX,6.216,bellZ,.189,.414,.189)
 for(const h of [.322,1.139,1.841,2.079,4.513,5.077])k.pole(paintwork,bellX,h,bellZ,h<2.5?.21:.148,.081,h<2.5?.21:.148)
 k.rod(metal,bellX,1.967,bellZ+.109,bellX,1.967,bellZ-.537,.109,.089)
 k.rod(metal,bellX,1.968,bellZ-.503,bellX,2.271,bellZ,.048,.054)
 k.rod(metal,bellX-.671,4.861,bellZ,bellX+.671,4.861,bellZ,.099)
 k.ball(w?redLight:sodium,bellX,6.463,bellZ,.216,.201,.216)
 k.glow(bellX,6.463,bellZ,w?error:0xffc568,1.817,.886)
 for(const s of two){
  k.line(line,bellX,5.221,bellZ,bellX+s*1.973,1.114,beam,.022)
  k.line(line,bellX,5.076,bellZ,bellX+s*.664,4.866,bellZ,.026)
  k.line(iron,bellX+s*.574,4.891,bellZ,bellX+s*.574,4.398,bellZ,.029)
  k.pole(w?signal:filament,bellX+s*.574,4.286,bellZ,.151,.228,.151)
  k.pole(ink,bellX+s*.574,4.414,bellZ,.208,.056,.208)
  k.glow(bellX+s*.574,4.267,bellZ,w?error:warm,1.002,.736)
  strand(k,bellX-.511,4.894,bellZ,-1.66,2.498,s*1.137,.69,.28,true,w)
 }
 if(!w){
  f.bow(bellX,.924,bellZ-.131,.291)
  f.wreath(bellX,2.589,bellZ+.107,.743)
 }
 k.lamp(bellX-.369,2.319,bellZ-.774,w?blue:0xffc685,4.96,4.981,.033)
 // A spare length of coiled hawser and the glazed deck hatch.
 k.round(ebony,1.089,.072,-.011,1.702,.134,1.166)
 k.box(w?arctic:light(0xe78a34,.851),1.089,.143,-.011,1.497,.023,.946)
 for(let i=-4;i<=4;i++)k.rod(metal,1.089+i*.167,.168,-.556,1.089+i*.167,.168,.544,.043,.051)
 k.glow(1.136,.193,0,w?blue:warm,1.049,.712)
 k.lamp(1.061,.363,-.031,w?blue:warm,2.61,3.17)
}
export function ferry(city){
 const w=city.w
 city.cell(ax,z0,7.86,2.81,(k,f,r)=>{
  k.local(ax,q.deck,z0)
  buildHull(k,w,r)
  k.within(-6.66-ax,0,0,0,()=>deckhouse(k,f,r,w))
  k.within(-5.329,0,0,0,()=>boiler(k,w))
  forecastle(k,f,w)
 },{range:46})
 const group=city.cell(q.bellX,q.bellZ,1,1,k=>{
  k.piece(bell,w?steel:bronze,0,-.529,0,.559,.536,.559)
  k.ring(w?steel:copper,0,-.491,0,.492,half)
  k.pole(ink,0,-.331,0,.034,.638,.034)
  k.ball(iron,0,-.539,0,.121,.144,.121)
  k.line(line,0,-.567,0,.024,-.939,-.114,.026)
  k.ring(line,.027,-.99,-.122,.122,0,-.114)
 },{shadow:true,range:32,tick:(g,root)=>{
  const elapsed=g.age-(g.lastToll??-114)
  const strike=delay=>delay<0?0:Math.sin(delay*10.796)*Math.exp(-2.718*delay)
  const impulse=g.signalUntil>g.age?strike(elapsed)-strike(elapsed-.363)+strike(elapsed-.719)
   :Math.sin(elapsed*7.931)*Math.exp(-1.81*Math.max(0,elapsed))*1.317
  root.rotation.x=-.049+Math.sin(g.age*1.384)*.041+impulse
 }})
 group.position.set(q.bellX,q.deck+1.947,q.bellZ-.389)
}
