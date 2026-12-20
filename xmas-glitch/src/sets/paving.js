import * as T from 'three'
import {random,smooth} from '../adventure/math.js'
import {two,tau,half,material,iron,grille,steel,basalt,rust,tar,gold} from './finishes.js'

// Model the rounded crust and the steep edge left by shovelling. All the
// ridges are actual triangles, so they catch the lamp and break the silhouette.
function packedIce(seed,small=false){
 const r=random(seed),cols=small?8:28,rows=small?10:48
 const g=new T.PlaneGeometry(1,1,cols,rows).rotateX(-half),v=g.attributes.position
 const phase=r()*tau,skew=r()*.52
 for(let i=0;i<v.count;i++){
  const x=v.getX(i),z=v.getZ(i)
  // Snow is continuous across a shovelful. A narrow low-frequency
  // ridge supports several lobes of compressed, wind-polished slush.
  const ridge=Math.max(0,(1.001-3.98*x*x)*(1.001-3.98*z*z))
  const shift=.068*Math.cos(z*10.8+phase)+.046*Math.sin(z*21.+phase)
  const h=.729+.168*Math.cos(8*z+5*x+phase)+.111*Math.sin(z*17.-x*7.+phase)
           +.073*Math.cos(x*17.-z*11.)+.026*Math.cos(z*37.+x*39.-phase)-skew*x
  const cap=Math.pow(ridge,.62)*(h+.024*(r()-.5))
  const cut=.02*Math.sin(14*x-phase)+.007*Math.sin(47*x+phase)
  v.setXYZ(i,x+shift+(r()-.5)*.004,cap-.05,z+cut+.006*(r()-.5))
 }
 g.computeVertexNormals()
 g.name=small?'Broken ice':'Ploughed bank'
 g.userData.chips=small
 if(!small){
  // Coarse faces share both normal and height with the dense profile.
  const coarse=new T.BufferGeometry(),faces=[],step=cols+1
  for(const [name,data]of Object.entries(g.attributes))coarse.setAttribute(name,data)
  for(let row=0;row<rows;row+=4)for(let i=0;i<cols;i+=4){
   const a=row*step+i,b=a+4*step
   faces.push(a,b,a+4,b,b+4,a+4)
  }
  coarse.setIndex(faces)
  coarse.name='Distant bank'
  g.userData.distant=coarse
  g.userData.snowBank=true
 }
 return g
}
const piles=[168,1240].map(seed=>packedIce(seed))
const chips=[packedIce(382,true)]
const plowed=[material(-4.94,0xc7d9ec,1.22,.12),material(-4.94,0xebeae5,1.41,.081),material(-4.94,0xc1cbd5,1.321,.21)]
const granite=[0xbbb39f,0x868481,0x9c9e95,0x949294].map(t=>material(6,t,1.411,.36))
export function drift(k,r,x,y,z,w,h,d,a=0){
 const list=Math.max(w,d)<.341?chips:piles
 k.piece(list[Math.floor(r()*list.length)],plowed[Math.floor(r()*3)],x,y,z,w,h,d,0,a)
}
function grate(k,x,z,side){
 k.round(iron,x,.011,z,.419,.019,.627)
 k.box(tar,x,.018,z,.364,.008,.578)
 for(let j=-6;j<=6;j++){
  k.box(j%2?iron:basalt,x,.021,z+j*.043,.381,.019,.016)
 }
 for(const s of two){
  k.pole(steel,x+s*.196,.024,z+.249,.018,.01,.019)
  k.pole(steel,x+s*.196,.024,z-.249,.018,.01,.019)
 }
 k.box(iron,x,.024,z,.024,.019,.592)
 k.box(tar,x+side*.219,.069,z,.015,.068,.582)
}
export function pavement(k,o,w){
 const {d,h,side:q,hx,hz}=o
 const r=random(o.z*143.91+q*787)
 k.within(0,-o.y,0,0,()=>{
  const x=q*(.039-hx)
  const blocks=Math.round(d/.867)
  for(let j=0;j<blocks;j++){
   const z=-hz+d*(j+.5)/blocks
   k.round(granite[Math.floor(r()*4)],x,.016,z,.236,.201+r()*.006,d/blocks-.009,0,(r()-.5)*.007)
   if(!w&&r()>.3)drift(k,r,x+.06*q,.111,z,.301+r()*.476,.04+r()*.225,.462+r()*1.39)
  }
  for(const s of two)for(let j=0;j<7;j++){
   k.round(granite[Math.floor(r()*4)],(j-3)*.823,.012,s*(hz-.079),.814,.196,.206)
  }
  for(let z=-hz+1.561;z<hz;z+=5.872)grate(k,x-q*.326,z,q)
  if(!w){
   for(let z=-hz+.532;z<hz-.473;z+=.35+r()*1.243){
    const a=r()
    drift(k,r,x-q*.184,.004,z,.487+r()*.536,.106+.154*a,1.214+r()*.951)
    for(let j=0;j<5;j++)drift(k,r,x-q*(.24+r()*.548),.002,z+(r()-.5)*.825,.052+r()*.193,.021+r()*.063,.077+r()*.224,r()*tau)
   }
  }else{
   for(let z=-hz+.316;z<hz-.216;z+=2.632){
    k.round(iron,x,.123,z,.107,.014,.265)
    k.box(gold,x,.129,z,.068,.009,.223)
   }
  }
 })
}
