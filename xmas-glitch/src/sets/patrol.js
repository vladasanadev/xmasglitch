import * as T from 'three'
import {coachwork} from './coach.js'
import {two,half,tau,light,material,paint,iron,copper,steel,graphite,grille,arctic,signal,scarlet,white,coal,tar} from './finishes.js'
import {smooth} from '../adventure/math.js'

// Municipal airborne tram inspectors. The glazing wraps around the nose,
// the four ducted rotors sit outside the cabin, two gimbals look downward.
const chassis=coachwork([
 [-1.611,.663,-.048,.12],[-1.519,.765,-.154,.228],[-1.266,.855,-.22,.276],
 [-.716,.811,-.247,.347],[.113,.787,-.296,.291],[.546,.856,-.269,.188],
 [1.126,.784,-.201,.157],[1.467,.671,-.14,.073],[1.562,.515,-.071,.047]
],40,.452)
const canopy=coachwork([[-1.134,.609,.153,.206],[-.691,.714,.154,.551],[-.22,.723,.147,.57],[.357,.695,.124,.477],[.996,.576,.105,.184],[1.166,.416,.093,.119]],36,.419)
const skin=material(-7,0x334356,.625,.793),visor=material(-7,0x142d3b,.527,.97)
const midnight=paint(0x0b121b,.69),stripe=paint(0xcabfa1,.41)
const glass=light(0x92e6ff,6.716),halo=light(0xf73411,3.79)
const bright=light(0xe7f6f6,14.98),violet=light(0x1e81b4,1.874)
const sleeve=new T.CylinderGeometry(.5,.5,1,32)
const lampGlass=new T.SphereGeometry(.5,24,12)
const duct=new T.LatheGeometry([[.327,-.12],[.327,.124],[.342,.168],[.373,.18],[.438,.133],[.455,.07],[.455,-.067],[.422,-.158],[.37,-.175],[.327,-.12]].map(v=>new T.Vector2(...v)).reverse(),44)
const points=[[-1.143,.068,-1.0],[1.143,.068,-1.0],[-1.159,.022,.438],[1.159,.022,.438]]
function airframe(k){
 k.piece(chassis,skin,0,0,0,1,1,1)
 k.piece(canopy,visor,0,0,0,1,1,1)
 k.round(graphite,0,.552,-.331,1.252,.07,.737,.034)
 k.round(tar,0,.597,-.498,.923,.049,.379)
 k.round(steel,0,.626,-.404,.813,.026,.116)
 k.box(halo,0,.653,-.397,.624,.027,.068)
 k.glow(0,.683,-.381,0xff2808,1.673,1.228)
 k.round(tar,0,-.196,-.487,1.41,.267,1.994)
 k.round(grille,0,-.332,-.615,.963,.023,1.522)
 for(let j=0;j<16;j++)k.box(iron,0,-.35,-1.089+j*.076,.869,.018,.029,.077)
 k.box(signal,0,.04,-1.628,1.217,.026,.031)
 k.box(iron,0,-.053,-1.611,1.351,.061,.061)
 k.box(midnight,0,-.022,1.567,.983,.094,.029)
 k.box(scarlet,0,-.016,1.59,.661,.023,.022)
 k.glow(0,-.01,1.608,0xff421b,1.464,1.737)
 k.label(white,'~404',0,-.116,1.464,.289,.082,0,.028)
 for(const sign of two){
  k.rod(graphite,.709*sign,.562,-.651,.721*sign,.256,-1.023,.058,.074)
  k.rod(steel,.662*sign,.493,.266,.615*sign,.143,.968,.041,.056)
  k.rod(midnight,.719*sign,.554,-.16,.731*sign,.234,-.23,.046,.053)
  k.rod(stripe,.083*sign,.464,.372,.074*sign,.152,1.082,.014,.019)
  k.round(steel,.81*sign,.057,-.214,.166,.356,.721)
  k.round(iron,.888*sign,.033,-.203,.041,.271,.673)
  k.box(stripe,.913*sign,.127,-.218,.031,.046,.589)
  k.label(white,'~P  04',.916*sign,.014,-.213,.373,.113,sign*half,.027)
  k.round(graphite,sign*.641,-.104,1.119,.266,.234,.467)
  k.round(visor,sign*.641,-.026,1.334,.242,.093,.084)
  k.box(arctic,sign*.638,-.014,1.38,.201,.036,.024)
  k.line(steel,sign*.691,.231,-1.19,sign*.75,.596,-1.38,.023)
  k.ball(signal,sign*.754,.61,-1.385,.041,.044,.047)
  k.box(graphite,sign*.567,.08,-1.577,.236,.193,.162)
  for(let j=0;j<4;j++){
   k.box(j%2?signal:scarlet,sign*(.449+.048*j),.087,-1.67,.029,.136,.044)
   k.box(steel,sign*(.461+.055*j),-.194,.762,.028,.157,.243)
  }
  k.glow(sign*.617,.093,-1.699,0xff2a0e,2.128,1.97)
  k.round(iron,.516*sign,-.227,.958,.311,.234,.383)
  k.pole(copper,.516*sign,-.363,.971,.209,.129,.21)
 }
 for(const [i,[x,y,z]]of points.entries()){
  k.piece(duct,graphite,x,y,z,1,1,1)
  k.ring(steel,x,y-.152,z,.864,half)
  k.ring(i<2?halo:arctic,x,y-.172,z,.771,half)
  k.ring(steel,x,y+.177,z,.792,half)
  k.piece(sleeve,tar,x,y,z,.213,.37,.213)
  k.ball(steel,x,y-.184,z,.213,.041,.213)
  k.pole(violet,x,y-.213,z,.105,.026,.105)
  for(let j=0;j<5;j++){
   const a=tau*j/5+.25
   k.rod(graphite,x,y-.118,z,x+.38*Math.cos(a),y-.118,z+.38*Math.sin(a),.02,.035)
  }
  const sign=Math.sign(x)
  k.rod(iron,.611*sign,y+.112,z-.386,x,y,z,.193,.086)
  k.rod(steel,.661*sign,y-.15,z+.127,x,y-.01,z,.119,.156)
  const aft=z<0
  k.glow(x,y-.202,z,aft?0xff4619:0x59ddfc,.932,.591)
  k.box(stripe,sign*1.531,y,z,.151,.066,.333)
 }
}
function blades(k){
 for(let n=0;n<9;n++){
  const a=n*tau/9
  k.within(0,0,0,a,()=>{
   k.round(steel,.022,0,.207,.071,.012,.237,-.067,.25,.387)
   k.box(copper,.048,-.012,.303,.068,.018,.029,-.078,.242,.372)
  })
 }
}
function optic(k){
 for(const [style,z,r,d]of [[iron,-.056,.363,.423],[steel,.121,.389,.061],[tar,.169,.341,.066],[copper,.193,.296,.022],[glass,.226,.261,.036]]){
  k.piece(sleeve,style,0,0,z,r,d,r,half)
 }
 k.piece(lampGlass,bright,0,0,.247,.203,.203,.071)
 for(const s of two)k.pole(graphite,.195*s,.107,-.038,.055,.342,.064)
 k.glow(0,0,.316,0x78dfff,2.73,1.744)
}

// The inspection light originates at the rotating lens, including during a
// bank. Move the optical axis, light field and scattering volume together.
export function patrol(city){
 const part=draw=>{
  const root=city.cell(.3,-3.47,6.3,11.3,draw,{range:64})
  root.userData.borne=true
  return root
 }
 const hull=part(airframe),Z=new T.Vector3(0,0,1),centre=new T.Vector3(),inverse=new T.Quaternion()
 const fans=points.map(point=>{
  const fan=part(blades)
  fan.position.set(...point);hull.add(fan)
  return fan
 })
 const eyes=two.map(side=>{
  const eye=part(optic)
  eye.position.set(side*.516,-.47,.971);hull.add(eye)
  const lamp=city.field.lamp(0,0,0,0x96dfff,28.47,13.81,.016)
  lamp.moving=true
  lamp.beam={dir:new T.Vector3(),width:.124,span:11.33,gain:.629,tint:new T.Color(0x8adfff)}
  return {eye,lamp,side}
 })
 function update(g){
  const t=g.age,phase=(t-9.51)*.224,v=Math.sin(phase),z=-3.49+5.527*Math.cos(phase)
  const x=.84+1.68*Math.sin(t*.314+.12)+.412*Math.cos(t*.68)
  const y=3.896+.128*Math.sin(t*.721)+.14*Math.cos(t*1.081)+.21*smooth((z+7)*.25)
  hull.position.set(Math.max(x,.614*smooth((-z-3)*.34)-.492),y,z)
  const yaw=.368*Math.sin(t*.447)-.237*Math.cos(phase)
  hull.rotation.set(.027-.057*v+.041*Math.sin(1.48*t),yaw,.064*Math.sin(t*1.285)+.029*Math.cos(t*.304),'YXZ')
  inverse.copy(hull.quaternion).invert()
  fans.forEach((fan,i)=>{fan.rotation.y=(i===0||i===3?-1:1)*t*(69.62+i*.86)})
  const sweep=2.78*Math.sin(t*.644+.43)+1.147*Math.sin(1.29*t)
  for(const {eye,lamp,side}of eyes){
   centre.copy(eye.position).applyQuaternion(hull.quaternion).add(hull.position)
   const axis=lamp.beam.dir
   axis.set(sweep+side*(1.013+.526*Math.sin(t*.479)),0,z+5.535+Math.cos(t*.793+side*.416)*1.793)
   axis.sub(centre).normalize()
   eye.quaternion.setFromUnitVectors(Z,axis).premultiply(inverse)
   centre.addScaledVector(axis,.309)
   lamp.x=centre.x;lamp.y=centre.y;lamp.z=centre.z
  }
 }
 return {position:hull.position,eyes,update}
}
