import * as T from 'three'
import {TAU} from '../adventure/math.js'
import {lit,shadowVertex,shadowFooter,baseFragment} from '../render/surfaces.js'

// A 34 cm rock dove. All dimensions are in metres, bill along +Z and feet
// on Y=0. The left and right wings fold back over the same paired coverts.
const up=new T.Vector3(0,1,0)
const cold=0x8894a3,charcoal=0x333440,bar=0x272738,pin=0x494a58
function pelt(detailed){
 const index=[],pos=[],colour=[],c=new T.Color()
 const o=new T.Vector3(),u=new T.Vector3(),v=new T.Vector3(),w=new T.Vector3(),p=new T.Vector3()
 // The sections are perpendicular to the spine. Their centre and colour
 // can drift independently, e.g. the bird's throat or the tip of a quill.
 function form(start,end,width,height,tone,sections,finish=0,sides=8,twist=0){
  o.fromArray(start);w.fromArray(end).sub(o)
  u.crossVectors(up,w)
  if(u.lengthSq()<1e-10)u.set(1,0,0)
  else u.normalize()
  if(twist)u.applyAxisAngle(p.copy(w).normalize(),twist)
  v.crossVectors(w,u).normalize()
  let at=pos.length/3
  for(let j=0;j<sections.length;j++){
   const [f,r,s=r,tint=tone,h=0,b=0]=sections[j]
   c.set(tint)
   for(let l=0;l<sides;l++){
    const a=l*TAU/sides
    p.copy(o).addScaledVector(w,f)
    p.addScaledVector(u,width*(r*Math.cos(a)+b)).addScaledVector(v,height*(s*Math.sin(a)+h))
    pos.push(p.x,p.y,p.z);colour.push(c.r,c.g,c.b,finish)
    if(j){
     const m=at+l,n=at+(l+1)%sides
     index.push(m-sides,n-sides,m,n-sides,n,m)
    }
   }
   at+=sides
  }
 }
 const rounded=[[0,.002],[.115,.637],[.323,.937],[.537,1],[.827,.756],[1,.002]]
 const oval=(a,b,w,h,tone,finish=0,n=8)=>form(a,b,w,h,tone,rounded,finish,n)
 function mesh(){
  const g=new T.BufferGeometry()
  g.setIndex(index)
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('ink',new T.Float32BufferAttribute(colour,4))
  g.computeVertexNormals()
  return g
 }
 return {form,oval,mesh,n:detailed?23:8}
}

function torso(fine){
 const {form,oval,n,mesh}=pelt(fine)
 // Rings measured from belly to nape. A single skin runs from keel to
 // throat. Its axis bends forward as it passes the folded wings.
 form([0,.062,0],[0,.221,0],.001,.001,cold,[
  [0,.56,.94,0x827e7c,-14],
  [.015,17,33,0x8b8988,-14],[.039,27,50,0x89909f,-13],
  [.083,36,69,0x9096a3,-10],[.154,46,90,0x8b95a4,-5],
  [.213,51,105,0x858e9e,2],[.317,55,120,0x768696,7],[.388,56,119,0x788496,3],
  [.448,57,102,0x767d8c,-16],[.511,56.3,89,0x6d7588,-28],
  [.576,54,77,0x5c596f,-42],[.626,50.4,63,0x53475e,-53],
  [.695,45.9,54,0x3f414e,-59],[.749,41.7,48,0x394453,-64],
  [.816,36,41,0x3b414d,-69],[.885,30.9,35,0x323947,-74],
  [.953,27.6,31,0x343943,-77],[1,19,23,0x373b45,-79]
 ],1,fine?30:n)
 for(let k=fine?-4:-2;k<=(fine?4:2);k++){
  const t=k/(fine?4:2)
  form([t*.013,.124,-.069],[t*.042,.086,-.236+.014*t*t],fine?.0096:.017,.0046,pin,[
   [0,.24],[.431,1],[.781,.933,.97,0x555867],[.82,.923,.817,bar],[.977,.792,.646,bar],[1,.19,.26,0xa5afb9]
  ],2,fine?6:4)
 }
 // Tiny scallops lift away from the smooth crop just at the collar.
 if(fine)for(let j=0;j<6;j++)for(let i=-8;i<=8;i++){
  const a=i*.221+j*.104,x=Math.sin(a),z=Math.cos(a)
  const y=.212-.0081*j,rx=.027+j*.004,rz=.029+j*.0062
  form([rx*x,y,.08-j*.004+rz*z],[(rx+.0062)*x,y-.0156,.073-j*.004+(rz+.0081)*z],
   .0041,.00138,j>=4?0x50455d:0x384957,[[0,.21],[.56,1],[1,.28]],1,5)
 }
 return mesh()
}

function head(fine){
 const {form,oval,n,mesh}=pelt(fine)
 // The head pivot sits inside the neck, just below the ear.
 form([0,.018,-.045],[0,.02,.039],.0336,.038,0x414654,[
  [0,.09],[.05,.462,.501],[.132,.706,.71],[.253,.895,.875],[.361,.962,.96],[.482,.998,.995],
  [.588,.982,.985],[.727,.933,.933],[.806,.861,.839],[.896,.705,.664],[.956,.466,.473],[1,.142,.196]
 ],.5,n)
 for(let sign of [-1,1]){
  const x=.031*sign,z=.015,y=.022
  if(fine)oval([x-.0034*sign,y,z],[x+.0021*sign,y,z],.0073,.0071,0x9d806e,3,14)
  oval([x-.003*sign,y,z],[x+.003*sign,y,z],.0054,.0054,0xce7128,3,fine?16:7)
  oval([x+.002*sign,y,z],[x+.0042*sign,y,z],.0032,.0031,0x090607,3)
  if(fine)oval([x+.0036*sign,y+.0012,z+.001],[x+.0048*sign,y+.0012,z+.001],.00085,.0009,0xe1e8ee,3)
 }
 form([0,.016,.024],[0,.002,.069],.009,.008,0x32333c,[
  [0,.63],[.29,1],[.772,.539,.577],[1,.072,.117]
 ],0,7)
 oval([0,.023,.026],[0,.016,.05],.0083,.0056,0xa8acb2)
 if(fine)oval([0,.007,.029],[0,.002,.065],.0085,.0047,0x262338,0,7)
 return mesh()
}
function feet(fine){
 const {form,mesh}=pelt(fine)
 const pink=0xad3d4c
 for(let s of [-1,1]){
  const x=s*.019,z=s*.007
  form([x,.094,.001],[x,.004,z],.0046,.0046,pink,[[0,1.5],[.624,.93,.91,pink,1.79],[1,.78]],0,5)
  if(fine)for(const toe of [-1,0,1,2]){
   const d=toe===2?-.016:.031-Math.abs(toe)*.008
   form([x,.005,z],[x+(toe===2?0:toe*.016),.003,z+d],.0023,.002,pink,[[0,1],[.68,.76],[1,.112,.122,0x492a28]],0,5)
  }
 }
 return mesh()
}

// A curved wing with distinct primaries, secondaries and the pair of
// identifying black bars. The wrist sits forward when the wing opens.
function wing(fine){
 const {form,oval,mesh}=pelt(fine)
 form([-.017,0,-.019],[.225,.004,.003],.064,.027,cold,[
  [0,.15,.26],[.041,.474,.574],[.117,.762,.791],[.219,.906,.919],
  [.366,1.08,.992],[.563,1.022,.971],[.711,.933,.835],[.829,.814,.728],[.967,.584,.371],[1,.126,.164]
 ],4,fine?21:8)
 const count=fine?10:6
 for(let i=0;i<count;i++){
  const f=i/(count-1),x=.17+.174*Math.cos(.194+1.3*f),z=.063-.21*Math.sin(.22+f*1.296)
  form([.126,.004,.013-f*.038],[x,.004-.023*f,z],fine?.0208:.034,.005,pin,[
   [0,.411],[.416,.984],[.676,1,.89,i%2?0x666d7e:0x5c6171],[.941,.692,.616,pin],[1,.128,.283,0x272b39]
  ],5,fine?8:5,-.175)
  const k=.147*(1-f)
  form([k,.001,-.006],[k*1.14+.026,-.008,-.106-.04*(1-f)],fine?.0149:.023,.0057,cold,[
   [0,.367],[.527,.883],[.809,.994,.86,0x717786],[.966,.721,.88,pin],[1,.173,.224,0x383944]
  ],5,fine?6:4)
 }
 if(fine)for(let j=0;j<15;j++){
  const f=j/14
  const y=-.015-.006*Math.sin(f*3.141)
  const x=.036+f*.139
  form([x,y,.013],[x+.014,y+.01,-.076-.028*f],.009,.0064,j%3?0x8991a4:0x788196,[
   [0,.116],[.506,1,.97],[.841,.826,.891],[.974,.561,.52],[1,.293,.219]
  ],4,7)
 }
 return mesh()
}
export function outline(fine){
 return [torso(fine),head(fine),feet(fine),wing(fine)]
}
export function plumage(field){
 return lit({
  name:'Rock dove • pearl, petrol and silver',side:T.DoubleSide,
  vertexShader:shadowVertex+`
   attribute vec4 ink;
   varying vec3 P,N,tint,rest;
   varying vec4 tone;
   void main(){
    mat4 basis=modelMatrix*instanceMatrix;
    vec4 worldPosition=basis*vec4(position,1.);
    P=worldPosition.xyz;
    rest=position;
    N=normalize(mat3(basis)*(normal/vec3(dot(basis[0],basis[0]),dot(basis[1],basis[1]),dot(basis[2],basis[2]))));
    tone=ink;
    tint=instanceColor;
    vec3 transformedNormal=mat3(viewMatrix)*N;
   `+shadowFooter+`
   }
  `,
  fragmentShader:baseFragment+`
   varying vec3 P,N,tint,rest;
   varying vec4 tone;
   void main(){
    vec3 e=normalize(uEye-P),n=normalize(N);
    float facing=abs(dot(e,n));
    float head=1.-smoothstep(.01,.48,abs(tone.w-.5));
    float body=1.-smoothstep(.01,.48,abs(tone.w-1.));
    float collar=body*smoothstep(.142,.182,rest.y);
    float eyes=1.-smoothstep(.01,.46,abs(tone.w-3.));
    float wing=1.-smoothstep(.1,.43,abs(tone.w-4.));
    float plume=max(1.-smoothstep(.02,.46,abs(tone.w-2.)),step(4.8,tone.w));
    vec3 rgb=tone.rgb;
    float silk=.186+.183*collar+.592*eyes;
    vec3 oil=mix(vec3(1.22,.671,1.26),vec3(.614,1.763,.91),.5+.5*sin(7.*facing+3.*n.y+rest.y*62.174));
    rgb*=mix(tint*mix(vec3(1.),oil,collar*.931),vec3(1.),eyes);
    // The quill lines follow individual raised coverts. Mottling and
    // stripes use bind space to remain fixed when a bird banks or dives.
    float spread=rest.x-.398*rest.z;
    float ink1=1.-smoothstep(.007,.018,abs(spread-.173));
    float ink2=1.-smoothstep(.009,.022,abs(spread-.114));
    float bands=wing*(ink1+ink2)*(1.-smoothstep(-.064,.011,rest.z));
    vec2 barrel=vec2(atan(rest.x,rest.z-.04)*.057,rest.y);
    vec2 q=mix(barrel,vec2(rest.x-.209*rest.z,rest.z+.132*rest.x),wing+plume);
    float lod=(1.-smoothstep(1.,4.21,distance(P,uEye)))*(1.-eyes);
    if(lod>.001){
     vec2 atlas=q*mix(vec2(131.,139.),vec2(74.,64.),wing+plume)*(1.+1.416*head);
     atlas.x+=.067*fb(atlas*1.55);
     atlas.x+=floor(atlas.y)*.433;
     float fan=fract(atlas.x)-.5;
     atlas.y+=fan*fan;
     float shaft=exp(-74.*fan*fan);
     float ridge=smoothstep(.54,.994,fract(atlas.y));
     vec2 hair=q*vec2(1488.,711.);
     float barb=fb(vec2(hair.x*.913,hair.y*.403+hair.x*.56));
     float ragged=fb(q*212.72)-.5;
     float chip=hash12(floor(atlas));
     float down=.981+(barb-.5)*.47+ragged*.39;
     float stipple=shaft*.067+ridge*.116+chip*.31-.237;
     float bar=smoothstep(.031,.71,bands+ragged*.193-.083*chip);
     rgb*=mix(1.,down+stipple*(wing+plume+.3*body),lod);
     silk+=lod*.199*(barb-.27);
     bands=mix(bands,bar,lod);
    }
    rgb*=1.-min(bands,.993)*.851;
    vec3 enamel=mix(rgb,vec3(.027,.064,.103),.718);
    rgb=mix(rgb,enamel,uRealm);
    vec3 result=incident(P,n,e,silk+uRealm*.14,rgb,.18*collar+uRealm*.38);
    float edge=pow(max(.0,1.-facing),3.);
    // Cool sky filtered through the string lights. A narrow rim lifts
    // dark napes against the dark storefront when viewed in silhouette.
    float rim=smoothstep(-.65,.63,dot(n,vec3(.514,.738,-.44)));
    result+=rgb*(.021+edge*.173)+(.018+.167*edge)*rim*vec3(.822,.923,1.142);
    result+=vec3(1.,.871,.728)*eyes*smoothstep(.242,.5,tone.g)*.54;
    result*=1.-.22*body*(1.-smoothstep(.085,.157,rest.y));
    result+=uRealm*vec3(.028,1.018,1.491)*(.671*plume*edge+.021*collar+eyes*2.);
    gl_FragColor=vec4(result,1.);
   }
  `
 },field.uniforms)
}
