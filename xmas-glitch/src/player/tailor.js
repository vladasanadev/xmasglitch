import {scarf} from './winterwear.js'
import * as T from 'three'
import {random,smooth} from '../adventure/math.js'

const tape=new T.Vector3(),col=new T.Color(),rot=new T.Euler()
const q=new T.Quaternion(),mat=new T.Matrix4(),norm=new T.Matrix3(),axis=new T.Vector3()
const ball=new T.SphereGeometry(1,24,16),tube=new T.CylinderGeometry(1,1,2,36)
const button=new T.SphereGeometry(1,12,9)
const hoop=new T.TorusGeometry(1,.049,6,48)
const satin=new T.MeshStandardMaterial({vertexColors:true,roughness:.694})
const brass=new T.MeshStandardMaterial({vertexColors:true,roughness:.296,metalness:.64})
const strandMaterial=new T.MeshStandardMaterial({vertexColors:true,roughness:.531})
const tau=Math.PI*2
const zAxis=new T.Vector3(0,0,1),xAxis=new T.Vector3(1,0,0)
// Model each fitting in millimetres and merge trim which moves as one piece.
export function sewing(parent,material=satin){
 const pos=[],normal=[],tint=[],faces=[]
 const v=(p,n,c,b)=>{
  pos.push(p.x*.001,p.y*.001,p.z*.001)
  normal.push(n.x,n.y,n.z)
  tint.push(c.r*b,c.g*b,c.b*b)
 }
 function dab(geo,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  mat.compose(tape.set(x,y,z),q.setFromEuler(rot.set(rx,ry,rz,'YXZ')),axis.set(w,h,d))
  norm.getNormalMatrix(mat)
  const attr=geo.attributes,offset=pos.length/3
  col.set(c)
  for(let j=0;j<attr.position.count;j++){
   tape.fromBufferAttribute(attr.position,j).applyMatrix4(mat)
   axis.fromBufferAttribute(attr.normal,j).applyMatrix3(norm).normalize()
   v(tape,axis,col,1)
  }
  if(geo.index)for(const j of geo.index.array)faces.push(offset+j)
  else for(let j=0;j<attr.position.count;j++)faces.push(offset+j)
 }
 function lock(c,keys,r=2,div=17,sides=6,aspect=1,taper=1,shine=.15){
  const pts=keys.map(p=>new T.Vector3(...p)),curve=new T.CatmullRomCurve3(pts)
  const n=new T.Vector3(),b=new T.Vector3(),t=new T.Vector3(),p=new T.Vector3()
  const base=pos.length/3
  col.set(c)
  for(let i=0;i<=div;i++){
   const f=i/div
   curve.getPoint(f,p);curve.getTangent(f,t)
   if(i===0||Math.abs(n.dot(t))>.92)n.copy(Math.abs(t.dot(zAxis))>.89?xAxis:zAxis)
   b.crossVectors(t,n).normalize();n.crossVectors(b,t).normalize()
   const w=r*(1-taper*.967*smooth((f-.54)*2.18))
   for(let j=0;j<sides;j++){
    const a=tau*j/sides,s=Math.sin(a),u=Math.cos(a)
    tape.copy(p).addScaledVector(n,w*u*aspect).addScaledVector(b,w*s)
    axis.copy(n).multiplyScalar(u/aspect).addScaledVector(b,s).normalize()
    const brightness=.85+shine*(Math.sin(j*32.947)+Math.sin(i*.695+j*.251))
    v(tape,axis,col,brightness)
    if(i===0)continue
    const j0=base+(i-1)*sides+j,j1=base+(i-1)*sides+(j+1)%sides
    faces.push(j0,j1,j0+sides,j0+sides,j1,j1+sides)
   }
  }
 }
 function finish(){
  if(!pos.length)return
  const geometry=new T.BufferGeometry()
  for(const [name,data] of [['position',pos],['normal',normal],['color',tint]])geometry.setAttribute(name,new T.Float32BufferAttribute(data,3))
  geometry.setIndex(faces)
  const object=new T.Mesh(geometry,material)
  object.receiveShadow=true;object.castShadow=true;object.userData.character=true
  parent.add(object)
  return object
 }
 return {dab,lock,finish}
}

function coif(fiber,id,r,minor){
 const {lock,dab}=fiber
 const palette=[
  [0x562419,0x7c2c17,0x913c21,0xae4528,0x572118],
  [0x413539,0x69535a,0x4c3c35,0x80716b,0x95857e],
  [0x171416,0x382825,0x291e1b,0x100e10],
  [0x241617,0x321b1b,0x210e10,0x482722,0x1f1110],
  [0x766b5e,0x6e665f,0x403a32,0x9f9082]
 ][id]
 const color=()=>palette[Math.floor(r()*palette.length)]
 const short=id===2||id===4
 if(id===3){
  // A bed of short curled strands fills out a hand-tied wrap. Small coils
  // turn towards the hairline, breaking the reflected highlight into threads.
  dab(ball,0x170e0e,0,1703,-34,minor?101:92,minor?99:94,minor?122:114)
  dab(ball,0x201213,0,1791,-72,65,62,73)
  for(let j=0;j<(minor?69:727);j++){
   const f=r()*tau,a=minor?r()*1.91:Math.acos(r()*1.451-.527)
   const wide=j%2===0
   const x=(wide?97:74)*Math.sin(a)*Math.sin(f)
   const y=(wide?1702:1784)+(wide?99:78)*Math.cos(a)
   const z=(wide?-28:-72)+(wide?132:83)*Math.sin(a)*Math.cos(f)
   if(y<1699&&z>39)continue
   const radius=4+r()*9,phase=r()*2,s=wide?1:.69
   const walk=Array.from({length:12},(_,n)=>{
    const u=n*1.046+phase
    return [x+radius*Math.cos(u),y+radius*.76*Math.sin(u)+n*1.63-9,z+s*radius*Math.cos(u+.88)]
   })
   lock(color(),walk,minor?5.7:1.83+r()*2.39,13,5,.721,.473,.21)
   if(!minor&&j%2===1)lock(color(),walk.map(([x,y,z])=>[x+2,y+4,z+3]),.638,13,4,.61,.615)
  }
  if(!minor){
   // The wrapping turns up at the nape. Lay the lower curls along
   // the skull, gradually losing their radius behind the ears.
   for(let j=0;j<369;j++){
    const long=j%3===2
    const phi=j*2.39996,tide=.841*r()
    const a=1.38+.941*tide+.17*Math.sin(phi*5.23)
    const start=1572+24*(1-tide)+8*r()
    const length=74+68*r(),turn=(1+r()*1.176)*(r()<.5?-1:1),d=.95+7*r()
    const path=Array.from({length:15},(_,i)=>{
     const v=i/14,th=phi+turn*i
     const b=phi+.251*v
     const q=long?start+v*length:1702+105*Math.cos(a)+v*72-33
     const h=Math.max(0,(1701-q)/118)
     const fw=.956-.174*smooth((h-.72)*4)
     const rx=(74+23*smooth((q-1592)/85))*fw
     const rz=(83+45*smooth((q-1595)/74))*fw
     const x=(rx+5*r())*Math.sin(b)+d*Math.cos(th)
     return [x,q+d*Math.sin(th),-32-rz*Math.cos(b)+d*Math.sin(th+.746)]
    })
    if(path[0][2]>3)continue
    lock(color(),path,1.144+r()*2.837,18,5,.881,.328,.171)
    lock(color(),path.map(([x,y,z])=>[x*1.033,y-2,z*1.039]),.429+r()*.41,17,3,.833,.683,.18)
   }
  }
  for(let j=0;j<9;j++){
   const arc=Array.from({length:27},(_,i)=>{
    const u=tau*i/26
    return [101*Math.sin(u),1730+j*2.76+29*Math.cos(u+.24),-23+112*Math.cos(u)]
   })
   lock(j%4===0?0xc57846:0x7b4031,arc,3.12,36,5,.658,0)
  }
  for(let j=0;j<(minor?28:131);j++){
   const a=(r()-.5)*2.4,h=r()*13
   const x=83*Math.sin(a),z=6+112*Math.cos(a)
   const y=1689+h-21*Math.abs(Math.sin(a))
   const path=Array.from({length:11},(_,i)=>{
    const theta=i*1.3+h
    return [x+4.67*Math.cos(theta)+i*1.26,y+5*Math.sin(theta)+i*4.537,z-i*.91+4.98*Math.cos(theta+.821)]
   })
   lock(color(),path,.971+r()*2.4,13,5,.85,.73)
  }
  for(let sign of [-1,1])for(let j=0;j<11;j++){
   const x=sign*(61+r()*12)
   const keys=Array.from({length:18},(_,i)=>[x+5*Math.sin(i*2),1702-4*i,76+5*Math.cos(i*2.1)-.89*i])
   lock(color(),keys,1+r()*3,34,5,.76)
  }
  return
 }
 if(short){
  dab(ball,color(),0,1683,-10,84,82,109)
  for(const sign of [-1,1]){
   lock(color(),[[sign*67,1702,43],[sign*76,1662,29],[sign*71,1628,37],[sign*72,1616,27]],12,11,10,1.3,.62)
  }
  if(id===2){
   for(const sign of [-1,1]){
    for(let j=0;j<27;j++){
     const f=r()
     lock(color(),[[sign*f*5,1584-f*4,132],[sign*13,1583-f*6,129],[sign*23,1579-f*6,121],[sign*(24+r()*4),1570-f*6,116]],.6+r()*1.21,8,4,1)
    }
   }
  }
  return
 }
 dab(ball,palette[0],0,1693,-12,83,78,106)
 const cut=id===0?-16:27
 // Layer the parting itself. A broad foundation keeps the hairline closed
 // at grazing angles, finer flyaways separate it from the forehead.
 const weave=minor?24:124
 for(let j=0;j<weave;j++){
  const drift=r(),s=j%2?1:-1
  const a=drift*1.341,u=Math.sin(a),v=Math.cos(a)
  const x=cut+(s*69-cut)*u,h=1693-19*u+9*r()
  const path=[[x,h,124*v+18*u],[x*.951,h+29,121*v+23*u],[x*.943,h+47,99*v+28*u],
   [x*.954,1763-29*u,53*v],[x*.91,1778-45*u,-16],[x*.87,1760-27*u,-68],[x*.79,1726-19*u,-113],[x*.721,1698,-124]]
  lock(color(),path,minor?5.7:j%2?3.71:2.982,15,5,.943,.361)
  if(!minor)lock(color(),path.map(([x,y,z])=>[x+1.45,y+3.38,z+3.86]),.341+r()*.513,15,4,.778,.347)
 }
 if(id===0)for(let j=0;j<(minor?13:55);j++){
  const x=-17+r()*15,y=1685+r()*15
  lock(color(),[[x,1721,116],[x-5,1705,124],[x-3,1699,126],[x+6,y,126],[x+17,y-7,122],[x+29,y-11,122]],1.016+r()*1.473,14,5,.763,.889)
 }
 if(id===1){
  dab(ball,0x4b3d35,0,1696,-109,70,57,51)
  dab(ball,0x382b23,0,1640,-42,82,104,84)
  for(let sign of [-1,1])for(let j=0;j<(minor?16:119);j++){
   const t=j/(minor?16:119),D=8*r()-5
   lock(color(),[[10+sign*34,1754-75*t,63+D],
    [sign*(49+23*t),1753-90*t,52+D],[sign*(63+21*t),1742-97*t,17+D],
    [sign*(67+15*t),1737-119*t,-31+D],[sign*(62+11*t),1732-121*t,-68+D],
    [sign*(34+14*t),1718-73*t,-116+D],[sign*19,1702-49*t,-126+D]],
   minor?4:r()*.862+1.097,12,4,.713,.34,.196)
  }
  for(let j=0;j<(minor?10:99);j++){
   const f=tau*r(),d=r()*19
   const path=Array.from({length:11},(_,i)=>{
    const a=f+i*.361
    return [(53+d)*Math.cos(a),1696+(42+d)*Math.sin(a),-89-i*6-d*.33]
   })
   lock(color(),path,1+r()*2.4,14,5,.784,.577)
  }
 }
 for(const sign of [-1,1]){
  const count=minor?9:28
  for(let j=0;j<count;j++){
   const f=j/count,u=r(),x0=id===0?-16:27
   const wide=12*r()
   const line=[
    [x0-5+u*11,1684+f*49,111-f*36],
    [x0*.566+sign*(26+r()*6),1689+f*47,121-f*38],
    [sign*(43+f*9),1683+f*41,111-f*26],
    [sign*(62+f*6),1667+f*32,91-f*40],
    [sign*(69+7*f),1648+28*f,67-wide-27*f],
    [sign*(67+7*u),1623+24*f,42-34*f],
    [sign*(61+12*u),1586+f*36,13-18*f]
   ]
   if(id===1)for(let i=1;i<4;i++)line[i][1]+=6
   lock(color(),line,4.1+r()*5.5,minor?9:18,minor?5:8,.66,.56)
   if(!minor){
    for(let k=0;k<3;k++){
     const offset=r()*6+3
     const thread=line.map(([x,y,z],i)=>[x+r()*1.9-1,y+i*.33+r()*1.9,z+offset])
     lock(color(),thread,.39+r()*.517,18,4,.81)
    }
   }
  }
  for(let j=0;j<(minor?3:20);j++){
   const x=sign*(56+r()*8),s=r()*8
   const curl=[[x*.43,1701+r()*18,105],[x*.93,1682+s,119-s],[x,1659+s,105+s],[x*.91,1635+s,92+s],[x*1.12,1616+s,84],[x*.97,1579+r()*19,79+s]]
   if(id===1)curl.splice(4)
   lock(color(),curl,(j<2?2.91:.36)+r()*.765,19,4,.54)
  }
 }
}

function porter(w,f){
 const ink=0x121723,coal=0x16141a,ruby=0x671821,gold=0xd6a44c
 w.dab(ball,ink,0,1724,-5,114,48,139,-.113)
 w.dab(tube,ink,0,1703,6,91,24,119,.026)
 w.dab(tube,ruby,0,1695,6,91.6,10,119.5,.026)
 w.dab(ball,coal,0,1676,103,93,7,69,.119)
 w.dab(ball,coal,0,1679,110,91,6,61,.115)
 w.dab(ball,ink,0,1745,6,113,14,141,-.122)
 f.dab(button,gold,0,1718,135,16,16,5)
 f.dab(button,0x2a1c1c,0,1718,139,13,13,4)
 f.dab(button,gold,0,1718,142,9,9,2)
 for(const i of [-1,1])for(let k=0;k<3;k++)f.dab(button,gold,i*(22+k*1.6),1715+k*4,129,11+k*2,1.4,3,0,i*.21,i*.13)
 for(let i=0;i<2;i++){
  const points=Array.from({length:17},(_,j)=>{
   const a=-1.5+.1875*j
   return [93*Math.sin(a),1685+3*i+.8*Math.cos(a*16+i*Math.PI),6+122*Math.cos(a)]
  })
  f.lock(gold,points,1.8,48,6,1,0)
 }
}
function glasses(f,y){
 for(const sign of [-1,1]){
  const x=sign*30
  f.dab(hoop,0xcd9b61,x,y,121.5,21,17.8,19,0,sign*.156,0)
  f.lock(0x916136,[[sign*50,y+2,118],[sign*63,y+4,111],[sign*74,y+4,64],[sign*77,y,17],[sign*75,y-12,5]],1.14,17,6,1,.16)
  f.dab(button,0xb67c4a,sign*52,y+2,118,2.8,2.4,1.5)
 }
 f.lock(0xe1b577,[[-10,y+2,124],[0,y+6,130],[10,y+2,124]],1.231,12,6,1,0)
}
export function dressHead(skull,id,seed,principal){
 const r=random(seed*23311+4288)
 const fibers=sewing(skull,strandMaterial),trim=sewing(skull,brass),w=sewing(skull)
 if(id>1||!principal)coif(fibers,id,r,!principal)
 if(id===1&&principal)glasses(trim,1635)
 if(id===2&&principal)porter(w,trim)
 if(id===3)for(const sign of [-1,1]){
  trim.dab(hoop,0xeec079,sign*77,1595,9,11,18,21,-.131,-sign*.45)
  trim.dab(button,0xeec079,sign*77,1611,11,3,5,3)
 }
 if(principal||id>0){
  const color=[0x86564c,0xaa7855,0x6b422c,0x6f402d,0x995c3c][id]
  w.dab(principal?ball:button,color,0,1517,6,59,111,62,.147)
  if(principal)w.dab(tube,color,0,1526,12,49,56,54,.182)
 }
 const hair=fibers.finish()
 if(hair&&principal)hair.userData.castDetail=true
 w.finish();trim.finish()
}

export function collar(torso,id,minor=false,seed=0){
 scarf(torso,id,minor,seed,sewing,sewing(torso,brass),button)
}
