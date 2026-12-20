import {media} from '../media.js'
import * as T from 'three'
import {timberline} from './timberline.js'

// Decompress once. Both realities, the road reflections and photo mode
// see the same hills, with the same parallax and horizon.
const scale=.143
export async function loadAlps(){
 const response=await fetch(media('objects/alps.vol'))
 if(!response.ok)throw Error('Missing alpine elevations')
 const data=await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 const cfg=new DataView(data),n=cfg.getUint32(0,true),count=cfg.getUint32(4,true)
 const step=cfg.getFloat32(8,true)*scale,zero=cfg.getFloat32(12,true)
 if(!count||n*n*4+16!==data.byteLength||(n-1)%count)throw Error('Invalid alpine survey')
 const raw=new Uint8Array(data,16)
 const position=new T.BufferAttribute(new Float32Array(n*n*3),3)
 const light=new T.BufferAttribute(new Uint8Array(n*n*3),3,true)
 const xy=position.array
 for(let j=0;j<n;j++){
  let h=0
  for(let i=0;i<n;i++){
   const k=j*n+i,mask=raw[k*4+3]
   h+=cfg.getInt16(k*4+16,true)
   position.setXYZ(k,(i-(n-1)*.5)*step,(h*.25-zero)*scale,(j-(n-1)*.5)*step-149)
   light.array[3*k]=raw[k*4+2]
   light.array[3*k+1]=(mask&15)*17;light.array[3*k+2]=(mask>>4)*17
  }
 }
 const normal=new T.BufferAttribute(new Int16Array(n*n*3),3,true)
 const N=new T.Vector3()
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const k=3*(j*n+i)+1,x=xy[i?k-3:k]-xy[i<n-1?k+3:k]
  const z=xy[j?k-3*n:k]-xy[j<n-1?k+3*n:k]
  N.set(x,2*step,z).normalize()
  normal.setXYZ(j*n+i,N.x,N.y,N.z)
 }
 const scenery=[]
 for(let z=0;z<n-1;z+=count)for(let x=0;x<n-1;x+=count){
  const box=new T.Box3()
  const v=new T.Vector3()
  for(let j=0;j<=count;j+=2)for(let i=0;i<=count;i+=2)box.expandByPoint(v.fromBufferAttribute(position,(z+j)*n+x+i))
  box.expandByScalar(12)
  const levels=[1,2,4].map(skip=>{
   const indices=new Uint32Array(6*(count/skip)**2)
   let f=0
   for(let j=0;j<count;j+=skip)for(let i=0;i<count;i+=skip){
    const a=(z+j)*n+x+i,b=a+skip,c=a+n*skip,d=c+skip
    // Split each saddle on the diagonal with less height variation.
    const ad=Math.abs(xy[a*3+1]-xy[d*3+1]),bc=Math.abs(xy[b*3+1]-xy[c*3+1])
    indices[f++]=a;indices[f++]=c;indices[f++]=ad<bc?d:b
    indices[f++]=ad<bc?a:b;indices[f++]=ad<bc?d:c;indices[f++]=ad<bc?b:d
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',position);g.setAttribute('normal',normal);g.setAttribute('survey',light)
   g.setIndex(new T.BufferAttribute(indices,1))
   g.boundingBox=box
   g.boundingSphere=box.getBoundingSphere(new T.Sphere())
   return g
  })
  scenery.push(levels)
 }
 // Sample the relief for the upper villages and their tree line.
 scenery.sample=(x,z)=>{
  const sx=x/step+(n-1)*.5,sz=(z+149)/step+(n-1)*.5
  const k=Math.floor(sx)+n*Math.floor(sz)
  const a=sx%1,b=sz%1
  const y=(position.getY(k)*(1-a)+position.getY(k+1)*a)*(1-b)+(position.getY(k+n)*(1-a)+position.getY(k+n+1)*a)*b
  return [y,normal.getY(k),normal.getX(k),normal.getZ(k)]
 }
 return scenery
}

export function mountains(city){
 if(!city.assets.range)return
 const rock=new T.ShaderMaterial({
  name:'Shenzhen · north faces',uniforms:city.field.uniforms,
  vertexShader:`
   attribute vec3 survey;
   varying vec3 N,exposure,point;
   void main(){
    N=normal;exposure=survey;point=position;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   varying vec3 N,exposure,point;
   uniform vec3 uSun;
   uniform float uTime,uRealm;
   uniform highp sampler2DArray uColor,uNormal;
   float hash(vec2 p){
    vec3 v=fract(p.xyx*vec3(.1031,.103,.0973));
    v+=dot(v,v.yzx+33.33);return fract((v.x+v.y)*v.z);
   }
   float noise(vec2 p){
    vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
   }
   float crag(vec2 p){
    float a=noise(p);
    mat2 r=mat2(1.818,.923,-.923,1.818);
    p=r*p+vec2(17.38,1.47);
    float b=noise(p);
    float c=noise(r*p);
    return .57*a+.29*b+.14*c;
   }
   void main(){
    vec3 n=normalize(N);
    vec3 ray=point-cameraPosition;
    float d=length(ray);ray/=d;
    float h=point.y;
    float height=1307.+h/.143;
    float sunPath=mix(exposure.g,exposure.b,uRealm);
    float sky=exposure.r;
    // Erosion exposes layers of dark schist. Orient the fine detail down
    // each face, then merge it with the directions in the survey.
    vec2 cliff=vec2(dot(point.xz,vec2(.716,.575)),point.y);
    vec2 warp=vec2(crag(point.xz*.071),crag(cliff*.082+57.));
    float stratum=crag((cliff+point.z*vec2(-.112,.335))*vec2(.086,.22)+warp*1.13);
    float cracks=crag(point.xz*.321+vec2(warp.x*.523,h*.051));
    vec2 plate=vec2(dot(point.xz,vec2(.821,.597))+h*.16,h-.18*point.x)*.087;
    vec3 grade=texture(uNormal,vec3(plate,6.)).rgb-.5;
    float deposit=texture(uColor,vec3((point.xz+cliff*.41)*.071,0.)).r;
    vec3 face=normalize(cross(dFdx(point),dFdy(point)));
    n=normalize(mix(n,face,.273)+vec3(grade.x,grade.y,grade.x*.706)*.492);
    float steep=n.y+(stratum-.5)*.34+(warp.x-.5)*.294+(cracks-.5)*.37;
    float snow=smoothstep(.631,.786,steep+.382*smoothstep(2090.,3613.,height));
    float frost=smoothstep(1641.,2731.,height+.162e3*(warp.y-.5));
    float tree=1.-smoothstep(1664.,2061.,height+(cracks-.5)*352.);
    tree*=smoothstep(.391,.693,n.y)*(1.-smoothstep(.844,.946,warp.y));
    float ice=snow*mix(.461,1.,frost)*(1.-.893*tree);
    float detail=.65+.287*stratum+.263*cracks;
    float direct=smoothstep(.14,.92,sunPath)*clamp(dot(uSun,n)+.027,0.,1.);
    float cut=max(0.,dot(n,normalize(vec3(-.766,.28,.287))));
    float crest=smoothstep(2347.,3531.,height+321.*(warp.x-.61));
    float wind=crag(point.xz*.008+uTime*vec2(.017,.001));
    float plume=smoothstep(.35,.901,wind);
    vec3 winter=mix(vec3(.011,.023,.041)*detail,vec3(.159,.248,.419)*(.75+.55*deposit),ice);
    winter=mix(winter,vec3(.006,.023,.031)*detail,tree*(1.-snow*.45));
    winter*=sky*(.155+.597*n.y+.121*cut);
    winter+=vec3(.746,.804,.882)*mix(.164,1.,ice)*direct*detail*(.41+.59*crest);
    winter+=vec3(1.05,.482,.268)*cut*crest*(.126+.616*ice)*detail*sky;
    vec3 cyber=vec3(.016,.022,.039)*(.37+n.y)*sky+vec3(.012,.053,.087)*ice*sky;
    cyber+=vec3(1.387,.397,.093)*direct*detail*(.49+.514*crest);
    cyber+=vec3(.302,.069,.012)*cut*sky*crest*.343;
    vec3 slope=mix(winter,cyber,uRealm);
    float axial=pow(max(0.,dot(uSun,ray)),5.);
    // A low rolling inversion. The higher peaks rise out of the mist.
    float depth=exp(-max(0.,d-39.)*mix(.00119,.00169,uRealm));
    float layer=exp(-abs(h-21.-(wind-.5)*45.)*.039);
    float curtain=exp(-abs(h-106.-(plume-.5)*76.)*.049)*smoothstep(.41,.81,wind);
    vec3 diffuse=mix(vec3(.069,.144,.234),vec3(.163,.087,.069),uRealm);
    vec3 light=mix(vec3(.203,.291,.409),vec3(1.318,.309,.044),uRealm);
    vec3 air=mix(diffuse,light,axial*.782+.171*plume);
    float fog=clamp((1.-depth)*(.756-.373*crest)+.389*layer+.357*curtain,0.,.932);
    vec3 col=mix(slope,air,fog);
    col+=sky*(.101+.841*axial)*mix(vec3(.099,.169,.284),vec3(1.44,.293,.051),uRealm)*curtain;
    gl_FragColor=vec4(col,1.);
   }`
 })
 const range=[]
 for(const pair of city.assets.range){
  const o=new T.Mesh(pair[0],rock)
  o.name='Bernese Oberland'
  o.userData.relief=pair[2]
  o.userData.reliefLevels=pair;range.push(o)
  o.renderOrder=4
  city.root.add(o)
 }
 const shoulder=timberline(city)
 let last=-1
 city.updateRange=(g,camera,compact,phase,blur=0)=>{
  const tight=camera.fov<39,hidden=g.y<2.71&&g.z> -17&&g.z<18
  const level=phase<.863||compact&&!tight||blur>5?2:hidden&&!tight||blur>2?1:0
  if(level!==last){
   for(const o of range)o.geometry=o.userData.reliefLevels[level]
   last=level
  }
  shoulder.visible=!hidden&&phase>.674
 }
}
