import * as T from 'three'

// A recessed sash shared by the long views down into the valley. The
// opening, four reveals, projecting bars and sill use one draw per cell.
function moulding(){
 const p=[],uv=[],normal=[]
 const a=new T.Vector3(),b=new T.Vector3()
 function face(c,d,e,f,trim=0){
  a.fromArray(d).sub(b.fromArray(c))
  const n=new T.Vector3().crossVectors(a,new T.Vector3().fromArray(e).sub(b)).normalize()
  for(const v of [c,d,e,c,e,f]){
   p.push(...v)
   normal.push(n.x,n.y,n.z)
   uv.push(trim?-trim:v[0]+.5,v[1]+.5)
  }
 }
 function section(x,y,z,X,Y,Z,T){
  face([x,y,Z],[X,y,Z],[X,Y,Z],[x,Y,Z],T)
  if(z===Z)return
  face([x,y,z],[x,y,Z],[x,Y,Z],[x,Y,z],T)
  face([X,y,Z],[X,y,z],[X,Y,z],[X,Y,Z],T)
  face([x,Y,Z],[X,Y,Z],[X,Y,z],[x,Y,z],T)
  face([x,y,z],[X,y,z],[X,y,Z],[x,y,Z],T)
 }
 section(-.51,-.51,.006,.51,.51,.006,0)
 for(const s of [-1,1])section(s*.517-.041,-.56,-.092,s*.517+.041,.569,.409,1)
 section(-.59,-.579,-.103,.59,-.493,.739,2)
 section(-.574,.487,-.056,.574,.563,.476,1)
 section(-.021,-.493,.007,.021,.487,.334,1)
 section(-.479,.072,.012,.479,.104,.312,1)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setAttribute('normal',new T.Float32BufferAttribute(normal,3))
 g.name='Recessed sash'
 return g
}
const frame=moulding()
// At long range retain the four sloping stone reveals and inset pane.
// The bars project to less than one sample and are filtered analytically.
function distant(){
 const p=[],uv=[],norm=[]
 function vertex(x,y,z,u,v){
  p.push(x,y,z)
  norm.push(0,0,1)
  uv.push(u,v)
 }
 for(const i of [0,1,2,0,2,3]){
  const x=i===0||i===3?-.5:.5,y=i<2?-.5:.5
  vertex(x,y,.006,x+.5,y+.5)
 }
 for(let j=0;j<4;j++){
  for(let i of [0,1,2,0,2,3]){
   const t=(j+(i===1||i===2?1:0))%4
   const o=i<2?.569:.5
   vertex(t===0||t===3?-o:o,t<2?-o:o,i<2?.463:.006,j===0?-2:-1,0)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setAttribute('normal',new T.Float32BufferAttribute(norm,3))
 g.name='Distant sash'
 return g
}
frame.userData.distant=distant()
export function windowFinish(lamp,seed,commercial=false){
 return {color:lamp.color,layer:-7,scale:seed,polish:commercial?1:0,light:lamp.light||.084}
}
export function casement(k,lamp,x,y,z,width,height,commercial=false,seed=.5){
 k.piece(frame,windowFinish(lamp,seed,commercial),x,y,z,width,height,.371)
}

export const transmitted=`
 // Frost at the frame, shadows of the hood and curtains, soft pools
 // around the lamps. Colour follows each room's light source.
 vec3 glassLight(vec3 transmittedLight,vec3 eye,vec3 N,vec3 local,vec3 P,float seed,float office){
  vec2 st=local.xy;
  vec2 q=P.xy*.439+P.zy*vec2(.387,.311);
  if(st.x<-.5){
   float ledge=(1.-uRealm)*step(st.x,-1.5);
   float ice=smoothstep(-.045,.77,N.y);
   vec3 wood=mix(vec3(.012,.011,.014),vec3(.037,.047,.061),office);
   return mix(wood,vec3(.127,.178,.24),ledge*(.375+.62*ice))*(.68+.543*fb(q*2.3));
  }
  float angle=clamp(dot(N,eye),0.,1.);
  vec3 R=reflect(-eye,N);
  vec3 reflected=mix(vec3(.008,.009,.017),vec3(.059,.096,.151),smoothstep(-.441,.6,R.y));
  float dust=fb(q*11.17);
  float edges=min(min(st.x,1.-st.x),min(st.y,1.-st.y));
  float falloff=.52+.48*smoothstep(-.012,.167,edges);
  float random=fract(seed*72.38);
  float x=st.x+.103*dot(eye,cross(N,vec3(0.,1.,0.)));
  vec2 prox=vec2((x-.19-.62*random)*1.27,st.y-.4-.37*fract(seed*39.17));
  float bulb=exp(-11.*dot(prox,prox));
  float fabric=sin(x*61.+st.y*1.32+2.05*random);
  float valance=.059+.28*fract(seed*37.04)+st.y*.055;
  float drape=smoothstep(.0,.04,valance-min(x,1.-x)+fabric*.021);
  float blind=step(.56,fract(seed*80.02))*smoothstep(.43+random*.48,.548+random*.48,st.y);
  float slat=cos(st.y*85.+seed*17.)*(1.-smoothstep(.014,.064,fwidth(st.y)));
  float shadow=mix(1.-drape*(.616+.183*fabric),1.-blind*(.596+.18*slat),office);
  float sill=1.-(.43+.37*random)*(1.-smoothstep(.05,.26,st.y+.108*dust));
  vec2 bar=abs(st-vec2(.5,.588));
  float frame=smoothstep(.003,.03+.49*fwidth(bar.x),min(bar.x,bar.y));
  float lamp=(.224+seed*.364+1.46*bulb)*mix(.52,1.,frame)*shadow*falloff*(.726+.425*dust)*sill;
  return transmittedLight*lamp*mix(.38,1.,angle)+reflected*(.131+pow(1.-angle,3.3));
 }
`
