import * as T from 'three'
import {random,mix,smooth} from '../adventure/math.js'
const pi=Math.PI,tau=2*pi
const twill=new T.MeshStandardMaterial({roughness:.91,vertexColors:true})
twill.onBeforeCompile=shader=>{
 shader.vertexShader='varying vec3 weave;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    weave=position;`)
 shader.fragmentShader='varying vec3 weave;\n'+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    vec2 q=vec2(weave.x+.367*weave.z,weave.y+.065*weave.x)*1000.;
    float line=q.y+.54*sin(q.x*1.381);
    float close=1.-smoothstep(1.41,3.78,length(fwidth(q)));
    float wale=.5+.5*sin(q.x*2.37+sin(line*1.396));
    float fibre=fract(52.982*fract(dot(floor(q*1.19),vec2(.06711,.00583))));
    vec2 p=abs(fract(vec2(q.x+.221*q.y,q.y-.328*q.x)*.024)-.5);
    vec2 check=1.-smoothstep(.153,.195,p);
    diffuseColor.rgb*=.72+.43*fibre*close+.21*close*wale;
    diffuseColor.rgb*=.863+.309*(check.x+check.y);
    float gilt=1.-smoothstep(.026,.056,min(p.x,p.y));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.391,.222,.086),gilt*.19);`)
}
const cloth=(s,c)=>s instanceof T.Color?s.clone().multiplyScalar(c):new T.Color(s).multiplyScalar(c)
// Fold a broad loop over itself, offsetting each layer at the knot. The knit
// follows the torso when the wearer turns her head. All distances in mm.
function shawl(parent,id,minor,seed){
 const n=minor?36:96,m=minor?11:27,steps=m+5
 const vertices=[],colors=[],indices=[],r=random(seed*2577+354)
 const base=[0x6c122a,0x4c293e,0x192a36,0xae5b28,0x544734][id]
 const band=[0xc79155,0xb88a6d,0xb9a072,0x772534,0x726954][id]
 const phase=r()*.53,lean=id===3?.24:id===2?-.19:.03
 for(let i=0;i<=n;i++){
  const a=tau*i/n,x=Math.sin(a),z=Math.cos(a)
  const pinch=.82+.163*Math.cos(a+.394)
  const top=1533-17*z+21*Math.sin(a+lean)+7*Math.cos(3*a+.211)
  const low=1425+32*Math.sin(a*.999+.19)-23*Math.cos(a-.266)
  const width=1.-.213*Math.exp(-18*(1-Math.cos(a+.577)))
  for(let j=0;j<=steps;j++){
   const t=Math.max(.0,Math.min(1,(j-3)/m))
   const fold=(t*3.12+.402*Math.sin(a+.45)+.15*Math.sin(2*a+phase+t*3))*tau
   const crease=6.7*Math.sin(fold)+2.7*Math.sin(fold*2+.26)+1.017*Math.cos(fold*2.83+2*a)
   const hem=10*Math.sin(t*pi)**.49-11*(1-smooth((1-t)/.087))
   const lip=j<3?[56,18,6][j]:j>m+3?j===m+4?17:53:0
   const roll=-lip+width*(crease+hem+5*Math.cos(4*a+6*t))
   const X=x*(84+t*69+roll)+6*t
   const Y=mix(top,low,t)+2*Math.cos(3*a+3*t)+(j<3?[-29,-7,-.5][j]:j>m+3?9:0)
   const Z=z*(99+52*t+roll*pinch)+6+5*Math.sin(3*a)*t
   vertices.push(.001*X,.001*Y,.001*Z)
   const b=cloth(j===m-2||j===m-4?band:base,.849+crease*.037+.157*r())
   colors.push(b.r,b.g,b.b)
   if(i>0&&j>0){
    const o=i*(steps+1)+j
    indices.push(o-steps-2,o-steps-1,o-1,o-1,o-steps-1,o)
   }
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setIndex(indices);geo.computeVertexNormals()
 const mesh=new T.Mesh(geo,twill)
 mesh.castShadow=mesh.receiveShadow=true;mesh.userData.character=true
 parent.add(mesh)
}
export function scarf(parent,id,minor,seed,sewing,metal,button){
 shawl(parent,id,minor,seed)
 const wool=sewing(parent,twill)
 const base=[0x851e2b,0x50293e,0x12243c,0xa9582e,0x354234][id]
 const hem=[0xaf724e,0xa9816c,0x958160,0x833229,0x6f6549][id]
 const count=minor?4:10,r=random(33924+seed)
 for(let i=0;i<count;i++){
  const x=i/(count-1)-.5
  const c=i===1||i===count-2?hem:base
  const path=[[-89+42*x,1484+x*58,105],[-93+68*x,1444+x*28,133],[-94+77*x,1398+x*13,144+11*Math.sin(x*9)],
    [-95+84*x,1342-x*14,149+14*Math.sin(x*7)],[-82+94*x,1281+x*18,159+12*Math.cos(x*11)],[-69+77*x,1226+x*16,141+11*Math.cos(x*9)]]
  wool.lock(c,path,minor?23:10.2,15,7,.79,.038,.13)
  if(!minor){
   const [a,b,z]=path.at(-1)
   for(let p=0;p<6;p++){
    const X=a+p*1.643-5,H=b-21-r()*24
    wool.lock(c,[[X,b+3,z],[X+r()*3,b-8,z-1],[X+r()*5-3,H,z+2+r()*6]],.97+r()*.55,4,4,.78,.57)
   }
  }
 }
 wool.lock(base,[[-87,1474,34],[-97,1467,85],[-94,1442,119],[-62,1431,133],[-34,1426,138]],29,19,10,1.12,.154,.185)
 wool.lock(base,[[-83,1466,62],[-85,1461,113],[-70,1454,131],[-54,1445,142],[-31,1443,142]],20,17,10,1.12,.23,.19)
 if(!minor){
  metal.dab(button,0x966431,-85,1427,163,17,20,6)
  metal.dab(button,0xedcf82,-85,1427,167,13,17,4)
  metal.dab(button,id===1?0x316457:0x942c22,-85,1427,170,7,11,3)
  for(let j=0;j<8;j++){
   const a=j*pi/4
   metal.dab(button,0xe8a958,-85+9*Math.sin(a),1427+13*Math.cos(a),171,1.7,1.7,2)
  }
  if(id===2)for(let j=0;j<4;j++)for(const sign of [-1,1]){
   metal.dab(button,0xd9ab54,sign*47,1370-j*55,139,9,9,5)
   metal.dab(button,0x705731,sign*47,1370-j*55,144,5,5,2)
  }
 }
 wool.finish();metal.finish()
}
