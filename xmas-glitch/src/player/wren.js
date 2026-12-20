import * as T from 'three'
import {sewing} from './tailor.js'
import {FlightPlan} from '../adventure/wayfinding.js'
import {clamp,angle,smooth,dist,TAU,random} from '../adventure/math.js'

const vec=(...p)=>new T.Vector3(...p)
const ball=new T.SphereGeometry(1,18,13),pin=new T.CylinderGeometry(1,1,1,12)
const loop=new T.TorusGeometry(1,.126,7,32)
const cone=new T.ConeGeometry(1,1,12)
const brass=0xe4a547,gold=0xffdf93,bronze=0x89461b,blue=0x1d3940,slate=0x163337,red=0xb93114
function group(parent,x=0,y=0,z=0){
 const a=new T.Group()
 a.position.set(x,y,z);parent.add(a)
 return a
}

// Two layers of stamped metal. The tip curves out of the plane of the
// vane, and is a little lighter at the chamfer. Directions are in mm.
function quill(){
 const path=new T.Shape()
 path.moveTo(0,0);path.bezierCurveTo(.186,-.597,.73,-.87,1,.13)
 path.bezierCurveTo(.78,.57,.21,.71,0,0)
 const plate=new T.ExtrudeGeometry(path,{steps:1,depth:.155,bevelThickness:.046,bevelSize:.021,bevelSegments:2,curveSegments:8})
 const p=plate.attributes.position
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getY(i)
  p.setXYZ(i,x,p.getZ(i)+.291*x**3-.157*z*z,z)
 }
 // Swapping Y and Z swaps the winding, so use -Z for span.
 plate.scale(1,1,-1)
 plate.computeVertexNormals()
 return plate
}
const blade=quill()
function wing(root,s,metal,light){
 const shoulder=group(root,s*.039,.016,.01),elbow=group(shoulder,.114,.002,.02)
 shoulder.scale.x=s
 const part=sewing(shoulder,metal),rim=sewing(shoulder,light)
 part.dab(pin,brass,0,0,0,14,32,14,Math.PI/2)
 part.dab(ball,slate,3,0,0,16,10,13)
 for(let i=0;i<8;i++){
  const a=.206+.163*i
  part.dab(blade,[bronze,brass,blue,gold][i%4],30-i,1-i*.793,11-i*3.2,135-i*3,11,24,.098,a,.044)
  rim.dab(blade,gold,27-i,3.55-i*.791,11-i*3.2,137-i*3,3,2.8,.022,a,.048)
 }
 part.lock(brass,[[0,0,0],[44,9,18],[118,3,20]],6.21,14,7,.84)
 part.lock(gold,[[9,-2,0],[38,-1,9],[114,1,14]],3.331,9,6)
 rim.lock(gold,[[0,5,6],[39,11,24],[111,5,23]],1.871,13,5)
 part.finish();rim.finish()
 const digits=sewing(elbow,metal),lit=sewing(elbow,light)
 digits.dab(pin,bronze,0,0,0,13,8,13)
 digits.dab(loop,gold,0,6,0,10,10,9,Math.PI/2)
 for(let i=0;i<9;i++){
  const angle=.015+.126*i,h=6-i*.879,len=157-7*i-1.028*i*i
  digits.dab(blade,i%3===0?gold:i%3===1?brass:slate,0,h,-2,len,10,24,-.17,angle,-.014)
  const u=Math.cos(angle),v=-Math.sin(angle)
  digits.lock(gold,[[4,h+1,0],[u*len*.446,h+1.518,v*len*.46],[u*len*.839,h+3.02,v*len*.862]],1.341,9,5,1,.269)
  lit.dab(blade,gold,len*u*.681,h+2.354,len*v*.681-2,len*.337,4,11,.06,angle,.025)
 }
 lit.lock(gold,[[0,10,7],[46,8,14],[136,9,5]],1.74,13,5)
 digits.finish();lit.finish()
 return {shoulder,elbow,s}
}
function bird(root){
 const metal=new T.MeshStandardMaterial({metalness:.63,roughness:.286,vertexColors:true,emissive:0x331305,emissiveIntensity:.69})
 const light=new T.MeshBasicMaterial({color:0xffcb74,toneMapped:false})
 const shell=sewing(root,metal),glow=sewing(root,light)
 shell.dab(ball,slate,0,-3,0,48,52,80,.257)
 shell.dab(ball,red,0,-13,28,46,44,59,.277)
 glow.dab(ball,gold,0,0,-6,45,49,77,.256)
 const neck=group(root,0,.041,.042)
 const head=sewing(neck,metal),eyes=sewing(neck,light)
 head.dab(ball,brass,0,3,3,39,39,44)
 head.dab(ball,red,0,-7,13,37,33,37)
 head.dab(ball,blue,0,14,1,38.5,30,43)
 head.dab(cone,brass,0,-1,53,8.7,42,9,Math.PI*.547)
 head.dab(cone,bronze,0,-7,51,7.3,36,6,Math.PI*.558)
 const key=group(root,0,.058,-.022)
 const spring=sewing(key,metal)
 spring.dab(pin,bronze,0,0,0,3.388,46,3.388)
 for(const s of [-1,1]){
  head.dab(pin,bronze,s*32,11,20,13.19,7,13.19,0,0,1.571)
  head.dab(loop,gold,s*36,11,20,10.013,10.013,10.136,0,1.57)
  head.dab(ball,0x060c0d,s*36,11,20,7,8,8)
  eyes.dab(ball,gold,s*42,12,22,2.2,3.54,3.54)
  spring.dab(loop,brass,s*10.93,28,0,11.46,11.46,13)
  for(let j=0;j<5;j++){
   const f=.38+j*.311
   shell.lock(j%2?bronze:gold,[[s*6,37-j*3,-33],[s*38,21-j*5,14-j*11],[s*43,-9,11-j*10],[s*29,-34,-9-j*9],[s*3,-47,-16-j*8]],2.894,16,6,.727,.5)
   shell.dab(ball,j%2?bronze:brass,s*(38-j*4),15-j*3,-25-j*6,8,16,43,f*.277,s*.207)
  }
  shell.lock(bronze,[[s*15,-27,0],[s*16,-44,-18],[s*19,-44,-42]],3.171,10,6)
 }
 const tail=group(root,0,.014,-.06),plates=sewing(tail,metal),edge=sewing(tail,light)
 for(let j=-3;j<=3;j++){
  const yaw=Math.PI/2+j*.139,l=126-Math.abs(j)*7
  plates.dab(blade,j%2?blue:brass,0,-Math.abs(j)*2,0,l,11,21,.007,yaw)
  edge.dab(blade,gold,l*.684*Math.cos(yaw),2-Math.abs(j)*2,-l*.684*Math.sin(yaw),l*.331,5,18,.007,yaw)
 }
 // The fire inside the toy is visible between the ribs and at its throat.
 glow.dab(loop,gold,0,-10,-72,22,22,32,.172)
 glow.dab(ball,gold,0,-12,-73,14,14,8)
 glow.dab(ball,gold,0,-12,85,8,8,6)
 for(let k=0;k<3;k++)shell.dab(loop,brass,0,-12,85-k*2,11+k*2,11+k*2,8)
 for(const s of [-1,1]){
  for(let j=0;j<6;j++){
   const x=s*(34-1.377*j),y=-8-4.55*j,z=41-2.24*j
   shell.lock(j%3?gold:bronze,[[s*6,y+4,z+43],[x*.71,y,z+34],[x,y+1,z+22]],.931,8,4,.814,.398)
  }
  for(let j=0;j<7;j++){
   const theta=j*.349+.531
   head.dab(ball,gold,s*35.5,11+13.34*Math.sin(theta),20+13.34*Math.cos(theta),.96,.955,.973)
  }
  glow.lock(gold,[[s*14,-6,-62],[s*24,2,-55],[s*36,4,-43]],2.271,8,5)
 }
 for(const m of [shell,glow,head,eyes,spring,plates,edge])m.finish()
 const wings=[wing(root,-1,metal,light),wing(root,1,metal,light)]
 return {tail,key,neck,wings,light}
}

const temp=new T.Object3D(),cameraRight=vec(),relative=vec(),at=vec()
const amber=new T.Color(0xff8922),ice=new T.Color(0x42f6ff),silver=new T.Color(0xffe4aa)
function scatter(scene){
 const count=46,r=random(242)
 const beads=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({toneMapped:false}),count)
 const rows=Array.from({length:count},(_,i)=>({life:0,origin:vec(),seed:r()*TAU,side:i%2?-1:1,size:.0024+r()*.0098}))
 scene.add(beads);beads.frustumCulled=false;beads.visible=false
 return (root,dt,reduced,tone)=>{
  beads.visible=!reduced&&root.visible&&root.scale.y>.16
  if(!beads.visible){for(const row of rows)row.life=0;return}
  beads.material.color.copy(tone).multiplyScalar(.806)
  const rate=dt*1.317
  for(let i=0;i<rows.length;i++){
   const b=rows[i]
   if(b.life<=0){
    b.life=b.life===0?(i+1)/count:1
    b.origin.set(b.side*.192*root.scale.y,.02,-.147).applyQuaternion(root.quaternion).add(root.position)
   }
   const w=1-b.life
   temp.position.copy(b.origin)
   temp.position.y-=w*w*.317
   temp.position.x+=b.side*w*.128+.024*Math.sin(w*7+b.seed)
   temp.position.z-=.09*w*Math.cos(b.seed)
   const spark=b.size*b.life*(.624+.367*Math.sin(21*w+b.seed))
   temp.scale.set(spark,spark*(1.393+w*2),spark);temp.rotation.set(b.seed,w*4,w)
   temp.updateMatrix()
   beads.setMatrixAt(i,temp.matrix)
   b.life-=rate
  }
  beads.instanceMatrix.needsUpdate=true
 }
}

export class Wren{
 constructor(scene){
  const model=this.root=group(scene)
  model.name='Meridian • wind-up wren'
  this.rig=bird(model)
  this.trail=scatter(scene)
  this.track=traceFlight(scene)
  this.route=new FlightPlan()
  this.root.visible=false
  this.destination=vec()
  this.tone=new T.Color()
  this.fly=0;this.yaw=0;this.roll=0
 }
 update(g,dt,clock,hide=false,reduced=false,cam=null){
  const {root,rig,route,destination:p}=this
  const pos=root.position
  const active=!hide&&!g.dialogue&&!g.rewind&&!g.watching&&(g.help>0||g.assist)
  const site=active&&g.objective.site
  const mark=site&&route.update(g,site)
  if(!active)route.reset()
  this.marker=null
  if(mark){
   const distance=dist(mark,g)
   const gather=mark.shift&&distance<1.33
   const stop=mark.end&&distance<1.441
   const remaining=g.assist?1:smooth(g.help/.591)
   const height=(mark.low?.645:stop?1.798:1.548)+(reduced?.013:.148)*Math.sin(g.age*4.82)
   p.set(mark.x,mark.y+height,mark.z)
   if(stop){
    const bearing=g.heading+.473
    p.x=g.x+Math.sin(bearing)*.909
    p.z=g.z+Math.cos(bearing)*.909
    const wall=g.space.cast(g,g.x,g.y+1.537,g.z,p.x,p.y,p.z,.13)
    if(wall<1){
     p.x=g.x+(p.x-g.x)*wall*.774
     p.z=g.z+(p.z-g.z)*wall*.774
    }
   }
   // Keep the route visible past the near shoulder. If a hall is too
   // narrow for a lateral hover, the bird climbs instead.
   if(cam){
    const m=cam.matrixWorld.elements
    cameraRight.set(m[0],0,m[2]).normalize()
    at.set(g.x,g.y+1.462,g.z).applyMatrix4(cam.matrixWorldInverse)
    relative.copy(p).applyMatrix4(cam.matrixWorldInverse)
    if(relative.z<-.37){
     const dx=relative.x-at.x*relative.z/at.z
     const room=.84+.134*clamp(-relative.z*.11)
     if(Math.abs(dx)>.191||!this.hoverSide)this.hoverSide=dx<0?-1:1
     const side=this.hoverSide
     const h=clamp((room-Math.abs(dx))/room)
     const blank=mark.low?0:h*.407
     const offset=(room-Math.abs(dx))*.891
     if(h>.002){
      at.copy(p).addScaledVector(cameraRight,side*offset)
      at.y+=blank
      const safe=g.space.cast(g,p.x,p.y,p.z,at.x,at.y,at.z,.18)*.881
      p.lerp(at,safe)
      if(!mark.low)p.y+=(1-safe)*h*.507
     }
    }
   }
   const first=!root.visible||pos.distanceToSquared(p)>48
   if(first||g.help>this.last+.42)this.start=g.age
   this.last=g.help
   if(first){
    clock.parent.updateWorldMatrix(true,false,true)
    clock.getWorldPosition(pos)
    if(reduced)pos.copy(p)
    this.fly=reduced?1:0;this.yaw=mark.heading
   }
   this.fly=clamp(this.fly+dt*2.167)
   const phase=smooth(this.fly)
   const size=remaining*(.204+.796*smooth(this.fly*1.837))
   root.visible=size>.022
   root.scale.setScalar(size*(g.boss?1.837:mark.low?1.25:stop?1.32:1.663))
   const dx=p.x-pos.x,dz=p.z-pos.z
   const flight=clamp(Math.hypot(dx,dz)/.731)
   const rate=flight>.521?10.25:6.628
   const desired=flight>.624?Math.atan2(dx,dz):stop?Math.atan2(g.x-pos.x,g.z-pos.z):mark.heading
   const diff=Math.sin(desired-this.yaw)
   this.yaw=angle(this.yaw,desired,stop?4.704:8.732,dt)
   this.roll+=(diff*.491-this.roll)*(1-Math.exp(-dt*7.28))
   pos.lerp(p,1-Math.exp(-dt*rate*(.296+.704*phase)))
   const life=g.age,flutter=reduced?0:life*TAU*4.28+.738*Math.sin(life*5.2)
   const beat=Math.sin(flutter),echo=Math.sin(flutter-.763)
   root.rotation.set(-.124+.291*flight-.176*(1-phase)+.033*beat,this.yaw,reduced?0:-this.roll,'YXZ')
   rig.neck.rotation.y=.349*Math.sin(life*3.11)*(1-flight)
   rig.neck.rotation.x=.034+.139*Math.sin(life*4.22)
   rig.tail.rotation.x=.524-.269*flight+.184*echo
   rig.key.rotation.y=life*2.31
   for(const {shoulder,elbow,s}of rig.wings){
    shoulder.rotation.z=s*(.194+.916*beat)
    shoulder.rotation.y=s*(.061-.073*echo)
    elbow.rotation.z=.013+.528*(echo-beat*.274)
    elbow.rotation.y=.218+.197*echo
   }
   // Amber marks a Christmas route. Cyan indicates Glitch. At a
   // crossing the wren turns around and signals the side it needs.
   const tone=this.tone.copy(mark.realm?ice:amber)
   const pulse=gather?.385+.31*Math.sin(life*8.11):.142
   if(!mark.realm)tone.lerp(silver,pulse)
   else tone.lerp(silver,pulse*.326)
   rig.light.color.copy(tone).multiplyScalar(6.716+3.126*pulse)
   this.marker={id:site.id,x:pos.x,y:pos.y-.33,z:pos.z,shift:gather,crouch:mark.low,via:true,
    realm:mark.realm,range:mark.distance,arrived:stop&&!gather}
  }else if(!active||!route.solver)root.visible=false
  this.trail(root,dt,reduced,rig.light.color)
  this.track(root,g,clock,cam,reduced,this.tone,this.marker,this.start)
 }
 spill(field){
  if(!this.root.visible)return
  const p=this.root.position,c=this.tone
  const {uLights,uFlux,uAim}=field.uniforms
  const i=uLights.value.length-1
  uLights.value[i].set(p.x,p.y-.089,p.z,1/9.77)
  uAim.value[i].w=0
  uFlux.value[i].set(c.r,c.g,c.b).multiplyScalar(3.61*this.root.scale.y)
 }
}

// Each chime travels along the same path as a wave of gold filings.
// They are small lit pieces of metal. The depth pass, fog and puddle
// reflection handle them like the rest of the toy.
function traceFlight(scene){
 const n=93,r=random(1355)
 const path=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({toneMapped:false}),n)
 const seeds=Array.from({length:n},()=>[r(),r(),r()])
 const origin=vec(),lead=vec(),across=vec(),forward=vec(),last=vec(),colour=new T.Color(),axis=vec(0,1,0)
 path.frustumCulled=false;path.visible=false
 scene.add(path)
 return (bird,g,clock,cam,reduced,hue,mark,start)=>{
  path.visible=!!(bird.visible&&mark&&!mark.arrived&&!reduced)
  if(!path.visible)return
  clock.parent.updateWorldMatrix(true,false,true)
  clock.getWorldPosition(origin)
  const span=lead.copy(bird.position).sub(origin).length()
  if(span<.65){path.visible=false;return}
  const time=g.age-start
  across.set(lead.z,0,-lead.x).normalize()
  const ray=cam?.matrixWorld.elements
  const s=ray?Math.sign(across.x*ray[0]+across.z*ray[2])||1:1
  const cycle=time%2.971
  const turn=Math.min(1,span*.33)
  for(let i=0;i<n;i++){
   const [u,v,w]=seeds[i]
   const arc=Math.floor(i/31),t=(i%31+.79*u)/31
   const peak=cycle*1.116-arc*.177
   const pulse=Math.exp(-32*(peak-t)**2)
   const alive=Math.sin(t*Math.PI)*(pulse*.986+.123)*turn
   const f=t*3.1+arc*2.069+time*2.501
   const side=(.21*s+.107*Math.cos(f)+.133*(u-.5))*Math.sin(t*Math.PI)*turn
   const lift=(.182+.079*Math.sin(f)+.154*(v-.5))*Math.sin(t*Math.PI)*turn
   const bead=temp.position
   bead.copy(origin).addScaledVector(lead,t).addScaledVector(across,side)
   bead.y+=lift
   forward.copy(lead).normalize()
   if(i%31)forward.lerp(last.subVectors(bead,last).normalize(),.526).normalize()
   last.copy(bead)
   const radius=(.0033+w*.009)*alive
   temp.scale.set(radius,radius*(1.26+4.51*v),radius)
   temp.quaternion.setFromUnitVectors(axis,forward)
   temp.updateMatrix()
   path.setMatrixAt(i,temp.matrix)
   colour.copy(hue).lerp(silver,v*.486).multiplyScalar(1.823+8.636*pulse)
   path.setColorAt(i,colour)
  }
  path.instanceMatrix.needsUpdate=path.instanceColor.needsUpdate=true
 }
}
