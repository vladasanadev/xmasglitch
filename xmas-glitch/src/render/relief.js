import * as T from 'three'
import {TRACK} from '../adventure/postline.js'

const grids=new Map()
export function roadMesh(kind,compact){
 if(!['street','concourse','platform'].includes(kind))return null
 const steps=compact?144:272
 const w=kind==='platform'?steps/2:steps
 const key=w+'x'+steps
 if(!grids.has(key)){
  const grid=new T.PlaneGeometry(1,1,w,steps)
  grid.name='Adaptive pavement · '+key
  grids.set(key,grid)
 }
 return grids.get(key)
}

// Common sampling in both stages. The source values come from the same
// scans as the tangent frame. Each height is in the alpha channel, linear.
export const cobbleGLSL=`
 const float lineZ=${TRACK};
 float brushed(vec2 p,float cloud){
  float track=abs(p.y-lineZ);
  return 1.-smoothstep(.582,1.79,track+.451*(cloud-.5));
 }
 vec2 paving(vec2 p){return mat2(.9996,.027,-.027,.9996)*p*.419;}
 float coverAt(vec2 p,float cloud,float wind,float rime,float width){
  float u=abs(p.x+.862*cos(p.y*.24));
  float tracks=1.-smoothstep(.055,.62,abs(u-.98+.22*wind+.31*(cloud-.5)));
  float tire=abs(abs(p.x+.251*cos(p.y*.386))-.926)-.107;
  float slush=fb(p*.3+vec2(13.66,.27))*.32+.48*cloud+.2*wind+.125*rime+.082*smoothstep(4.8,6.28,u);
  return smoothstep(.441,.588,slush-.109*tracks-.081*(1.-smoothstep(.004,.192,tire))+.23*(1.-smoothstep(.0,.75,width)));
 }
 float sole(vec2 q){
  // A sole is 28 cm long, with a separate heel and narrower arch.
  float a=length(vec2(q.x,(q.y-.061)*.614))-.053;
  float b=length(max(abs(vec2(q.x,q.y+.082))-vec2(.027,.032),0.))-.021;
  float c=length(max(abs(vec2(q.x,q.y+.023))-vec2(.019,.051),0.))-.0161;
  return min(c,min(a,b));
 }
`

export const elevationGLSL=`
 precision highp sampler2DArray;
 uniform sampler2DArray uNormal;
 uniform vec4 uPlayer,prints[14],uPrintBounds;
 uniform vec3 uEye;
 uniform float uRealm,uRelief;
 #ifdef ROAD_LAYER
  const float uBridge=0.;
 #else
  uniform float uBridge;
 #endif
 float hash12(vec2 p){
  vec3 q=fract(vec3(p.xyx)*vec3(.1063,.1313,.1131));
  q+=dot(q,q.yzx+33.31);
  return fract((q.x+q.y)*q.z);
 }
 float fb(vec2 p){
  vec2 i=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash12(i),hash12(i+vec2(1,0)),f.x),mix(hash12(i+vec2(0,1)),hash12(i+1.),f.x),f.y);
 }
`+cobbleGLSL+`
 // Lock the inner mesh to a fixed building grid. Moving the grid by
 // one whole interval reuses the same samples and avoids swimming
 // textures. Stretch the last few rows to meet the exact kerb corners.
 void fitPavement(inout vec4 worldPosition,inout vec2 coord){
  vec2 size=vec2(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz));
  vec2 center=modelMatrix[3].xz;
  vec2 span=min(size*.5,vec2(6.8));
  vec2 anchor=clamp(floor(.5+uEye.xz*20.)*.05,center-size*.5+span,center+size*.5-span);
  vec2 s=position.xy*vec2(2.,-2.);
  vec2 gap=center+sign(s)*(.5*size-span)-anchor;
  vec2 outer=max(vec2(0.),(abs(s)-.69)/.31);
  vec2 p=anchor+s*span+gap*outer*outer;
  coord=.5+(p-center)/size*vec2(1.,-1.);
  worldPosition.xz=p;
  float edge=min(min(coord.x,1.-coord.x)*size.x,min(coord.y,1.-coord.y)*size.y);
  float fade=(1.-smoothstep(5.,12.,distance(uEye.xz,p)))*smoothstep(.004,.19,edge)*uRelief;
  if(fade<=.001)return;
  float height=0.;
  #ifdef ROAD_LAYER
   const float world=float(ROAD_LAYER);
  #else
   float world=uRealm;
  #endif
  if(world<.5){
   float h=textureLod(uNormal,vec3(paving(p),1.),3.181).a;
   float powder=textureLod(uNormal,vec3(p*.342,0.),3.06).a;
   float cloud=fb(p*.88+1.51)*.49+fb(p*2.4)*.32+.19*fb(p*7.3);
   float wind=fb(vec2(p.x*.73,p.y*.16));
   float rime=(1.-smoothstep(.0,1.681,abs(abs(p.x)-6.18)))*step(40.,size.x);
   float snow=coverAt(p,cloud,wind,rime,edge)*(1.-brushed(p,cloud));
   float press=0.;
   if(all(greaterThanEqual(p,uPrintBounds.xy))&&all(lessThanEqual(p,uPrintBounds.zw)))for(int i=0;i<14;i++){
    vec4 shoe=prints[i];
    vec2 v=p-shoe.xy;
    if(dot(v,v)<.044){
     vec2 q=vec2(dot(v,shoe.zw),dot(v,vec2(-shoe.w,shoe.z)));
     float d=sole(q);
     press=max(press,1.-smoothstep(-.013,.033,d));
    }
   }
   height=(h-.548)*.034*(1.-.86*snow);
   height+=snow*(.029+(powder-.555)*.103-.023*press);
  }else{
   height=(textureLod(uNormal,vec3(p*.286,7.),2.767).a-.604)*.019;
  }
  float railGap=abs(abs(p.y-lineZ)-.584);
  height*=smoothstep(.07,.178,railGap);
  worldPosition.y+=max(-.0154,height)*fade;
 }
`
