import * as T from 'three'
import {clamp,smooth,random,TAU} from '../adventure/math.js'

// Shape, timing and centre come directly from the attack simulation. The
// outside circle is the damage radius. The inside hoop measures time.
const rim=new T.TorusGeometry(1,.008,6,87)
const marker=new T.BoxGeometry(1,1,1)
const needle=new T.OctahedronGeometry(.5)
const tube=new T.CylinderGeometry(.55,.4,1,5)
const spark=(color)=>new T.MeshBasicMaterial({color,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
const crimson=new T.Color(0xff2612),winter=new T.Color(0xffb445),aqua=new T.Color(0x36faff)
const from=new T.Vector3(),to=new T.Vector3(),delta=new T.Vector3(),up=new T.Vector3(0,1,0)
const R=new T.Quaternion(),M=new T.Matrix4(),S=new T.Vector3()
function mesh(root,shape,mat,count=0){
 const m=count?new T.InstancedMesh(shape,mat,count):new T.Mesh(shape,mat)
 root.add(m);m.frustumCulled=false
 return m
}
function instance(obj,i,x,y,z,w,h,d,a=0){
 R.setFromAxisAngle(up,a)
 obj.setMatrixAt(i,M.compose(delta.set(x,y,z),R,S.set(w,h,d)))
}
function line(obj,i,P,Q,d){
 delta.subVectors(Q,P)
 const len=delta.length()
 S.set(d,len,d)
 R.setFromUnitVectors(up,delta.normalize())
 delta.addVectors(P,Q).multiplyScalar(.5)
 obj.setMatrixAt(i,M.compose(delta,R,S))
}
function zone(scene,index){
 const root=new T.Group()
 scene.add(root)
 const surface=spark(0xffffff),vol=spark(0xffffff)
 const outer=mesh(root,rim,surface),inner=mesh(root,rim,surface)
 const ticks=mesh(root,marker,surface,26)
 const bars=mesh(root,needle,vol,29)
 const arc=mesh(root,tube,vol,24)
 const rng=random(316+index)
 const offsets=Array.from({length:29},()=>[rng(),rng(),rng(),rng()])
 const aim=new T.Vector3()
 const p=new T.Vector3()
 const keeper=index===2
 let hit=1,locked=false,eclipsed=false,rad=2.59
 outer.rotation.x=inner.rotation.x=Math.PI/2
 for(let j=0;j<ticks.count;j++){
  const a=j*TAU/ticks.count
  instance(ticks,j,Math.sin(a)*.955,.022,Math.cos(a)*.955,.022,.026,j%2?.074:.111,a)
 }
 function draw(g,dt,reduced){
  const a=keeper?g.boss:g.hounds[index]
  const breach=!keeper&&a?.phase==='breach'&&a.next?.realm===g.world
  const strike=keeper?a?.lock:a?.phase==='strike'&&a.realm===g.world
  const show=breach||strike
  if(!strike&&locked)hit=0
  else hit+=dt
  locked=!!strike
  root.visible=!!(show||hit<.631)&&g.z< -39
  if(!root.visible)return null
  const t=breach?clamp(a.t/.931):strike?clamp(a.t/(keeper?a.strike:g.assist?1.06:.62)):1
  if(show){
   const site=breach?a.next:a.aim
   aim.set(site.x,6.061,site.z)
   rad=breach?.754:keeper?2.59:1.82
   eclipsed=strike&&a.convert
  }
  root.position.copy(aim)
  const impact=smooth(hit/.623)
  const tone=eclipsed?aqua:breach?winter:crimson
  const scale=show?rad:rad*(.198+1.19*impact)
  const gain=show?1.483+t*.917:3.526*(1.-impact)
  surface.color.copy(tone).multiplyScalar(gain)
  outer.scale.setScalar(scale);outer.position.y=.016
  ticks.scale.setScalar(scale);ticks.rotation.y=reduced?0:g.age*.803
  inner.scale.setScalar(show?(.121+.864*(1.-t))*scale:scale*.89)
  inner.position.y=.041+(breach?t*2.173:.066)
  vol.color.copy(tone).multiplyScalar(gain*1.276)
  const age=g.age*(reduced?.264:1)
  const fade=show?.23+.772*smooth(t):1.-impact
  for(let j=0;j<offsets.length;j++){
   const [a,u,v,w]=offsets[j]
   const h=(v+(1.+w)*age)%1
   const q=a*TAU+.321*age
   const r=(show?rad*(1.-h*(breach?.86:.14)):scale*(.81+w*.37))
   const y=show?h*(breach?2.18:.667):Math.sin(Math.min(1,hit*(1.57+u))*Math.PI)*(.58+w)
   const size=(.017+.041*u)*fade
   instance(bars,j,Math.sin(q)*r,y,Math.cos(q)*r,size,size*(3+v*6),size)
  }
  bars.instanceMatrix.needsUpdate=true
  arc.visible=!!strike&&!breach
  if(arc.visible){
   // A pulsing tether from the moving chest to the last marked position.
   from.set(a.x-aim.x,keeper?3.896:2.13,a.z-aim.z)
   p.copy(from)
   const force=(1.-t)*.172+.062
   for(let j=0;j<arc.count;j++){
    const u=(j+1)/arc.count,fall=Math.sin(u*Math.PI)
    const turn=TAU*(u*3.17+age*1.617)
    to.copy(p).multiplyScalar(1.-u)
    to.x+=Math.cos(turn)*fall*force
    to.y+=fall*(.184+force*Math.sin(turn))+.112*u
    to.z+=force*fall*Math.sin(turn*.787)
    const width=.008+smooth((t-.679)/.289)*.043
    line(arc,j,from,to,width)
    from.copy(to)
   }
   arc.instanceMatrix.needsUpdate=true
  }
  return {P:aim,C:tone,gain:show?2.627+4.337*t:17.87*(1.-impact),shock:show?0:1.-smooth(hit/.289)}
 }
 return draw
}
export class Threat{
 constructor(scene){
  this.draw=[0,1,2].map(j=>zone(scene,j))
  this.burst=null
 }
 update(g,dt,reduced){
  this.burst=null
  for(const run of this.draw){
   const flash=run(g,dt,reduced)
   if(flash)this.burst=flash
  }
  return this.burst?.shock||0
 }
 lights(field){
  if(!this.burst)return
  const {P,C,gain}=this.burst
  const {uLights,uFlux}=field.uniforms
  uLights.value[0].set(P.x,P.y+.916,P.z,1/21.6)
  uFlux.value[0].set(C.r,C.g,C.b).multiplyScalar(gain)
 }
}
