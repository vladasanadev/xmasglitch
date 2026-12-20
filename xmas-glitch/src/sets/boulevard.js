import * as T from 'three'
import {boulevard,grade} from '../adventure/plan.js'
import {seedOak,oakMaterial} from '../world/oak.js'
import {iron,graphite,grille,glass,fire,signal,cyan,half,tau,steel,paint} from './finishes.js'
import {drift} from './paving.js'

const cast=paint(0x272724,.498)
const nursery=[]
function grate(k,w,s){
 const rim=.676*s
 k.contact(0,0,0,2.431,2.396,.977)
 k.pole(grille,0,.011,0,2*rim,.025,2*rim)
 for(let r of [1,.67,.49])k.ring(iron,0,.033,0,2*rim*r,half)
 for(let j=0;j<20;j++){
  const a=j*tau/20
  k.within(0,.03,0,a,()=>{
   k.box(cast,0,.004,rim*.737,.023,.028,rim*.462)
   if(j%5)return
   k.ball(iron,0,.036,rim*.932,.068,.051,.068)
   k.pole(cast,0,.431,rim*.727,.037,.835,.037)
   k.pole(steel,0,.838,rim*.727,.062,.069,.062)
  })
 }
 for(let y of [.372,.801])k.ring(w?steel:cast,0,y,0,rim*1.543,half)
}
export function avenue(city){
 const mat=oakMaterial(city.field),w=city.w
 for(const [id,[x,z,s,a]] of boulevard.entries()){
  const {geo,detail,lights,cables}=nursery[id]??=seedOak(id),y=grade(x,z)
  const oak=new T.Mesh(geo,mat)
  oak.name='Street oak '+id
  oak.castShadow=oak.receiveShadow=true
  oak.position.set(x,y,z)
  oak.rotation.y=a
  oak.scale.setScalar(s)
  const trunk=new T.BufferGeometry()
  for(const [name,attr]of Object.entries(geo.attributes))trunk.setAttribute(name,attr)
  trunk.setIndex(geo.index)
  trunk.setDrawRange(0,detail[2]);trunk.boundingSphere=geo.boundingSphere
  oak.userData.relief=trunk
  const tick=(g,root,cam)=>{
   const d=cam.position.distanceTo(oak.position)
   geo.setDrawRange(0,detail[d<18.58?5:d<29?4:d<44?3:2])
  }
  city.cell(x,z,3.74,3.74,(k,f,r,root)=>{
   root.add(oak)
   k.local(x,y,z,a)
   grate(k,w,s)
   if(!w){
    drift(k,r,.166,0,.074,1.253,.273,1.197)
    drift(k,r,-.237,0,.206,1.407,.194,.93,-.711)
    drift(k,r,.031,0,-.386,.967,.126,.691,.227)
   }
   for(const [a,b] of cables)k.rod(graphite,a.x*s,a.y*s,a.z*s,b.x*s,b.y*s,b.z*s,.006,.006)
   for(const {p,bright} of lights){
    if(w&&bright<.731)continue
    const bulb=w?(bright<.931?signal:cyan):(bright<.157?fire:glass)
    const light=w?(bright<.931?0xff3f1b:0x6dcdff):(bright<.157?0xff8031:0xffc77b)
    const scale=w?.032:.026+bright*.017
    const xx=p.x*s,yy=p.y*s,zz=p.z*s
    if(w)k.box(bulb,xx,yy,zz,scale,scale*2.76,scale)
    else k.ball(bulb,xx,yy,zz,scale,scale*1.143,scale)
    k.glow(xx,yy,zz,light,w?.31:.394,bright*.264+.496)
   }
   const matLamp=w?0xe6310b:0xffab4d
   k.lamp(-.239,1.312,.33,matLamp,w?.593:1.713,2.513,.018)
   k.lamp(.494,2.676,-.289,matLamp,w?.641:2.391,2.898,.021)
  },{range:62,tick})
 }
}
