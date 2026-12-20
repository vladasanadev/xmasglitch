import * as T from 'three'
import {paint,light,material,shapes} from '../world/kit.js'
import {bowRibbon} from '../world/wrap.js'
import {TAU,HALF,random,smooth} from '../adventure/math.js'
import {GLASS,trainAngle} from '../adventure/globe.js'
import {casting,miniature} from '../render/miniature.js'

const brass=material(-4,0xe4ac56,.134,.897),edge=material(-4,0xffdf96,.18,.923)
const iron=material(-4,0x463b33,.216,.551),copper=material(-4,0xb35529,.087,.746)
const oxide=material(-4,0x986736,.097,.863),tin=material(-4,0x8fb5bd,.158,.817)
const ebony=material(3,0x382525,.076,.746),teak=material(3,0x965440,.096,.73)
const coat=material(-2,0x892123,.122,.268),silk=material(-3,0x104632,.08,.759)
const ink=paint(0x201312,.674),wire=paint(0x312722,.413)
const red=material(-5,0x9e1512,.028,.529),green=material(-5,0x134943,.027,.572)
const ice=paint(0xdfe8ee,.644),snow=paint(0xfff4db,.529),umber=paint(0x77412a,.371)
const windowLight=light(0xffab41,3.176),blue=light(0x5af3ff,3.583)
const lathe=new T.CylinderGeometry(.5,.5,1,78),rim=new T.TorusGeometry(.5,.011,10,84)
const knurl=new T.CylinderGeometry(.491,.5,1,37)
function counter(k){
 k.round(coat,0,-.552,0,.786,.391,.584)
 k.round(coat,0,-.371,0,.807,.077,.597)
 for(const sign of [-1,1]){
  const x=.253*sign
  k.box(silk,x,-.532,0,.054,.418,.589)
  k.box(silk,x,-.369,0,.057,.081,.601)
  k.round(silk,0,-.328,.017,.803,.007,.061)
  for(const j of [-1,1]){
   k.box(brass,x+.023*j,-.532,.295,.0018,.421,.0011)
   k.box(brass,x+.023*j,-.372,.301,.0018,.08,.0011)
  }
  for(let i=0;i<4;i++)k.piece(bowRibbon,silk,x,-.318,.066,.391,.417,.417,-.111,HALF*i-.496,.033)
  k.ball(silk,x,-.303,.064,.041,.041,.052)
 }
 k.box(oxide,0,-.403,.299,.783,.004,.002)
 k.box(iron,0,-.415,.293,.777,.007,.001)
}
function drum(k,w){
 const trim=w?tin:brass
 for(const [y,width,height,skin]of [
  [-.311,.399,.026,ebony],[-.299,.402,.006,trim],[-.29,.398,.016,teak],
  [-.28,.383,.014,trim],[-.234,.366,.083,teak],[-.192,.371,.01,ebony],
  [-.183,.377,.009,trim],[-.164,.357,.032,ebony],[-.144,.385,.012,trim],
  [-.134,.371,.009,iron],[-.126,.378,.011,trim],[-.118,.371,.006,copper]
 ])k.piece(lathe,skin,0,y,0,width,height,width)
 for(const [height,size] of [[-.298,.201],[-.28,.193],[-.188,.186],[-.14,.192],[-.12,.188]]){
  k.piece(rim,edge,0,height,0,size*2,size*2,.272,HALF)
 }
 for(let i=0;i<74;i++){
  const a=TAU*i/74
  k.within(0,-.164,0,a,()=>{
   k.box(i%2?trim:oxide,0,0,.179,.007,.027,.003,0,0,-.38)
   k.ball(trim,0,-.122,.197,.011,.011,.009)
  })
 }
 // This curved brass plate follows the actual radius of the wooden foot.
 const plate=new T.CylinderGeometry(.185,.185,.077,54,1,true,-.956,1.912)
 k.piece(plate,trim,0,-.232,0,1,1,1)
 for(const sign of [-1,1])for(let i=0;i<45;i++){
  const t=i*.0413-.932,q=t+.0413
  const y=-.232+.033*sign
  k.line(iron,.186*Math.sin(t),y,.186*Math.cos(t),.186*Math.sin(q),y,.186*Math.cos(q),.00122)
 }
 for(const side of [-1,1])for(const y of [-.252,-.212]){
  const a=side*.881
  k.within(0,y,0,a,()=>{
   k.piece(knurl,edge,0,0,.187,.009,.003,.009,HALF)
   k.box(iron,0,0,.1886,.0061,.0011,.00043,0,0,.511)
  })
 }
 let x=-.141
 const r=random(91273)
 for(const [i,c]of [...'VESPER & NELL'].entries()){
  const span=c===' '?.0132:c==='L'?.0188:.02285
  if(c!==' '){
   const duress=i>=9
   k.within(0,-.238,0,(x+span/2)/.186,()=>{
    k.label(ink,'~'+c,0,duress?(r()-.5)*.002:0,.1861,span*.859,.023,0,.00181)
    if(duress)for(let j=0;j<7;j++){
     const a=r()*.019-.009
     const l=.0034+r()*.01321,y=r()*.026-.013
     k.rod(j%3?edge:iron,a,y,.18722,a+l*.441,y+l*.518,.18726,.000224)
    }
   })
  }
  x+=span
 }
 k.label(iron,'~FOR',0,-.212,.186,.041,.0074,0,.0014)
 // A bevelled socket, empty in Christmas.
 k.within(0,-.231,0,1.174,()=>{
  k.piece(knurl,iron,0,0,.184,.058,.023,.058,HALF)
  k.piece(knurl,trim,0,0,.198,.047,.009,.047,HALF)
  k.ring(edge,0,0,.203,.04)
  k.piece(knurl,ink,0,0,.202,.032,.003,.032,HALF)
  k.box(oxide,0,0,.21,.013,.013,.017)
  if(w)k.ring(blue,0,0,.198,.052)
 })
}
function key(k){
 k.piece(knurl,brass,0,0,.036,.022,.083,.022,HALF)
 for(let i=0;i<4;i++)k.ring(i%2?edge:oxide,0,0,.026+i*.016,.026)
 for(const d of [-1,1]){
  k.ring(brass,.036*d,0,.077,.065)
  k.ring(edge,.036*d,0,.079,.057)
  k.ring(copper,.036*d,0,.075,.054)
  k.rod(brass,.035*d,.027,.076,0,.017,.059,.008)
  k.rod(brass,.035*d,-.027,.076,0,-.017,.059,.008)
 }
 k.ball(brass,0,0,.073,.028,.039,.017)
 k.ball(red,0,0,.083,.016,.016,.007)
 k.ball(blue,0,0,.0864,.009,.009,.004)
}
function chalet(k,x,z,w,h,yaw,col,spire){
 k.within(x,-.092,z,yaw,()=>{
  k.box(col,0,h/2,0,w,h,w*.743)
  k.roof(umber,0,h,0,w*1.11,w*.518,w*.817)
  for(const d of [-1,1]){
   k.box(snow,w*.291*d,h+w*.235,0,w*.86,.005,w*.894,0,0,-d*.746)
   k.box(umber,w*.437*d,h*.471,w*.377,.002,h,.004)
  }
  for(let j=0;j<3;j++)for(let i=0;i<2;i++){
   k.box(windowLight,(j-1)*w*.247,h*(.327+.372*i),w*.374,.005,.008,.001)
  }
  k.box(iron,0,.0085,w*.381,.007,.017,.002)
  if(spire){
   k.pole(oxide,0,h+.029,0,.016,.036,.016)
   k.piece(shapes.cone,green,0,h+.075,0,.03,.074,.03)
   k.ball(edge,0,h+.113,0,.009,.009,.009)
   k.piece(knurl,windowLight,0,h-.013,w*.397,.017,.005,.017,HALF)
   k.box(ink,0,h-.009,w*.421,.00086,.008,.001)
   k.box(ink,.002,h-.013,w*.421,.005,.00086,.001)
  }else k.box(umber,w*.26,h+.016,-.0085,.008,.03,.008)
 })
}
const tracks=[.128,.155]
const trainLevel=-.095903,bandDepth=.173,wheelRadius=.0071
export function bearing(n,rail=1){
 const r=tracks[rail]
 const x=n*.016,z=Math.sqrt(r*r-x*x)
 return {x,y:trainLevel+bandDepth*.011+wheelRadius,z,yaw:Math.atan2(x,z)}
}
function village(k){
 const rng=random(77)
 k.piece(lathe,ice,0,-.113,0,.346,.014,.346)
 k.piece(lathe,ice,0,-.103,0,.307,.013,.307)
 k.ball(snow,-.021,-.101,-.016,.251,.063,.253)
 for(const r of tracks){
  k.piece(rim,iron,0,-.097,0,r*2,r*2,.211,HALF)
  k.piece(rim,brass,0,trainLevel,0,r*2,r*2,bandDepth,HALF)
 }
 for(let j=0;j<53;j++){
  const a=j*TAU/53
  k.box(umber,Math.sin(a)*.141,-.0966,Math.cos(a)*.141,.005,.0024,.036,0,a)
 }
 for(let j=0;j<7;j++){
  const a=j*TAU/7+.251
  for(const d of [-1,1]){
   const h=.011+.006*rng()
   k.ball(ice,Math.sin(a+.092*d)*.166,-.106,Math.cos(a+.092*d)*.166,h,.009+rng()*.011,h*.765)
  }
 }
 chalet(k,.013,-.046,.054,.124,-.1,red,true)
 chalet(k,-.06,-.023,.046,.067,.387,green,false)
 chalet(k,.072,-.003,.042,.06,-.541,umber,false)
 chalet(k,-.027,.039,.046,.051,.137,umber,false)
 for(let j=0;j<19;j++){
  const a=TAU*(j+.73)/19
  const rad=.084+rng()*.025
  const x=Math.sin(a)*rad,z=Math.cos(a)*rad
  const h=.083+.083*rng()-.067*(z>.028)
  k.pole(umber,x,-.076,z,.004,.052,.004)
  for(let i=0;i<4;i++){
   const y=-.068+h*(i+.719)*.204
   const width=(1.-.148*i)*.042
   k.piece(shapes.cone,green,x,y,z,width,h*.474,width)
   k.piece(shapes.cone,snow,x,y+h*.039,z,width*.85,h*.428,width*.85)
   if(i<3){
    const u=a+j*2.736+i*3.47
    k.ball(windowLight,x+.384*width*Math.cos(u),y-.127*h,z+.384*width*Math.sin(u),.003,.003,.003)
   }
  }
 }
}

// The engine and the passengers ride the same fixed-radius loop. The
// little figures are separate turned pieces, including Yun's waving arm.
const sphere=new T.SphereGeometry(.5,18,12)
const ivory=material(-5,0xffcb93,.019,.448),rose=paint(0xc2503c,.391)
const auburn=material(-5,0x9b3c1d,.018,.556),umberHair=material(-5,0x512815,.018,.487)
const cabin=light(0xc66822,1.364)
const sleeve=material(-5,0x073638,.026,.717)
function passenger(k,x,redhead){
 const fabric=redhead?red:sleeve,hair=redhead?auburn:umberHair
 const side=redhead?1:-1
 k.within(x,.029,.0152,-side*.134,()=>{
  const bead=(m,x,y,z,w,h=w,d=w)=>k.piece(sphere,m,x,y,z,w,h,d)
  k.piece(shapes.taper,fabric,0,-.008,0,.0121,.0094,.0091)
  bead(fabric,0,-.005,0,.0091,.0042,.009)
  for(let i=0;i<3;i++)bead(edge,0,-.0068-.0019*i,.00469,.001)
  k.ring(edge,0,-.0116,0,.0113,HALF)
  k.ring(snow,0,-.0038,0,.0089,HALF)
  for(const j of [-1,1])bead(snow,j*.0016,-.0047,.0031,.0036,.0023,.0026)
  bead(hair,0,.0004,-.00133,.0104,.0101,.0079)
  bead(ivory,0,0,0,.0088,.0087,.0084)
  for(const j of [-1,1]){
   bead(hair,.00389*j,.00071,.0003,.0025,.006,.0053)
   bead(ink,.00169*j,.00036,.00392,.00083,.0011,.00048)
   bead(snow,.00169*j-.000122,.00049,.00415,.000262)
   bead(rose,.00243*j,-.00097,.00343,.00124,.00092,.00026)
   bead(edge,j*.004,-.00173,.002,.00081)
   k.line(rose,0,-.00186,.00388,.00092*j,-.00148,.00392,.00031)
   k.line(hair,j*.0006,.00293,.00311,j*.00363,.00176,.00278,.00163)
  }
  bead(hair,0,.00347,-.00076,.0093,.00372,.00856)
  if(redhead){
   bead(hair,0,.0054,-.00051,.0053,.00386,.0051)
   k.ring(edge,0,.00472,0,.00543,HALF)
   k.line(fabric,.0035,-.005,.0003,.008,-.007,.003,.00357)
   bead(ivory,.0084,-.0071,.003,.00279)
  }else{
   bead(red,0,.0046,-.00048,.0099,.0042,.009)
   k.ring(snow,0,.00357,0,.00999,HALF)
   bead(snow,-.0014,.0065,0,.00274)
  }
  k.line(fabric,-side*.0035,-.00499,.0003,-side*.0071,-.0071,.0031,.00369)
  bead(ivory,-side*.00732,-.00719,.00317,.00244)
 })
}
function wheel(k){
 k.piece(knurl,iron,0,0,0,.0142,.0021,.0142,HALF)
 k.piece(knurl,red,0,0,.00146,.0111,.00166,.0111,HALF)
 k.ring(brass,0,0,.00222,.0131)
 for(let j=0;j<9;j++){
  const a=j*TAU/9
  k.line(oxide,0,0,.00234,.0052*Math.sin(a),.0052*Math.cos(a),.00234,.000723)
 }
 k.piece(knurl,edge,0,0,.00293,.00441,.00241,.00441,HALF)
 k.piece(knurl,iron,0,0,.00433,.00241,.00123,.00241,HALF)
 k.ball(edge,.0042,0,.0033,.00144,.00144,.00144)
}
function train(k){
 for(const i of [-2,-1,0,1]){
  const a=i*.413,x=.141*Math.sin(a),z=.141*Math.cos(a)
  k.within(x,-.094,z,a,()=>{
   k.box(iron,0,.01,0,.057,.008,.024)
   k.box(oxide,0,.012,0,.049,.004,.03)
   for(let n=-1;n<=1;n++){
    const at=bearing(n,0)
    k.piece(knurl,iron,at.x,at.y+.094,at.z-.141,.0142,.004,.0142,HALF)
    k.piece(knurl,oxide,at.x,.0071,0,.0032,.033,.0032,HALF)
   }
   if(i===1){
    k.box(red,-.017,.028,0,.017,.032,.028)
    k.box(windowLight,-.017,.033,.014,.011,.011,.0012)
    k.round(green,-.016,.045,0,.023,.004,.031)
    k.box(oxide,-.017,.042,.014,.017,.0013,.0016)
    k.box(oxide,-.017,.025,.014,.017,.00083,.0016)
    k.box(brass,-.017,.032,.0146,.00077,.012,.00077)
    k.pole(green,.008,.024,0,.021,.033,.021,0,0,HALF)
    k.pole(oxide,.023,.024,0,.023,.003,.023,0,0,HALF)
    k.ball(windowLight,.026,.024,0,.008,.008,.008)
    k.pole(iron,.018,.039,0,.007,.022,.007)
    k.pole(brass,.018,.05,0,.009,.004,.009)
    k.pole(oxide,.001,.036,0,.011,.007,.011)
    k.ball(brass,.001,.039,0,.01,.006,.01)
    k.pole(oxide,.018,.044,0,.0076,.002,.0076)
    k.pole(iron,.018,.052,0,.007,.0003,.007)
    k.line(copper,-.009,.018,.011,.022,.019,.011,.00131)
    k.piece(knurl,brass,.017,.014,.014,.0043,.016,.0043,0,0,HALF)
    k.box(brass,-.017,.02,.014,.012,.006,.001)
    k.label(iron,'404',-.017,.02,.0147,.009,.00331,0,.00026)
    for(let j=0;j<3;j++)k.ring(brass,.017-.009*j,.024,0,.022,0,HALF)
   }else{
    k.box(red,0,.017,0,.051,.009,.026)
    for(const d of [-1,1])k.box(red,d*.023,.027,0,.004,.024,.026)
    k.box(i===0?umber:windowLight,0,.028,0,.044,.016,.021)
    k.box(i===0?cabin:red,0,.031,.01039,.041,.009,.001)
    for(let n=0;n<5;n++)k.box(brass,(n-2)*.0105,.029,.011,.0014,.017,.001)
    k.round(green,0,.039,0,.051,.006,.031)
    k.box(edge,0,.042,0,.047,.001,.024)
    k.box(oxide,0,.0367,.0158,.051,.00167,.00121)
    k.box(edge,0,.0208,.0141,.051,.00067,.00121)
    k.box(oxide,0,.0148,.0141,.051,.00086,.00121)
    k.box(iron,0,.0132,.0141,.049,.00072,.00121)
    for(const side of [-1,1]){
     const x=side*.0239
     k.box(oxide,x,.026,.0133,.0019,.022,.00118)
     for(let i=0;i<7;i++)k.ball(edge,x,.016+i*.0031,.01391,.00089,.00089,.00089)
     for(let i=0;i<4;i++){
      const j=side*i*.0054
      k.ball(edge,j,.018,.013,.00099,.00099,.00099)
     }
     for(const y of [.009,.0121])k.line(iron,x,y,.0136,x,y,.0156,.00299)
    }
    for(let j=-3;j<=3;j++)k.box(oxide,j*.006,.04219,0,.00055,.00067,.026)
    if(i!==0){
     for(let j=-1;j<=1;j++){
      k.box(oxide,j*.012,.029,.011,.00134,.017,.001)
      k.box(iron,j*.012,.031,.01083,.013,.00073,.001)
     }
     k.label(edge,'404',0,.0179,.01381,.009,.00356,0,.00027)
    }
    if(i===0){
     k.box(snow,0,.021,.013,.042,.002,.003)
     passenger(k,.0077,true)
     passenger(k,-.0088,false)
    }
   }
  })
 }
}
function gesture(k){
 k.line(sleeve,0,0,0,-.0013,.005,.002,.00349)
 k.line(snow,-.00129,.0046,.002,-.00167,.00577,.002,.00368)
 k.piece(sphere,ivory,-.00184,.0068,.002,.0028,.00356,.00292)
 k.ball(ivory,-.00054,.00641,.002,.00146,.00156,.00141)
}
function filings(){
 const a=[],b=[],faces=[]
 const rng=random(932)
 for(let j=0;j<257;j++){
  const f=.000389+.000966*rng()**2
  const dir=rng()*TAU,offset=rng(),rad=Math.sqrt(.23+.71*rng())*.189
  for(const v of [[0,f,0],[f,0,0],[0,0,f],[-f,0,0],[0,0,-f],[0,-f,0]]){
   a.push(...v)
   b.push(rad,dir,offset)
  }
  for(let q=0;q<4;q++){
   const head=j*6,left=head+1+q,right=head+1+(q+1)%4
   faces.push(head,right,left,head+5,left,right)
  }
 }
 const g=new T.BufferGeometry()
 g.setIndex(faces)
 g.setAttribute('position',new T.Float32BufferAttribute(a,3))
 g.setAttribute('normal',new T.Float32BufferAttribute(b,3))
 g.boundingSphere=new T.Sphere(new T.Vector3(),GLASS.r)
 return g
}
let shared
export function moulds(){
 if(!shared)shared={
  stand:[0,1].map(w=>casting(k=>{counter(k);drum(k,w)})),
  village:casting(village),key:casting(key),train:casting(train),hand:casting(gesture),wheel:casting(wheel),
  glass:new T.SphereGeometry(GLASS.r,78,54,0,TAU,0,Math.acos(-.117/GLASS.r)),snow:filings()
 }
 return shared
}
export function souvenir(city){
 const {w}=city,g=moulds()
 const m=miniature(city.field,w,city.slim)
 const pivot=new T.Group(),track=new T.Group(),wheels=[]
 let wave,rain,close=false
 const root=city.cell(GLASS.x,GLASS.z,.46,.42,(_k,_f,_r,root)=>{
  root.position.set(GLASS.x,GLASS.y,GLASS.z)
  root.name=w?'Winding side':'Two window seats'
  root.add(pivot,track)
  m.part(root,g.stand[w],'Embossed gift tag',m.outside)
  m.part(root,g.village,'Shenzhen in glass',m.inside)
  m.part(track,g.train,'Clockwork express',m.inside)
  wave=m.part(track,g.hand,'Yun waves',m.inside)
  wave.position.set(-.0127,-.069,.1565)
  for(let i=-2;i<=1;i++){
   const frame=new T.Group()
   frame.rotation.y=i*.413
   track.add(frame)
   for(let n=-1;n<=1;n++){
    const o=m.part(frame,g.wheel,'Driving wheel',m.inside)
    const at=bearing(n)
    o.position.set(at.x,at.y,at.z)
    o.rotation.order='YXZ';o.rotation.y=at.yaw
    wheels.push(o)
   }
  }
  rain=m.part(root,g.snow,'Gold filings',m.dust,false)
  rain.frustumCulled=false
  if(w){
   pivot.rotation.y=1.174
   const handle=m.part(pivot,g.key,'The key',m.outside)
   handle.position.set(0,-.231,.203)
  }
  const shell=m.part(root,g.glass,'Glass bowl',m.water,false)
  shell.renderOrder=14
 },{range:13,tick:(g,root,camera)=>{
  const t=g.globeAt==null?g.age:g.age-g.globeAt
  const wind=g.woundAt==null?10:g.age-g.woundAt
  const running=!w&&!!g.flags.globe
  if(w)pivot.children[0].rotation.z=.379+TAU*2*smooth(wind/1.126)
  track.rotation.y=running?trainAngle(t):-.814
  m.u.train.value=track.rotation.y
  for(const o of wheels)o.rotation.z=-track.rotation.y*tracks[1]/wheelRadius
  wave.rotation.z=.793+(running?.616*Math.sin(9.41*t):0)
  m.u.turning.value=running?smooth(t/.87):0
  m.u.elapsed.value=t
  close=camera.position.distanceToSquared(root.position)<29.1
  rain.visible=running&&close
 }})
 return {draw(r){
  if(!root.visible)return
  if(!close&&this.exposed)return
  m.illuminate(r)
  this.exposed=true
 }}
}
