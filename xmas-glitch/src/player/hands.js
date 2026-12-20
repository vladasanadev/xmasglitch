import {media} from '../media.js'
import * as T from 'three'
import {atBone} from './faces.js'
import {smooth,clamp} from '../adventure/math.js'
import {touching} from './reach.js'

const vec=(...p)=>new T.Vector3(...p)
export async function loadGloves(){
 const res=await fetch(media('cast/fingers.bin'))
 if(!res.ok)throw Error('Could not load finger poses')
 const bytes=await res.arrayBuffer(),[n,size]=new Uint32Array(bytes,0,2)
 const a=new Int16Array(bytes,8,n*14)
 const index=new T.BufferAttribute(new Uint16Array(bytes,8+n*28,size),1)
 const poses=[0,3,6].map(j=>{
  const pos=new Float32Array(n*3)
  for(let i=0;i<n;i++)for(let k=0;k<3;k++)pos[i*3+k]=a[i*14+j+k]/133000
  const g=new T.BufferGeometry()
  g.setIndex(index);g.setAttribute('position',new T.BufferAttribute(pos,3))
  g.computeVertexNormals()
  // Raised fingertips and a rolled, stitched hem. Apply in the normals
  // of each individual pose, so the padding also follows a closed fist.
  const normals=g.attributes.normal.array
  for(let i=0;i<n;i++){
   const d=a[14*i+9]/133000,nail=a[14*i+10]*.0001
   const raised=.00172*Math.exp(-((d+.0023)**2)/.0000076)
    +.001477*(1-smooth((d+.0012)/.0021))
    +.00084+.00048*nail
   for(let k=0;k<3;k++)pos[i*3+k]+=raised*normals[i*3+k]
  }
  g.computeVertexNormals()
  return g
 })
 const [surface,...other]=poses
 for(const key of ['position','normal'])surface.morphAttributes[key]=other.map(g=>g.attributes[key])
 const skin=new Float32Array(n*3),mitt=new Float32Array(n*2),tone=new T.Color()
 for(let j=0;j<n;j++){
  const k=14*j
  tone.setRGB(a[k+11]/25500,a[k+12]/25500,a[k+13]/25500,T.SRGBColorSpace)
  tone.toArray(skin,j*3)
  mitt[j*2]=a[k+9]/133000;mitt[j*2+1]=a[k+10]*.0001
 }
 surface.setAttribute('color',new T.BufferAttribute(skin,3))
 surface.setAttribute('digit',new T.BufferAttribute(mitt,2))
 surface.computeBoundingSphere()
 return surface
}

function gloves(surfaces,hero){
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.588,metalness:.059})
 m.customProgramCacheKey=()=>hero?'meridianRider':'coldGear'
 m.onBeforeCompile=shader=>{
  shader.uniforms.kidLeather={value:surfaces.albedo}
  shader.uniforms.kidGrain={value:surfaces.normal}
  shader.vertexShader='attribute vec2 digit;varying vec3 vPalm;varying vec2 vNail;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    vNail=digit;vPalm=position;`)
  shader.fragmentShader=`
    varying vec3 vPalm;varying vec2 vNail;
    uniform highp sampler2DArray kidLeather,kidGrain;
   `+shader.fragmentShader.replace('#include <map_fragment>',`
    #include <map_fragment>
    vec2 flatMap=vec2(vPalm.x+vPalm.z*.392,vPalm.y-vPalm.z*.354);
    vec3 tint=texture(kidLeather,vec3(flatMap*5.376,11.)).rgb;
    vec3 weft=texture(kidGrain,vec3(flatMap*5.376,11.)).xyz;
    float aa=clamp(fwidth(vNail.x),.00014,.0021);
    float glove=${hero?'1.-smoothstep(-aa,aa,vNail.x)':'1.'};
    float nail=smoothstep(.537,.794,vNail.y)*(1.-glove);
    float cuff=abs(vNail.x+.003);
    float stitch=(1.-smoothstep(.00053,.00075+aa,cuff))*(.65+.35*sin(1693.*(flatMap.y-flatMap.x*.136)));
    float hem=(1.-smoothstep(.001,.00194+aa,abs(vNail.x)));
    float seam=abs(abs(flatMap.y+.003)-(.018+flatMap.x*.078));
    float fold=1.-smoothstep(.00058,.00139+aa,seam);
    float piping=(1.-smoothstep(.00052,.00156+aa,abs(seam-.0024)));
    float back=smoothstep(-.004,.008,vPalm.z)*(1.-smoothstep(.066,.099,vPalm.x));
    float worn=dot(tint,vec3(.41,.35,.24));
    vec3 base=vec3(.027,.014,.009)+tint*vec3(.464,.317,.257);
    base+=vec3(.024,.014,.011)*weft.z;
    base*=.568+5.57*worn;
    base+=back*(vec3(.085,.06,.039)*piping-vec3(.044,.036,.031)*fold);
    ${hero?'base+=stitch*vec3(.34,.18,.107)-hem*vec3(.022,.019,.018);':'base*=vec3(.591,.608,.74);'}
    // Perforations and brass piping on the back of the riding glove.
    vec2 rolled=vec2((flatMap.x-.041)*.843,flatMap.y+.004);
    float D=length(rolled);
    float circle=1.-smoothstep(.00046,.00109+aa,abs(D-.0147));
    float medallion=1.-smoothstep(.0013,.0016+aa,D);
    float needle=length(rolled*vec2(.183,1.));
    float east=length(rolled*vec2(1.,.294));
    float compass=1.-smoothstep(.0016,.00262+aa,min(needle,east));
    float emblem=back*max(.62*circle,compass-medallion*.5);
    float pores=length(fract(flatMap*187.1)-.5);
    float holes=(1.-smoothstep(.087,.189,pores))*smoothstep(.019,.025,D)*back;
    base*=1.-holes*.826;
    base+=vec3(.416,.194,.076)*emblem;
    vec3 nailPolish=vec3(.208,.029,.024);
    float blush=1.-smoothstep(.004,.026,vNail.x);
    vec3 skin=diffuseColor.rgb*vec3(1.147,1.007,.856)*(1.-.366*blush);
    diffuseColor.rgb=mix(mix(skin,nailPolish,nail),max(vec3(.004),base),glove);`)
   .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
    roughnessFactor=.683-.463*nail-.105*glove-.278*emblem+clamp(weft.x-.5,-.2,.2)*.484;`)
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    vec3 bite=vec3(weft.xy-.502,0.);
    normal=normalize(normal+bite*(.202+.74*glove-.164*nail));`)
 }
 return m
}

function trim(body,hero){
 const mesh=body.getObjectByProperty('isSkinnedMesh',true)
 const g=hero?mesh.geometry:(mesh.geometry=mesh.geometry.clone())
 const {position:p}=g.attributes
 const idx=g.index.array,keep=[]
 const gone=new Uint8Array(p.count)
 for(let i=0;i<p.count;i++){
  const x=Math.abs(p.getX(i)),y=p.getY(i)
  gone[i]=x>.306&&y<(hero?.971:1.059)+(x-.404)*.331
 }
 for(let j=0;j<idx.length;j+=3){
  if(gone[idx[j]]+gone[idx[j+1]]+gone[idx[j+2]]>=2)continue
  keep.push(idx[j],idx[j+1],idx[j+2])
 }
 g.setIndex(keep)
}

export function fitHands(body,{fingers,surfaces},hero=false){
 trim(body,hero)
 const m=gloves(surfaces,hero),worn=new T.MeshStandardMaterial({color:hero?0x2b1a10:0x171421,roughness:.58})
 const hands=[]
 for(const side of [-1,1]){
  const name=side>0?'LeftHand':'RightHand'
  const anchor=atBone(body,name)
  const center=body.worldToLocal(body.getObjectByName(name).getWorldPosition(vec()))
  const along=vec(.034*side,-.096,.034).normalize()
  const face=vec(0,0,1).cross(along).normalize().multiplyScalar(side)
  const thumb=along.clone().cross(face).normalize().multiplyScalar(side)
  const rest=new T.Group()
  rest.name='Gauntlet'
  rest.position.copy(center).addScaledVector(face,-.0031).addScaledVector(thumb,-.0047)
  rest.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(along,thumb,face.multiplyScalar(-side)))
  rest.scale.set(1.062,hero?1.045:1.054,-side*(hero?1.071:1.083))
  anchor.add(rest)
  const paw=new T.Mesh(fingers,!hero&&side<0?gloves(surfaces,false):m)
  paw.userData.fingers=true;paw.userData.character=true;paw.userData.castDetail=true
  paw.receiveShadow=true;paw.castShadow=true
  rest.add(paw)
  const end=hero&&side<0?-43:-32
  const guard=new T.LatheGeometry([[23,end],[27,end],[28,end+3],[26,-22],[29,-14],[28,-5],[25,2],[25,8],[21,16],[18,18],[16,18]].map(([r,u])=>new T.Vector2(r*.001,u*.001)),30)
  guard.rotateZ(-Math.PI/2)
  const band=new T.Mesh(guard,worn)
  band.scale.set(1,hero?1.174:1.347,hero?.944:1.121)
  band.userData.character=true
  band.receiveShadow=true
  rest.add(band)
  if(!hero){
   const seam=new T.Mesh(new T.SphereGeometry(.039,24,16),worn)
   seam.position.set(-.016,.007,-.002)
   seam.scale.set(.851,.978,.878)
   seam.userData.character=true
   rest.add(seam)
  }
  hands.push({side,paw})
 }
 return g=>{
  const t=touching(g)?g.dialogue.time:null
  const grip=clamp(g.speed/7.)
  for(const {side,paw}of hands){
   const a=paw.morphTargetInfluences
   const reach=t!==null&&side===(hero?-1:1)
   const phase=g.age*1.84+2.305*side
   const life=.184+.036*Math.sin(phase)+.031*Math.cos(phase*.593)
   if(reach){
    const release=smooth((t-1.404)/.833)
    a[0]=hero?smooth(t/1.103)*(1.-release):.511+.253*Math.sin(1.078*t)
    a[1]=hero?.26*(1-smooth(t/.446))+.698*release:0
   }else{
    a[0]=0
    const folded=hero&&side<0&&g.dialogue?.anchor.id==='nell'&&
     /^(And if I get lost|Listen to your watch)/.test(g.dialogue.lines[g.dialogue.n][1])
    a[1]=hero?life+.506*grip+(folded?.511:0):life*.594
   }
  }
 }
}
