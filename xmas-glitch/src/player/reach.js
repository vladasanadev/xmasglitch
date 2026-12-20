import * as T from 'three'
import {handhold} from './grip.js'
import {smooth,random} from '../adventure/math.js'

export function touching(g){
 const d=g.dialogue
 return d&&d.anchor.id==='nell'&&d.lines[d.n][0]==='The bench'
}
const wrist=()=>({position:new T.Vector3(),direction:new T.Vector3(),twist:0})

// Dissolve Yun's glove where the sisters try to hold hands. Keep the
// moving skin, weave and normals of her real glove underneath the light.
function transmission(body){
 const phase={value:0},time={value:0}
 body.traverse(o=>{
  if(!o.isSkinnedMesh&&!o.userData.fingers||o.userData.fingers&&o.parent.scale.z>0)return
  const m=o.material,previous=m.onBeforeCompile,signature=m.customProgramCacheKey()
  m.onBeforeCompile=(shader,r)=>{
   previous.call(m,shader,r)
   shader.uniforms.touch=phase
   shader.uniforms.slowTime=time
   shader.vertexShader='varying vec3 resting;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nresting='+(o.userData.fingers?'vec3(.405+position.z,1.046-position.x,position.y)':'position')+';')
   shader.fragmentShader='varying vec3 resting;uniform float touch,slowTime;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    if(touch>0.&&resting.x>.287&&resting.y<1.205){
     vec3 u=resting;
     float hand=smoothstep(.305,.367,u.x)*(1.-smoothstep(1.037,1.183,u.y));
     float tip=1.-smoothstep(.844,1.049,u.y);
     vec3 cell=floor(u*vec3(263.,378.,265.)+vec3(0.,floor(slowTime*11.),0.));
     vec3 d=fract(cell*.1031);
     d+=dot(d,d.zxy+33.33);
     float scatter=fract((d.x+d.y)*d.z);
     float fresnel=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
     float island=.5+.5*sin(79.*u.y+sin(49.*u.x)+slowTime*5.);
     float failure=hand*tip*(.174+.663*island)*touch;
     if(scatter<failure)discard;
     outgoingLight+=vec3(.062,.601,1.031)*hand*touch*(.124+tip*.336+fresnel*.744+step(.983,scatter)*2.3);
    }
    #include <opaque_fragment>`)
  }
  m.customProgramCacheKey=()=>signature+'-retained'
 })
 return (t,p)=>{phase.value=p;time.value=t}
}

function ionCloud(scene){
 const r=random(44),seeds=Array.from({length:164},()=>[r(),r(),r(),r(),r()])
 const shards=new T.InstancedMesh(new T.OctahedronGeometry(1,0),new T.MeshBasicMaterial({color:0x9beaff}),seeds.length)
 const temp=new T.Object3D(),hue=new T.Color()
 shards.name='What passed through'
 shards.frustumCulled=false
 shards.visible=false
 for(const [i,[x,y]] of seeds.entries())shards.setColorAt(i,hue.set(y>.26?0x7ee9ff:0xffddae).multiplyScalar(1.762+4.31*x*x))
 scene.add(shards)
 return (t,p)=>{
  shards.visible=p>.012
  if(!shards.visible)return
  for(let j=0;j<seeds.length;j++){
   const [u,v,w,a,b]=seeds[j],s=(u+t*.409)%1
   const size=(.0012+.0028*v)*Math.sin(s*Math.PI)*p
   temp.position.set(-1.981+(v-.5)*(.123+.447*s),1.196+(b-.46)*.122+s*s*(.22+.214*w),3.496+(a-.5)*(.103+s*.362))
   temp.rotation.set(b*7+t*1.74,w*4+t*3,v*17)
   temp.scale.set(size,size*(.85+a),size)
   temp.updateMatrix()
   shards.setMatrixAt(j,temp.matrix)
  }
  shards.instanceMatrix.needsUpdate=true
 }
}

export function reach(scene,vesper,nell){
 const left=handhold(nell.root,4,1),right=handhold(vesper.root,4,-1)
 const a=wrist(),b=wrist()
 const light=transmission(nell.body)
 const sparks=ionCloud(scene)
 return g=>{
  const active=touching(g)
  const t=active?g.dialogue.time:0
  const amount=smooth((t-.16)/1.13)
  const flicker=amount*(.736+.224*Math.sin(4.1*t)+.04*Math.cos(13.*t))
  light(t,flicker)
  sparks(t,flicker)
  if(!active)return
  // Both rigs stay articulated, in the same frame as the snowbound bench.
  // The close coverage stages the two actors one arm's length apart.
  vesper.root.position.set(-2.16,0,4.091)
  vesper.root.rotation.y=Math.PI
  nell.root.rotation.y=0
  const approach=smooth(t/1.293)
  const miss=smooth((t-1.373)/.78)
  a.position.set(.208-.021*approach,1.183+.094*approach,.306+.138*approach)
  a.direction.set(-.171,.243-.129*approach,1.)
  a.twist=-.57
  b.position.set(-.233+.043*approach,1.002+.213*approach-.042*miss,.201+.256*approach-.065*miss)
  b.direction.set(.152,.243-.222*approach-.334*miss,1.)
  b.twist=.248-.446*miss
  left(a)
  right(b)
 }
}
