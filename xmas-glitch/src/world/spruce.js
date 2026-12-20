import * as T from 'three'
import {random,TAU,clamp} from '../adventure/math.js'

// A bough is a brush of crooked green shoots. The needles have three sides,
// a dark heel and a pinched tip. No texture, cutout, billboard or sprite.
function spray(level,distant=false,reflected=false){
 const r=random(4091),variety=random(227)
 const xyz=[],rgb=[],indices=[],normal=[]
 const v=()=>new T.Vector3(),T1=v(),T2=v(),N=v(),D=v(),S=v(),Y=new T.Vector3(0,1,0),Z=new T.Vector3(0,0,1)
 const color=new T.Color()
 function vertex(p,n,c,g){
  xyz.push(p.x,p.y,p.z)
  normal.push(n.x,n.y,n.z);rgb.push(c.r*g,c.g*g,c.b*g)
 }
 function shoot(A,B,R,hue,brightness,stem=false){
  D.subVectors(B,A).normalize()
  T1.crossVectors(D,Math.abs(D.y)>.96?Z:Y).normalize()
  T2.crossVectors(D,T1)
  color.set(hue)
  const start=xyz.length/3,n=3
  const phase=variety()*1.9
  for(let i=0;i<n;i++){
   const a=i*TAU/n+phase
   N.copy(T1).multiplyScalar(Math.cos(a)).addScaledVector(T2,Math.sin(a))
   S.copy(A).addScaledVector(N,R)
   vertex(S,N,color,brightness*.57)
  }
  if(stem){
   for(let i=0;i<n;i++){
    const a=i*TAU/n+phase
    N.copy(T1).multiplyScalar(Math.cos(a)).addScaledVector(T2,Math.sin(a))
    S.copy(B).addScaledVector(N,R*.47)
    vertex(S,N,color,brightness)
   }
   for(let i=0;i<n;i++){
    const x=start+i,z=start+(i+1)%n
    indices.push(x,z,x+n,z,z+n,x+n)
   }
  }else{
   vertex(B,D,color,brightness*1.21)
   for(let i=0;i<n;i++)indices.push(start+i,start+(i+1)%n,start+n)
   indices.push(start,start+2,start+1)
  }
 }
 function node(t){return new T.Vector3(t,-.071*Math.sin(t*3.836)+.049*t*t,Math.sin(t*4.89)*.029)}
 const count=reflected?5:distant?6:[9,14,17][level],foliage=reflected?0:distant?1:[2,6,16][level]
 const steps=reflected?1:distant?2:4
 for(let j=0;j<steps;j++)shoot(node(j/steps),node((j+1)/steps),.0171-j*.00291,0x694531,.57,true)
 for(let j=0;j<=count;j++){
  const t=(j+.62)/count,hand=j%2?1:-1
  const p=node(t*.943)
  const w=(1.276-.717*t)*(.886+r()*.29)
  const dir=new T.Vector3(w*(.126+r()*.108),w*(.031+r()*.087),hand*w*(.145+r()*.117))
  if(j!==count)shoot(p,p.clone().add(dir),level===2?.011:level===1?.021:reflected?.126:distant?.082:.052,0x16442d,.78,!distant)
  else dir.set(.183,.067,-.011)
  const g=.76+.39*r()
  for(let i=0;i<foliage;i++){
   const b=distant?.473:(i+.07+variety()*.26)/foliage
   const a=variety()*1.36+i*2.4
   const start=p.clone().addScaledVector(dir,b)
   const extend=(level===0?.119:level===1?.093:.069)*(.83+variety()*.59)
   const end=start.clone().addScaledVector(dir,.148+.179*variety())
   end.x+=extend*(Math.cos(a)*.94+.29)
   end.z-=extend*(Math.cos(a)*hand*.63-.26*hand)
   end.y+=extend*(Math.sin(a)*.93+.317)
   const width=(distant?.078:level===0?.043:level===1?.022:.0086)*(.56+variety()*.56)
   const c=variety()>.92?0x657c39:variety()>.52?0x397048:variety()>.58?0x144833:0x245137
   shoot(start,end,width,c,g*(.629+.34*b+.17*t))
  }
 }
 const geo=new T.BufferGeometry()
 const set=(k,a)=>geo.setAttribute(k,new T.Float32BufferAttribute(a,3))
 set('position',xyz);set('normal',normal);set('branchTint',rgb);geo.setIndex(indices)
 geo.computeBoundingSphere()
 return geo
}
export const needleLevels=[0,1,2].map(i=>spray(i))
needleLevels.push(spray(0,true),spray(0,true,true))
export function conifer(f,x,y,z,h,settings){
 const {decorated,detail}=settings,k=f.k,r=f.rng
 const breadth=h*(detail?.252:.242)
 const layers=detail?26:Math.max(8,Math.round(2.59*h))
 let yaw=.3
 for(let j=0;j<layers;j++){
  const t=j/layers
  const offset=(r()-.44)*.071
  const Y=y+h*(.182+.794*t+offset*.38)
  const R=breadth*(1-t)**.751
  const n=detail?Math.round(13-6*t):7
  yaw+=.461+r()*.644
  for(let i=0;i<n;i++){
   const a=yaw+(i+r()*.464)*TAU/n
   const reach=(.929+r()*.208)*R,px=Math.cos(a),pz=-Math.sin(a)
   const height=Y+h/layers*(r()-.44)*.644
   const slope=-.071+t*.389+r()*.178
   const sag=reach*(.168+.13*(1.-t)+r()*.067)
   const sway=(r()-.5)*.32
   function at(t){
    const step=t*reach
    const aside=sway*Math.sin(t*3.811)*reach
    return [x+px*step-pz*aside,height+slope*step-Math.sin(Math.PI*t*.89)*sag,z+pz*step+px*aside]
   }
   if(reach>.84){
    for(let e=0;e<3;e++){
     const A=at(e*.31),B=at((e+1)*.31)
     k.line(settings.bark,...A,...B,reach*.0164*(1.387-e*.407))
    }
   }
   const sprays=detail?Math.round(3.127*reach)+3:2+Math.round(reach*1.84)
   const lighted=decorated&&r()>.754
   for(let b=0;b<sprays;b++){
    const along=.073+b*.737/sprays
    const point=at(along)
    const sign=b%2?1:-1
    const u=.856+(.707-along)*.35
    const len=Math.min(reach*(1.22-along),.883+.118*r())*u*(.871+r()*.298)
    const yaw=a+sign*(.472+.674*r()-.278*along)
    const slopeY=(along-.566)*.586+t*.337+.385*r()-.184
    const hue=lighted?0xffc988:r()>.4?0x95c0bc:0xe8f1d7
    f.sprig(...point,len,(r()-.5)*1.236,yaw,slopeY,hue,(.468+.476*along)*(.688+.641*r()),detail&&j<12?1:0)
   }
   const tip=at(.804)
   f.sprig(...tip,reach*.291,r()*.461,a+.181,slope+.17,0xd6ecd2,.918,detail&&j<12?1:0)
   if(!decorated)continue
   const [bx,by,bz]=at(.961)
   if(detail||r()>.48)settings.ornament(bx,by,bz,a,j,i,t,lighted)
  }
 }
 for(let i=0;i<12;i++)f.sprig(x,y+h*(.906+i*.0029),z,h*(.054+r()*.042),r(),i*2.46,.163+1.38*r(),0x93c4c9,.84)
}
