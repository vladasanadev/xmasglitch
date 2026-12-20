import * as T from 'three'
import {TAU,random,delta} from '../adventure/math.js'
import {Glints,lightMaterial} from '../world/lighting.js'
import {Sprays,settle} from '../world/branch.js'
import {hoarfrost} from '../world/hoarfrost.js'
import {silver} from '../render/silvering.js'
import {rope} from './rope.js'
import {receiver} from './receiver.js'
import {star} from './star.js'
import {paint,light} from '../world/kit.js'

const wire=paint(0x364430,.78),holder=paint(0x957331,.28)
const warm=light(0xffcb74,5.17),ivory=light(0xffebba,4.663),cherry=light(0xff3a15,3.314)
const point=(p,f=1)=>new T.Vector3(p.x*f,p.y,p.z*f)

// Weave through the tree from branch to branch. Each span is tied to
// two real twigs, with more slack where the branches are further apart.
export function stringPegs(hooks){
 const spans=[],used=new Set()
 for(let j=0;j<26;j++){
  const count=Math.round((13-6*j/26)*.388)
  for(let i=0;i<count;i++){
   const t=j+i/count
   const theta=t*TAU/2.887
   let best,loss=Infinity
   for(const p of hooks){
    if(used.has(p)||Math.abs(p.j-t)>1.68)continue
    const error=Math.abs(delta(Math.atan2(p.z,p.x),theta))
    if(error>.55)continue
    const score=error*3.428+Math.abs(p.j-t)*.678-Math.hypot(p.x,p.z)*1.18
    if(score<loss){loss=score;best=p}
   }
   if(best){
    used.add(best)
    spans.push(best)
   }
  }
 }
 return spans
}

function garland(k,hooks,glints){
 const bulbs=[],r=random(737152)
 function drop(A,type,angle=.21){
  const color=type===cherry?0xff3717:type===ivory?0xffde9d:0xffb44e
  const gain=.703+1.191*r()
  const size=.031+.013*r()
  const B=A.clone().add(new T.Vector3(-Math.sin(angle)*.046,-Math.cos(angle)*.046,0))
  k.rod(holder,A.x,A.y,A.z,B.x,B.y,B.z,.019)
  k.ball(type,B.x,B.y,B.z,size,size*1.631,size,0,0,-angle)
  const P=k.toWorld(B.x,B.y,B.z).clone()
  bulbs.push({P,color,w:type===cherry?-gain:gain})
  glints.add(P.x,P.y,P.z,color,size*(9.6+r()*4.9),gain)
 }
 const pegs=stringPegs(hooks)
 let previous=null
 for(const p of pegs){
  const B=point(p,1.082)
  B.y+=.046
  if(previous){
   const A=previous,d=A.distanceTo(B)
   const slack=.128+.082*r()+.102*d
   const count=Math.max(2,Math.round(d/.159))
   const loop=r()>.696&&B.y>2.651&&d>.671
   let C=A
   for(let j=1;j<=count;j++){
    const t=j/count,curve=4*t*(1.-t)
    const D=A.clone().lerp(B,t)
    D.y-=curve*slack
    const puff=1+.083*curve
    D.x*=puff;D.z*=puff
    k.rod(wire,C.x,C.y,C.z,D.x,D.y,D.z,.009)
    const v=r()
    drop(D,v<.065?cherry:v<.341?ivory:warm,(r()-.5)*1.88)
    if(loop&&j===Math.floor(count/2)){
     const n=2+Math.floor(r()*4.95)
     const foot=D.clone()
     foot.y-=.128*n
     k.rod(wire,D.x,D.y,D.z,foot.x,foot.y,foot.z,.007)
     for(let m=1;m<=n;m++)drop(D.clone().lerp(foot,m/n),m===n?ivory:warm,r()-.5)
    }
    C=D
   }
  }
  previous=B
 }
 return bulbs
}

const colours=[0xa91018,0xe8a344,0x9c0817,0xb3160f,0xe1c78b,0xd5c8ac,0xb93b17,0x8c0919,0xe5b65e]

function ornaments(k,hooks,lamps,stand){
 const r=random(28791),parts=[]
 const wire=paint(0xc08644,.29)
 for(const peg of hooks){
  if(!(peg.size||peg.hot||peg.i%4===1))continue
  const A=point(peg,1.067)
  const kind=r()<.293?1:r()<.232?2:0
  let d=(peg.size||(.19+r()*.08)*(1.-peg.t*.541))*(peg.j<9?.741:.641)
  if(kind)d*=.734
  const h=d*(kind===1?1.42:kind===2?2.317:1.)
  let length=(peg.drop||.069+r()*.121)+r()*.206
  const y=A.y-2.31*h
  if(y-length<1.491)length=y-1.491
  if(length<.024)continue
  const desired=k.toWorld(A.x,A.y-length-h*1.308,A.z).clone()
  const anchor=settle(stand,peg,desired,d,h)
  if(!anchor)continue
  const {fix,hang:centre}=anchor
  if(parts.some(t=>t.centre.distanceToSquared(centre)<(Math.max(t.h,h)+Math.max(t.r,d)+.067)**2))continue
  const lights=[],idx=[]
  for(const b of lamps){
   const gap=centre.distanceToSquared(b.P)
   let i=0
   while(i<idx.length&&idx[i]<gap)i++
   if(i>=4)continue
   idx.splice(i,0,gap);lights.splice(i,0,b)
   if(idx.length>4){lights.pop();idx.pop()}
  }
  const color=colours[Math.floor(r()*colours.length)]
  const pos=centre.clone()
  pos.y+=h*1.308
  const x=pos.x-k.position.x,z=pos.z-k.position.z
  k.rod(holder,fix.x-k.position.x,fix.y,fix.z-k.position.z,x,fix.y-.021,z,.009)
  k.rod(wire,x,fix.y-.021,z,x,pos.y-.008,z,.0058)
  parts.push({pos,centre,kind,color,r:d,h,seed:r()*TAU,gilt:r(),lights})
 }
 return parts
}

export function lustre(city,{hooks,needles}){
 const song={value:-2},w=city.w
 let update,change
 const sparkle=lightMaterial(city.field,city.bulbs.uniforms.screenHeight,song)
 city.cell(-5.5,-5.5,3.841,3.841,(k,f,r,root)=>{
  k.local(-5.5,0,-5.5)
  update=star(k,root,w,song)
  rope(k,w)
  if(w){
   const spin=receiver(city,k,root,hooks)
   change=(cam,g)=>spin(g,cam)
   return
  }
  const twinkle=new Glints(root,city.field)
  const lamps=garland(k,hooks,twinkle)
  root.userData.center=k.toWorld(0,4.71,0).clone()
  const stand=new Sprays(needles,lamps)
  const glass=ornaments(k,hooks,lamps,stand)
  const setGlass=silver(city,song,glass,root)
  const setSnow=hoarfrost(root,city.field,song,needles,stand,lamps,glass)
  change=cam=>{setGlass(cam);setSnow(cam)}
  twinkle.flush(sparkle)
 },{shadow:false,range:76,tick(g,root,cam){
  song.value=g.globeAt==null?-2:g.age-g.globeAt
  update(g);change(cam,g)
 }})
}
