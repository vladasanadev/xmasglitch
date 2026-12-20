import * as T from 'three'
import {two,half,tau,light,material,white,tar,glass,iron,ebony,gold,steel,grille,arctic,frost} from './finishes.js'
import {axle} from '../adventure/traffic.js'
import {prop} from '../world/forms.js'
import {lacquer,chrome,brushed,tyre,roadWheel,lantern,valances,signalLights,cabDetails,wiper} from './motors.js'
import {interceptor} from './relay.js'
import {power,coachwork} from './coachwork.js'
export {coachwork}
function arch(radius,width,thick){
 const pos=[],uv=[],idx=[],steps=48,m=16
 for(let j=0;j<=steps;j++){
  const a=-.412+(Math.PI+.824)*j/steps
  const w=Math.max(0,Math.cos(a)*Math.cos(a)-.144)
  const hood=Math.max(0,Math.sin(a))
  const flare=Math.pow(w,1.33)*.092
  for(let i=0;i<m;i++){
   const b=tau*i/m,t=radius+thick*power(Math.cos(b),.571)
   const across=power(Math.sin(b),.726)
   const u=t+flare+.016*hood*(1.-across*across)
   pos.push(width*across*(1.-.083*w),u*Math.sin(a),u*Math.cos(a))
   uv.push(i/m,j/steps)
   if(j){
    const p=(j-1)*m+i,q=(j-1)*m+(i+1)%m
    idx.push(p,q,p+m,q,q+m,p+m)
   }
  }
 }
 const g=new T.BufferGeometry()
 g.setIndex(idx);g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.computeVertexNormals();return g
}
const motor=coachwork([
 [.561,.704,.344,1.16],[.704,.701,.341,1.168],[.844,.659,.374,1.191],[1.014,.618,.368,1.201],[1.171,.561,.41,1.192],[1.982,.392,.419,1.137],[2.121,.373,.439,1.109],[2.146,.344,.453,1.086]
],40,.377)
const sides=coachwork([
 [-2.194,.567,.294,.942],[-2.156,.682,.268,.994],[-2.04,.759,.261,1.036],[-1.812,.796,.27,1.066],[-1.491,.798,.282,1.074],
 [-.951,.777,.256,1.08],[.529,.777,.263,1.147],[.705,.734,.292,1.157],[.854,.668,.329,1.169],[1.005,.453,.357,1.157]
],48,.298)
const trunk=coachwork([[-2.284,.521,.47,.688],[-2.239,.608,.414,.968],[-2.078,.66,.424,1.045],[-1.726,.701,.429,1.103],[-1.346,.734,.489,1.135]],40,.451)
const cab=coachwork([[-1.561,.394,1.68,1.751],[-1.472,.601,1.716,1.813],[-1.352,.684,1.739,1.886],[-1.016,.726,1.741,1.908],[-.227,.731,1.762,1.911],[.414,.721,1.763,1.892],[.623,.683,1.742,1.843],[.706,.619,1.755,1.819]],40,.521)
const van=coachwork([[-2.288,.691,.588,1.971],[-2.231,.82,.547,2.051],[-2.168,.851,.537,2.088],[-.144,.851,.547,2.097],[-.071,.792,.619,2.026]],44,.223)
const sheet=coachwork([[-2.332,.721,1.924,2.03],[-2.296,.843,1.932,2.098],[-2.113,.886,1.948,2.162],[-.283,.886,1.943,2.164],[-.051,.842,1.949,2.121],[.008,.671,1.959,2.041]],32,.489)
const mud=arch(.471,.197,.044),edge=arch(.459,.022,.011)
const wheel=new T.CylinderGeometry(.5,.5,1,36)
const oval=new T.SphereGeometry(.5,24,17)
const belting=material(11,0x623a1d,.734,.212)
const bottle=lacquer(0x153d32)
const red=lacquer(0x6d201c),black=lacquer(0x0c1318)
const yellow=light(0xffa336,1.639),reflector=light(0xd9270f,.617),brake=light(0xff2807,3.948)
const mat=(k,g,t)=>k.piece(g,t,0,0,0,1,1,1)
function lights(k,x,y,z,w,on){
 const tint=w?0xb9e3ff:0xffe3bb
 lantern(k,x,y,z+.09,1,on)
 if(on){
  k.glow(x,y,z+.143,tint,2.996,2.141)
  const light=k.lamp(x,y,z+.401,tint,7.64,9.461,.031)
  light.beam={dir:k.toWorld(x,y-.51,z+7.71).clone().sub(k.toWorld(x,y,z)).normalize(),span:8.61,width:.161,gain:.198}
 }
}
function numberplate(k,x,y,z,dir,n){
 k.within(x,y,z,dir,()=>{
  k.round(chrome,0,0,0,.508,.139,.029)
  k.box(tar,0,0,.019,.491,.117,.018)
  k.label(white,n,0,0,.031,.403,.077,0,.003)
  for(let sign of two)k.pole(brushed,sign*.233,0,.031,.014,.009,.013,half)
 })
}

function grillework(k,body,w,mail,on){
 // Riveted split grille, running boards, amber markers and wraparound fenders.
 mat(k,motor,body)
 k.round(black,0,.748,2.153,.657,.721,.048)
 k.round(chrome,0,.748,2.185,.645,.713,.037)
 k.round(black,0,.748,2.205,.607,.673,.023)
 for(let i=-15;i<=15;i++){
  const t=i/15,h=.644-t*t*t*t*.043
  k.box(i===0?chrome:brushed,t*.281,.746,2.249-.031*t*t,i===0?.023:.009,h,.037)
 }
 k.piece(oval,chrome,0,1.142,2.011,.047,.058,.197)
 k.pole(chrome,0,1.196,2.033,.022,.097,.022)
 k.ring(chrome,0,1.24,2.039,.074)
 k.line(chrome,0,1.193,1.072,0,1.139,1.999,.021)
 for(let i of two){
  for(let j=0;j<9;j++){
   const z=1.204+j*.066,x=(.565-.211*(z-1.171))*i
   k.box(black,x,.886,z,.029,.248,.041,.244,-.213*i)
   k.box(brushed,x+.011*i,.887,z+.022,.028,.24,.007,.244,-.213*i)
  }
  k.line(chrome,.638*i,1.071,.957,.354*i,1.019,2.115,.018)
  for(let d of two){
   const z=d>0?axle.front:axle.rear
   k.piece(mud,body,i*.773,.429,z,1,1,1)
   k.piece(edge,brushed,i*.961,.429,z,1,1,1)
   for(const end of two){
    k.round(body,i*.769,.249,z+end*.473,.342,.052,.111,-end*.317)
    k.line(brushed,i*.617,.234,z+end*.468,i*.938,.234,z+end*.468,.017)
   }
   roadWheel(k,i,z,body,!mail)
  }
  k.round(black,i*.825,.294,.011,.311,.092,2.106)
  for(let n=-1;n<=1;n++)k.line(gold,(.879+n*.036)*i,.34,-.922,(.879+n*.036)*i,.34,.941,.008)
  k.line(chrome,i*.972,.313,-1.101,i*.972,.313,1.098,.036)
  k.line(chrome,i*.572,.774,1.838,i*.543,.955,1.977,.039)
  lights(k,i*.523,.944,2.046,w,on)
  signalLights(k,i,on)
 }
 valances(k,mail)
}

function windscreen(k,body,mail){
 // The glass is transparent and has two windscreen wipers, a visible
 // steering column, a rear-view mirror, seats and a dashboard behind it.
 const y=1.455
 for(let i of two){
  k.rod(body,i*.719,1.092,.861,i*.679,1.806,.539,.086,.106)
  k.rod(chrome,i*.704,1.137,.907,i*.657,1.806,.584,.021,.027)
  k.pane(i*.336,y,.739,.661,.708,0,-.423,i)
  wiper(k,i,body)
  k.line(brushed,i*.683,1.295,.713,i*.947,1.391,.704,.021)
  k.piece(oval,chrome,i*.944,1.411,.698,.162,.149,.053)
  k.piece(oval,black,i*.945,1.413,.671,.136,.131,.009)
  k.round(black,.35*i,.981,0,.68,.21,.666)
  k.round(belting,.35*i,1.164,mail?-.059:-.247,.657,.631,.146,-.133)
  k.round(belting,.35*i,1.423,mail?-.089:-.296,.427,.194,.149,-.131)
  k.box(body,.733*i,.728,.224,.087,.856,1.09)
  k.box(black,.781*i,.731,-.33,.024,.807,.019)
  k.box(body,.704*i,1.453,mail?-.083:-.327,.082,.746,.123)
  k.line(chrome,.716*i,1.134,.833,.779*i,1.134,mail?-.143:-.347,.023)
  k.pane(.704*i,1.453,.25,1.116,.639,i*half,0,2*i)
  k.pole(brushed,i*.79,1.003,-.183,.063,.048,.063,0,0,half)
  k.line(chrome,i*.813,1.009,-.201,i*.817,1.009,-.064,.028)
  if(mail)continue
  k.pane(.699*i,1.419,-.874,1.104,.653,i*half,0,2*i)
  k.rod(body,i*.695,1.04,-1.774,i*.662,1.814,-1.296,.101,.111)
  k.line(chrome,i*.736,1.084,-1.745,i*.707,1.768,-1.277,.021)
  k.line(chrome,i*.785,1.044,-1.679,i*.767,1.114,-.309,.032)
  k.box(body,i*.709,1.114,-.881,.091,.087,1.119)
  k.pane(i*.326,1.432,-1.537,.658,.789,Math.PI,-.531,2*i)
  k.round(belting,i*.332,1.183,-1.214,.661,.502,.191,.221)
  k.round(body,i*.718,1.396,-1.419,.093,.671,.237,-.31)
 }
 k.box(body,0,1.456,.726,.031,.749,.05,-.431)
 k.box(chrome,0,1.457,.756,.013,.746,.017,-.431)
 k.round(black,0,1.148,.674,1.394,.166,.333)
 k.round(ebony,0,1.662,.479,.219,.081,.043)
 k.line(brushed,0,1.66,.493,0,1.717,.534,.02)
 k.line(black,.357,1.003,.584,.356,1.314,.326,.051)
 k.ring(black,.357,1.304,.337,.392,-.611)
 k.line(chrome,.19,1.288,.342,.522,1.288,.342,.014)
 k.ball(chrome,.359,1.289,.347,.066,.067,.067)
 if(mail){
  k.piece(cab,black,0,0,.356,1,1,.472)
  k.piece(cab,frost,0,.05,.352,.971,.989,.461)
 }else{
  mat(k,cab,black)
  k.piece(cab,frost,0,.096,-.153,.936,.967,.813)
 }
}
function rear(k,body,mail,on){
 if(!mail)mat(k,trunk,body)
 else{
  mat(k,van,body);mat(k,sheet,black)
  k.piece(sheet,frost,0,.134,-.047,.973,.964,.968)
 }
 for(let i of two){
  if(mail){
   k.within(i*.853,0,-1.183,i*half,()=>{
    k.box(black,0,1.343,0,1.821,1.066,.032)
    k.box(gold,0,1.343,.021,1.786,1.041,.021)
    k.box(body,0,1.343,.038,1.753,1.016,.016)
    k.label(white,'~SHENZHEN',0,1.491,.049,1.452,.242,0,.011)
    k.label(gold,'~POST',0,1.189,.051,.614,.16,0,.011)
    for(let n of two)for(let j=0;j<3;j++){
     k.box(gold,n*(.534-j*.018),1.136+j*.043,.054,.298+j*.057,.014,.022)
    }
    for(let n of two)k.box(brushed,0,1.364+n*.581,0,2.047,.023,.017)
   })
   k.round(body,i*.391,1.302,-2.309,.737,1.396,.074)
   k.round(ebony,i*.397,1.37,-2.352,.633,1.143,.051)
   k.box(body,i*.394,1.369,-2.384,.578,1.089,.032)
   for(let j of [.978,1.758])k.round(brushed,i*.692,j,-2.41,.224,.056,.031)
   k.box(gold,i*.413,1.376,-2.411,.483,.016,.034,0,0,-i*.317)
   k.round(brushed,i*.097,1.338,-2.416,.031,.159,.027)
  }
  const z=mail?-2.369:-2.238
  k.round(black,.666*i,.628,z,.177,.261,.136)
  k.piece(oval,on?brake:reflector,i*.664,.651,z-.071,.114,.147,.068)
  k.piece(oval,yellow,.665*i,.553,z-.069,.091,.036,.036)
  if(on){
   k.glow(i*.657,.672,z-.11,0xff1809,2.039,1.494)
   k.lamp(i*.658,.547,z-.321,0xff2806,1.861,3.448,.02)
  }
  k.line(iron,i*.51,.241,-1.96,i*.514,.213,-2.436,.075)
  k.pole(tyre,i*.514,.212,-2.438,.058,.023,.058,half)
 }
 if(!mail){
  k.line(chrome,-.543,.867,-2.259,.54,.867,-2.259,.024)
  k.piece(oval,brushed,0,.89,-2.263,.101,.112,.041)
 }
}

function taxi(k,r,w){
 k.round(black,0,1.943,-.283,.654,.091,.354)
 k.round(w?arctic:yellow,0,2.065,-.271,.561,.192,.251)
 for(const i of two)k.label(tar,'TAXI',0,2.051,-.272+i*.129,.413,.109,i<0?Math.PI:0,.009)
 for(let i of two){
  k.round(iron,i*.615,1.912,-.974,.058,.057,1.016)
  for(const j of two)k.pole(chrome,i*.616,1.853,-.979+j*.387,.036,.161,.036)
 }
 for(let n=0;n<4;n++)k.box(steel,0,1.959,-1.374+n*.247,1.344,.046,.08)
 prop(k,'case',-.117,2.006,-.949,.579,.139,{gain:1.41})
 prop(k,'case',.238,2.01,-1.238,.425,-.07,{tint:0x96babe,gain:1.612})
}
function post(k,f,r){
 k.within(0,1.013,2.268,0,()=>{
  f.wreath(0,0,0,.481)
  for(let n=0;n<3;n++)k.line(tyre,n*.093-.106,.214,-.061,n*.093-.106,.104,-.003,.011)
 })
}
export function coach(k,f,r,o,w){
 const {mail,on,dark}=o
 const body=mail?red:dark?black:bottle
 if(w)return interceptor(k,r,o)
 mat(k,sides,body)
 k.round(tyre,0,.274,0,1.461,.164,4.167)
 k.contact(0,0,0,3.067,7.11,1.263)
 k.contact(0,.004,0,2.365,5.335,1.293)
 grillework(k,body,0,mail,on)
 windscreen(k,body,mail)
 cabDetails(k,mail,body,!dark)
 rear(k,body,mail,!mail&&!dark)
 if(o.on||!dark)k.vent(.514,.172,-2.54,1.032,.122,.537,mail?0xedab75:0xfd7d42,18,2.627,.316)
 if(mail)post(k,f,r)
 else if(!dark)taxi(k,r,0)
 const digits=mail?'P 024':dark?'V 192':'S 404'
 numberplate(k,0,.351,2.404,0,digits)
 numberplate(k,0,.351,mail?-2.465:-2.359,Math.PI,digits)
}
