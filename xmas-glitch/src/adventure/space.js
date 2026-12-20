import {BOTH, clamp} from './math.js'

export const RADIUS=.32, HEIGHT=1.78, CROUCH=.85, STEP=.31
const GRID=8, EPS=.0005
const key=(x,z)=>(x+8192)*32768+z+8192
const cx=x=>Math.floor(x/GRID)
export const present=(o,w,g)=>(o.realm===BOTH||o.realm===w)&&(!o.when||o.when(g))

function local(o,x,z){
 const u=x-o.x,v=z-o.z
 o.dx=o.c*u-o.s*v
 o.dz=o.s*u+o.c*v
}
export function overlap(o,x,z,r=RADIUS){
 local(o,x,z)
 const u=Math.max(0,Math.abs(o.dx)-o.hx),v=Math.max(0,Math.abs(o.dz)-o.hz)
 return u*u+v*v<r*r-EPS*EPS
}
function settle(a,o){
 const x=o.dx,z=o.dz
 let u=x-clamp(x,-o.hx,o.hx),v=z-clamp(z,-o.hz,o.hz)
 const d2=u*u+v*v
 if(d2>.0000001){
  const f=RADIUS/Math.sqrt(d2)-1
  u*=f;v*=f
 }else{
  const ax=o.hx+RADIUS-Math.abs(x),az=o.hz+RADIUS-Math.abs(z)
  if(ax<az)u=x<0?-ax:ax
  else v=z<0?-az:az
 }
 a.x+=o.c*u+o.s*v
 a.z+=o.c*v-o.s*u
}
// Segment vs expanded, oriented box. Returns a fraction of the segment.
// Near-plane clearance and NPC sight use the same solids as movement.
function ray(o,x,y,z,dX,dY,dZ,pad){
 local(o,x,z)
 let a=0,b=1
 for(let axis=0;axis<3;axis++){
  const start=axis===0?o.dx:axis===1?o.dz:y-o.y-o.h*.5
  const d=axis===0?o.c*dX-o.s*dZ:axis===1?o.s*dX+o.c*dZ:dY
  const r=(axis===0?o.hx:axis===1?o.hz:o.h*.5)+pad
  if(Math.abs(d)<1e-7){if(Math.abs(start)>r)return 1;continue}
  const left=(-r-start)/d,right=(r-start)/d
  a=Math.max(a,Math.min(left,right));b=Math.min(b,Math.max(left,right))
  if(a>b)return 1
 }
 return a
}

export class Space {
 constructor(){
  this.parts=[];this.moving=[];this.grid=new Map();this.stamp=0;this.out=[]
 }
 box(kind,x,y,z,w,h,d,opts={}){
  const o={id:this.parts.length,kind,x,y,z,w,h,d,hx:w*.5,hz:d*.5,top:y+h,yaw:0,realm:BOTH,
   collide:true,camera:true,visible:true,...opts}
  if(!(w>0&&h>0&&d>0&&Number.isFinite(x+y+z+w+h+d+o.yaw)))throw Error('Bad '+kind+' at '+[x,y,z])
  this.parts.push(o)
  o.c=Math.cos(o.yaw);o.s=Math.sin(o.yaw)
  o.ex=Math.abs(o.c)*o.hx+Math.abs(o.s)*o.hz
  o.ez=Math.abs(o.c)*o.hz+Math.abs(o.s)*o.hx
  if(!o.collide&&!o.camera)return o
  if(o.mobile){this.moving.push(o);return o}
  for(let a=cx(x-o.ex);a<=cx(x+o.ex);a++)for(let b=cx(z-o.ez);b<=cx(z+o.ez);b++){
   const k=key(a,b)
   let bucket=this.grid.get(k)
   if(!bucket){bucket=[];this.grid.set(k,bucket)}
   bucket.push(o)
  }
  return o
 }
 near(x,z,ex,ez){
  const out=this.out,stamp=++this.stamp
  out.length=0
  for(let a=cx(x-ex);a<=cx(x+ex);a++)for(let b=cx(z-ez);b<=cx(z+ez);b++){
   const arr=this.grid.get(key(a,b))
   if(!arr)continue
   for(const o of arr){
    if(o.stamp===stamp)continue
    o.stamp=stamp
    if(Math.abs(o.x-x)<=ex+o.ex&&Math.abs(o.z-z)<=ez+o.ez)out.push(o)
   }
  }
  for(const o of this.moving)if(Math.abs(o.x-x)<=ex+o.ex&&Math.abs(o.z-z)<=ez+o.ez)out.push(o)
  return out
 }
 cast(g,x,y,z,X,Y,Z,r=.11,w=g.world,skip=null){
  const dx=X-x,dy=Y-y,dz=Z-z
  let f=1
  for(const o of this.near(x+dx*.5,z+dz*.5,Math.abs(dx)*.5+r,Math.abs(dz)*.5+r)){
   if(!o.camera||o===skip||!present(o,w,g)||Math.min(y,Y)>o.top+r||Math.max(y,Y)<o.y-r)continue
   if(o.kind==='boughs'&&overlap(o,x,z,r+.017)){
    // Below the tips the camera may travel away from a branch, even
    // though its target is already inside the conservative foliage box.
    if((x-o.x)*dx+(z-o.z)*dz>=-.01)continue
   }
   f=Math.min(f,ray(o,x,y,z,dx,dy,dz,r))
  }
  return f
 }
 support(g,x,y,z,w=g.world,r=RADIUS){
  let floor=null
  for(const o of this.near(x,z,r,r)){
   if(!o.collide||o.top>y+EPS||floor&&o.top<=floor.top||!present(o,w,g))continue
   if(overlap(o,x,z,r))floor=o
  }
  return floor
 }
 block(g,x,y,z,h=HEIGHT,w=g.world,r=RADIUS){
  for(const o of this.near(x,z,r,r)){
   if(!o.collide||o.top<=y+EPS||o.y>=y+h-EPS||!present(o,w,g))continue
   if(overlap(o,x,z,r))return o
  }
  return null
 }
 // The simulation calls this at 120 Hz. The biggest horizontal step is .088 m.
 // A step-up needs both a nearby tread and clearance above the new height.
 move(g,a,dx,dy,dz,h=HEIGHT,w=g.world){
  const ox=a.x,oz=a.z
  a.x+=dx;a.z+=dz
  const climb=a.ground&&dy<=0?STEP:0
  const list=this.near(a.x,a.z,RADIUS+.16,RADIUS+.16)
  let y=a.y,stop=null
  for(let j=0;j<4;j++){
   let pushed=false
   for(const o of list){
    if(!o.collide||!present(o,w,g)||o.top<=y+EPS||o.y>=y+h-EPS||!overlap(o,a.x,a.z))continue
    if(o.top<=a.y+climb+EPS){
     let clear=true
     for(const p of list)if(p!==o&&p.collide&&p.y<o.top+h-EPS&&p.top>o.top+EPS&&present(p,w,g)&&overlap(p,a.x,a.z)){clear=false;break}
     if(clear){y=o.top;continue}
     local(o,a.x,a.z)
    }
    settle(a,o);pushed=true;stop=o
   }
   if(!pushed)break
  }
  if(this.block(g,a.x,y,a.z,h,w)){
   a.x=ox;a.z=oz;y=a.y
  }
  if(dy>0){
   let top=Infinity
   for(const o of this.near(a.x,a.z,RADIUS,RADIUS)){
    if(!o.collide||!present(o,w,g)||o.y<y+h-EPS||!overlap(o,a.x,a.z))continue
    top=Math.min(top,o.y)
   }
   if(y+h+dy>top){a.vy=0;a.y=top-h}
   else a.y=y+dy
   a.ground=false;a.floor=null
  }else{
   const floor=this.support(g,a.x,y,a.z,w)
   a.y=y+dy
   if(floor&&floor.top>=Math.min(a.y,y-(a.ground?STEP:0))-EPS){
    a.y=floor.top;a.floor=floor;a.ground=true;a.vy=0
   }else{a.floor=null;a.ground=false}
  }
  return stop
 }
}
