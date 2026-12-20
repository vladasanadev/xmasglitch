import * as T from 'three'
import {tau} from './finishes.js'

// Station profiles for the cars on the last postal round. Orient +Z towards
// the radiator and +Y up. Sweep continuously changing superellipse sections
// rather than stretching a rounded cube into every panel.
export const power=(x,n)=>Math.sign(x)*Math.pow(Math.abs(x)<1e-8?0:Math.abs(x),n)
export function coachwork(stations,n=40,round=.46){
 const pos=[],uv=[],index=[]
 for(let j=0;j<stations.length;j++){
  const [z,width,base,top,exp=round,x=0]=stations[j]
  const y=(base+top)*.5,h=(top-base)*.5,start=j*n
  for(let i=0;i<n;i++){
   const a=i*tau/n,X=power(Math.cos(a),exp),Y=power(Math.sin(a),exp)
   pos.push(x+width*X,y+h*Y,z);uv.push(i/n,z)
   if(j>0){
    const a=start-n+i,b=start-n+(i+1)%n
    index.push(a,b,a+n,b,b+n,a+n)
   }
  }
  if(j===0||j===stations.length-1)for(let i=1;i<n-1;i++)j?index.push(start,start+i,start+i+1):index.push(0,i+1,i)
 }
 const g=new T.BufferGeometry()
 g.setIndex(index);g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.computeVertexNormals();return g
}
