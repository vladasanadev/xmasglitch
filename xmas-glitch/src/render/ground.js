import * as T from 'three'
import {tracksGLSL} from './tracks.js'
import {raindrop} from './downpour.js'
import {elevationGLSL,cobbleGLSL} from './relief.js'
import {pulseGLSL} from './pulse.js'
import {lit,shadowVertex,shadowFooter,baseFragment} from './surfaces.js'

const vertexShader=shadowVertex+elevationGLSL+`
 varying vec3 vPosition;
 varying vec3 vTrack;
 varying vec2 vUV;

 void main(){
  vec4 worldPosition=modelMatrix*vec4(position,1.);
  vUV=uv;
  if(uBridge<.5&&uRelief>.001)fitPavement(worldPosition,vUV);
  vTrack=worldPosition.xyz;
  vPosition=worldPosition.xyz;
  vec3 transformedNormal=normalMatrix*normal;
  `+shadowFooter+`
 }
`
const fragmentShader=baseFragment+pulseGLSL+cobbleGLSL+raindrop+tracksGLSL+`
 varying vec3 vTrack;
 varying vec2 vUV;
 uniform sampler2D uMirror;
 uniform mat4 uMirrorView;
 uniform vec4 prints[14],uPrintBounds;
 uniform float uRelief,printTime[14];
 uniform vec3 others[3],uSoles[4];
 uniform vec3 uRotor;
 uniform vec3 uCar;
 uniform float uMirrorEnabled;
 uniform vec3 uPlane;
 uniform float uLane;
 #ifdef ROAD_LAYER
  // Specialize the two pavements at link time. Unused scans, probes,
  // print details and the unrelated deck / limestone paths compile out.
  const float uBridge=0.,surfaceRealm=float(ROAD_LAYER);
 #else
  uniform float uBridge;
 #endif
 float gaussian(vec2 xy){return exp(-dot(xy,xy));}
 float line(float x,float width,float edge){return 1.-smoothstep(width,width+edge,abs(x));}
 // Filter the reflected image across the footprint of a rough specular
 // lobe. Streaks spread down the road at a grazing angle. Clear standing
 // water only broadens the image slightly, leaving the curb recognizable.
 vec3 roughMirror(vec2 uv,vec2 rip,float rough,float edge,float fade){
  float span=(.0015+.041*rough*rough)*(.29+.87*edge);
  float lod=clamp(log2(max(1.,span*151.)),0.,3.87);
  vec2 axis=vec2(.223*rip.x,1.)*span;
  vec2 point=uv+rip;
  vec3 center=textureLod(uMirror,point,max(.0,lod-.678)).rgb;
  vec3 broad=textureLod(uMirror,point+axis*.57,lod+.42).rgb;
  broad+=textureLod(uMirror,point-axis*.57,lod+.42).rgb;
  broad+=.52*textureLod(uMirror,point+.81*axis,lod+.97).rgb;
  broad+=.52*textureLod(uMirror,point-.81*axis,lod+.97).rgb;
  return mix(center,broad/3.04,min(.815,.163+rough*1.28));
 }
 vec2 rain(vec2 p){
  vec2 cell=floor(p),q=fract(p);
  float r=hash12(cell+1.);
  vec3 hit=rainStrike(r,hash12(cell*3.1),uTime);
  q-=hit.xy;
  float u=hit.z;
  float d=length(q)-.26*u;
  return q*sin(d*98.)*(1.-u)*smoothstep(.0,.1,u)*exp(-400.*d*d);
 }
 void main(){
  if(behindFold(vPosition)){gl_FragColor=vec4(0.,0.,0.,1.);return;}
  #ifdef ROAD_LAYER
   const float w=surfaceRealm;
  #else
   float w=uRealm;
  #endif
  vec2 p=vTrack.xz;
  vec3 eye=normalize(cameraPosition-vPosition);
  float dist=distance(cameraPosition,vPosition);
  float nearFade=1.-smoothstep(7.,28.,dist);
  vec3 planeN=normalize(cross(dFdx(vPosition),dFdy(vPosition)));
  if(planeN.y<0.)planeN=-planeN;
  if(uBridge<.5)planeN=normalize(mix(vec3(0.,1.,0.),planeN,.196));
  float u=abs(p.x+.862*cos(p.y*.24));
  float kerb=min(vUV.x,1.-vUV.x)*uLane;
  float cloud=fb(p*.88+1.51)*.49+fb(p*2.4)*.32+.19*fb(p*7.3);
  vec3 snowColor=texture(uColor,vec3(p*.342,0.)).rgb;
  vec3 powder=texture(uNormal,vec3(p*.342,0.)).rgb;
  vec2 detail=texture(uNormal,vec3(p*.786+powder.xy*.02,0.)).rg-.568;
  float shoulder=abs(p.x)-6.18;
  float market=step(40.,uLane)*step(-23.,p.y)*step(p.y,21.51);
  float rush=smoothstep(.55,2.71,p.y)*(1.-smoothstep(17.3,18.76,p.y))+
              smoothstep(-13.02,-12.32,p.y)*(1.-smoothstep(.02,.693,p.y))+
              smoothstep(-22.9,-22.1,p.y)*(1.-smoothstep(-18.81,-17.92,p.y));
  float stoneEdge=rush*market;
  float rime=(1.-smoothstep(.0,1.681,abs(shoulder)))*stoneEdge;
  float wind=fb(vec2(p.x*.73,p.y*.16));
  float slush=fb(p*.3+vec2(13.66,.27))*.32+.48*cloud+.2*wind;
  // Two tracks worn in the powder. Wind and the gutters break up each edge.
  float tracks=1.-smoothstep(.055,.62,abs(u-.98+.22*wind+.31*(cloud-.5)));
  float tire=abs(abs(p.x+.251*cos(p.y*.386))-.926)-.107;
  float scuff=fb(vec2(p.x*74.,p.y*3.7))*.44+fb(vec2(p.x*36.,p.y*1.62))*.37+.19*fb(p*25.6);
  float rut=1.-smoothstep(.017,.167,tire+.106*scuff);
  float furrow=fb(p*18.4)*.076+fb(p*34.8)*.046-.061;
  slush+=.041*(scuff-.5)+rime*.125+.082*smoothstep(4.8,6.28,u);
  float toeWidth=length(fwidth(p));
  vec4 park=nearestCar(p);
  vec2 localAxle=axleSpace(p,park);
  vec4 tread=vec4(0.);
  bool atKerb=market>.5&&abs(localAxle.x)<2.6&&localAxle.y<3.&&localAxle.y> -8.2;
  if(w<.5&&atKerb){
   tread=stamp(localAxle,furrow*3.+cloud-.5+.7*detail.x,toeWidth);
   slush+=.131*tread.y-.258*tread.x;
  }
  float cover=smoothstep(.456,.644,slush+furrow-.119*tracks-.09*rut+.23*(1.-smoothstep(.0,.75,kerb))+snowColor.r*.212+.112*(powder.x-.56));
  float commute=market*brushed(p,cloud);
  float rails=market*abs(abs(p.y-lineZ)-.584);
  cover*=1.-commute;
  float print=0.,rim=0.;
  vec2 kick=vec2(0.),soleSlope=vec2(0.);
  float footPixel=clamp(length(fwidth(p))*.54,.0015,.019);
  if(dist<14.&&abs(uBridge-2.)>.51&&all(greaterThanEqual(p,uPrintBounds.xy))&&all(lessThanEqual(p,uPrintBounds.zw))){
   for(int j=0;j<14;j++){
    vec4 foot=prints[j];
    vec2 f=p-foot.xy;
    float sq=dot(f,f);
    if(sq<.68){
     float age=uTime-printTime[j];
     if(age>=.0&&age<.887){
      float r=sqrt(sq);
      float d=r-.081-.774*age;
      float wake=sin(d*118.)*exp(-173.*d*d)*(1.-smoothstep(.081,.86,age));
      kick+=wake*f/max(.05,r);
     }
     if(sq<.044&&w<.5){
      vec2 axis=vec2(-foot.w,foot.z);
      vec2 q=vec2(dot(f,foot.zw),dot(f,axis));
      float d=sole(q);
      float pad=1.-smoothstep(-footPixel,footPixel,d);
      float bars=sin((q.y-.6*abs(q.x))*337.);
      float lug=smoothstep(-.4,.25,bars)*(1.-smoothstep(.003,.013,footPixel));
      print=max(print,pad*(.73+.27*lug));
      float lip=1.-smoothstep(.001,.016,abs(d-.009));
      rim=max(rim,lip);
      vec2 grad=vec2(sole(q+vec2(.002,0.))-d,sole(q+vec2(0.,.002))-d);
      soleSlope+=(foot.zw*grad.x+axis*grad.y)*(.62*lip-.87*pad)*exp(-9300.*d*d)*230.;
     }
    }
   }
  }
  float stepped=cover;
  cover=sat(cover*(1.-.83*print)+.31*cover*rim);
  vec2 stoneUV=paving(p);
  vec2 stoneX=dFdx(stoneUV),stoneY=dFdy(stoneUV);
  vec2 streetUV=p*.286;
  vec2 streetX=dFdx(streetUV),streetY=dFdy(streetUV);
  float shape=(1.-smoothstep(3.,11.,dist))*uRelief*step(uBridge,.5);
  if(shape>.001&&w<.5&&cover<.98){
   // Traverse the scan from the nearest height, then intersect the
   // last two samples. Restrict this to unoccluded near-field stone.
   vec2 delta=paving(eye.xz)*(.025*shape*(1.-cover)/max(.16,eye.y));
   // Use the footprint only once per ray. Repeating anisotropic
   // sampling at every step is particularly wasteful at grazing angles.
   float width=float(textureSize(uNormal,0).x);
   float lod=max(0.,.5*log2(width*width*max(dot(stoneX,stoneX),dot(stoneY,stoneY)))-.331);
   float z=1.;
   vec2 at=stoneUV+delta*.445;
   float prev=1.,err=1.;
   for(int j=0;j<10;j++){
    prev=err;
    err=z-textureLod(uNormal,vec3(at,1.),lod).a;
    if(err<=.0)break;
    z-=.111111;
    at-=delta*.111111;
   }
   stoneUV=at+delta*(.111111*clamp(-err/max(.0001,prev-err),0.,1.));
  }
  vec3 raw=textureGrad(uColor,vec3(stoneUV,1.),stoneX,stoneY).rgb;
  vec4 stoneSample=textureGrad(uNormal,vec3(stoneUV,1.),stoneX,stoneY);
  vec3 nrm=stoneSample.rgb;
  vec4 asphalt=textureGrad(uNormal,vec3(streetUV,7.),streetX,streetY);
  vec3 tar=textureGrad(uColor,vec3(streetUV,7.),streetX,streetY).rgb;
  vec3 tarN=asphalt.rgb;
  vec3 grain=texture(uNormal,vec3(p*.483+vec2(.7,.46),7.)).xyz;
  float relief=.093*(fb(p*.68)-.5)+.098*(fb(p*1.96)-.5)+.088*(fb(p*8.01)-.5);
  float footprint=fb(p*vec2(.736,.318)+17.9)*.43+fb(p*1.761+vec2(2.3,71.4))*.21+.36*cloud;
  float pool=1.-smoothstep(.36,.557,footprint+.29*(tar.r-.105)+.073*detail.y+relief-.043*rut-.039*rime);
  float profile=nearFade*uRelief*step(uBridge,.5);
  pool=mix(pool,1.-smoothstep(.38,.581,footprint+.414*(asphalt.a-.61)+.18*(tar.r-.105)+.088*detail.y+1.21*relief-.045*rut-.039*rime),profile);
  pool=mix(pool,1.-smoothstep(.39,.694,footprint+relief-.032),commute*.86);
  float roughEdge=sat(4.*pool*(1.-pool));
  float gravel=sat(1.271-.782*tarN.z+.159*detail.x+.248*(scuff-.5));
  float snowIce=nearFade*(1.-smoothstep(.12,.7,cover))*(.45+.55*(1.-nrm.z));
  // Salt bonds to the crust where the snow meets wet stone. Its broken
  // edge gets sharper towards the camera while the wheel ruts stay wet.
  vec2 saltUV=(p+vec2(17.9,32.4))*.394;
  vec3 roadSalt=texture(uColor,vec3(saltUV,20.)).rgb;
  vec2 crystal=texture(uNormal,vec3(saltUV,20.)).rg-.5;
  float shore=nearFade*4.*cover*(1.-cover)*(1.-uRealm);
  cover=sat(cover+shore*1.556*(roadSalt.r-.17));
  vec3 pale=mix(vec3(.132,.157,.21),vec3(.55,.625,.706),sat(snowColor.r*1.25+cloud*.65+furrow*1.34));
  pale*=.581+.419*sat(nrm.z+furrow*1.32+detail.x*.7)+.13*(powder.z-.79);
  vec3 stone=raw*vec3(.56,.55,.523)*(.515+cloud*.71);
  vec3 chalk=texture(uColor,vec3(p*.194,6.)).rgb;
  vec3 wet=tar*vec3(.693,.756,.827)*(.893+chalk)*(.982-.528*pool);
  vec2 bump=mix((nrm.rg-.52)*.631*(1.-.69*snowIce)+.029*detail,(powder.xy-.569)*.537+.284*detail,cover);
  bump+=crystal*shore*.496;
  vec3 albedo=mix(stone,pale,cover)*(1.-print*.33);
  albedo=mix(albedo,roadSalt*.628,shore*.324);
  float gloss=mix(.91-.204*nrm.z,.13,cover);
  float reflectivity=mix(.672-.194*nrm.z,.011,cover)*(.713+cloud*.55);
  float blurWet=clamp(.171+.409*nrm.z+cover,.047,1.);
  // Crevices stay damp between worn, comparatively matt crowns.
  float low=1.-smoothstep(.16,.54,stoneSample.a);
  float melt=1.-smoothstep(.395,.661,.45*footprint+.58*stoneSample.a+relief-.053*rut-.084*tracks);
  // Twin runnels collect meltwater between the setts. Keep the polished
  // rail head legible even at grazing angles as the coach passes.
  float runoff=commute*(1.-smoothstep(.091,.824,rails+.239*(cloud-.5)));
  melt=mix(melt,.87+.127*pool,runoff);
  if(w<.5&&atKerb){
   albedo*=1.-tread.x*.137-.241*tread.w+.107*tread.y;
   bump=bump*(1.-tread.x*.48)+.24*tread.y*detail;
   gloss+=tread.x*.063;
   reflectivity*=1.+tread.x*.226-tread.z*.861;
  }
  float dry=profile*(1.-cover)*(1.-melt);
  float joint=profile*(1.-cover)*low;
  albedo*=(1.+.074*rim-.22*joint-.11*profile*melt*(1.-cover));
  bump+=soleSlope*stepped+.026*kick*melt*profile*(1.-cover);
  bump*=1.+dry*.37-profile*melt*.27*(1.-cover);
  gloss+=.118*profile*(1.-cover)*melt-.223*dry-.193*joint;
  reflectivity*=1.-dry*.63-joint*.51+.277*profile*(1.-cover)*melt;
  blurWet=clamp(blurWet+.311*dry-.232*profile*(1.-cover)*melt,.087,1.);
  float occlusion=1.-stoneEdge*.712*(1.-smoothstep(.019,.49,abs(shoulder+.036)));
  albedo*=1.-runoff*(.37+.19*cloud);
  bump=mix(bump,.178*bump+.022*(grain.rg-.51),runoff*(.684+.316*pool));
  gloss=mix(gloss,.961,runoff*.75);
  reflectivity=mix(reflectivity,.711,runoff*.76);
  blurWet=mix(blurWet,.098+.162*(1.-pool),runoff);
  float glow=0.;
  if(w>.5){
   vec2 plateUv=vec2(p.x*.57,p.y*.52+.43);
   vec3 grille=texture(uColor,vec3(plateUv,9.)).rgb;
   vec3 plate=texture(uNormal,vec3(plateUv,9.)).rgb;
   float drain=line(kerb-.61,.191,.024);
   float stripe=line(kerb-1.16,.037,.012)*step(.14,fract(p.y*.22))*smoothstep(.16,.75,cloud+chalk.x);
   albedo=mix(wet,grille*vec3(.55,.76,1.01),drain)+vec3(.35,.287,.154)*stripe;
   glow=line(kerb-.19,.016,.015)*step(.18,fract(p.y*.332));
   vec2 ripples=rain(p*1.162)+rain(p*2.+.72)+.138*kick;
   vec2 outflow=p-uRotor.xz;
   float radius=length(outflow);
   if(radius<4.6){
    float wash=smoothstep(.0,.987,radius)*(1.-smoothstep(1.48,4.6,radius));
    float bow=radius+(cloud-.5)*.176;
    float choppy=sin(bow*31.-uTime*21.)*.00317+sin(42.8*bow-uTime*25.)*.00251;
    ripples+=wash*(outflow*choppy/max(.12,radius)+(grain.xy-.49)*.099);
   }
   // Each pair of thrusters pushes an ellipse out through the puddles.
   if(abs(p.y-lineZ)<3.8&&abs(p.x-uCar.x)<7.){
    vec2 prop=vec2(abs(p.x-uCar.x+.12*uCar.y)-1.974,abs(p.y-lineZ)-.52);
    float whirl=length(prop)+.14*(cloud-.51);
    float gust=(1.-smoothstep(.514,2.597,whirl));
    vec2 drift=sign(vec2(p.x-uCar.x,p.y-lineZ))*prop/max(.13,whirl);
    ripples+=gust*((grain.rg-.493)*.244+drift*.016*sin(whirl*37.-uTime*28.6));
   }
   if(atKerb)ripples+=propWash(localAxle,park,uTime,grain.xy-.493,cloud-.5);
   vec2 aggregate=(tarN.xy-.498)*(.814-.635*pool)+(grain.xy-.498)*(.328-.234*pool)+.047*detail;
   aggregate+=profile*(grain.xy-.498)*(.232*roughEdge+.071)+.12*detail*roughEdge*profile;
   bump=mix(aggregate+pool*ripples*.547,(plate.xy-.5)*.77,drain);
   gloss=mix(.75+.16*gravel,.953,pool)-.14*drain;
   reflectivity=mix(.274,.623,pool)*(1.-.61*drain)*(1.+.212*pool*profile-.413*profile*(1.-pool));
   blurWet=clamp(.712-.392*pool+.51*(.619-gravel)+.179*drain+.151*profile*roughEdge,.054,.996);
   float chip=smoothstep(.161,.833,tar.r*3.85+fb(p*43.)*.43+.208*gravel-.163*scuff);
   float limit=market*step(-19.3,p.y)*step(p.y,17.79);
   float sideline=line(shoulder+.657,.057,.008)*stoneEdge;
   float yellow=line(shoulder+1.092,.033,.012)*stoneEdge;
   float axis=line(abs(p.x)-.131,.031,.008)*limit*(1.-step(.904,fract((p.y+1.28)*.221)));
   float crossing=line(p.y+15.281,.88,.027)*line(fract(p.x*1.6)-.5,.242,.012)*line(p.x,5.28,.10)*market;
   albedo=mix(albedo,vec3(.521,.459,.355),(.834*sideline+.554*crossing)*chip);
   albedo=mix(albedo,vec3(.63,.348,.112),(.938*yellow+.916*axis)*chip);
   reflectivity*=1.-.12*(sideline+yellow+axis+crossing);
   albedo*=1.-.32*tracks+.121*scuff;
  }
  if(uBridge>2.5){
   // Slabs are cut on a different bond to the carriageway stones.
   vec2 slab=p*vec2(1.071,1.517);
   slab.y+=floor(slab.x)*.5;
   vec2 cell=floor(slab),loc=fract(slab)-.5;
   vec2 gap=.5-abs(loc);
   float seam=1.-smoothstep(.0,.016,min(gap.x,gap.y));
   float key=.65+.51*hash12(cell+.33);
   float salt=smoothstep(.25,.71,cloud+.061*detail.x+furrow);
   float fresh=(1.-w)*smoothstep(.44,.74,.68*salt+.16*(1.-wind)+.114*powder.x+.181*line(kerb,.216,.61));
   fresh*=1.-sat(print);
   vec3 cement=chalk*key*vec3(.48,.517,.581)*(.747+.192*salt);
   albedo=mix(cement*(1.-seam*.79),pale,fresh);
   gloss=mix(.64+.17*salt,.21,fresh);
   bump=mix(vec2(key-1.)*.019+detail*.066+.081*seam*sign(loc)*step(gap.xy,gap.yx),.274*(powder.xy-.569)+.169*detail,fresh);
   glow=0.;cover=fresh;blurWet=.75;
   reflectivity=(.086+.127*pool)*(.963-.754*fresh);
  }else if(uBridge>1.5){
   // Polished black limestone, bookmatched across the nave. Each tile has
   // a mitred edge, little height changes and a separate vein direction.
   vec2 tile=p*vec2(.859,.812);
   vec2 cell=floor(tile);
   vec2 local=fract(tile);
   float key=hash12(cell+vec2(15.2,3.1));
   vec2 bevel=min(local,1.-local);
   float m=min(bevel.x,bevel.y);
   float edge=1.-smoothstep(.004,.016,m);
   float accent=mod(cell.x+cell.y,2.);
   float stripe=abs(abs(p.x)-2.24);
   float goldLine=line(stripe-.126,.015,.018)+line(stripe,.031,.015);
   float vein=fb(vec2(abs(p.x)*1.14+p.y*.45,p.y)*.72+vec2(13.6,1.72)*key);
   vein=abs(vein-.43+.057*detail.y);
   float calcite=.22*exp(-44.*vein)+.11*exp(-12.*vein);
   vec3 dark=mix(vec3(.078,.083,.108),vec3(.028,.038,.05),w);
   vec3 lightStone=mix(vec3(.293,.267,.224),vec3(.052,.083,.106),w);
   albedo=mix(dark,lightStone,accent*(.66-.33*smoothstep(2.4,3.,abs(p.x))));
   albedo*=.547+.33*key+chalk*.73;
   albedo+=vec3(calcite*.36);
   albedo=mix(albedo,vec3(.427,.247,.084),sat(goldLine)*.93);
   albedo*=1.-edge*.691;
   bump=.032*detail+.008*vec2(key-.5,hash12(cell)-.5)+.097*sign(local-.5)*(1.-smoothstep(vec2(.0),vec2(.012),bevel));
   gloss=.887-.29*edge-.126*key;
   reflectivity=(.477+.146*key-.092*accent)*(1.-.839*edge);
   glow=w*goldLine*.31;cover=0.;blurWet=.11+.201*key;
  }else if(uBridge>.5){
   // Worn timber boards in the snow become open steel grilles in Glitch.
   vec2 ribbon=vec2(p.x*.489,p.y*.774);
   vec3 deck=texture(uColor,vec3(ribbon,w>.5?9.:3.)).rgb;
   vec3 reliefN=texture(uNormal,vec3(ribbon,w>.5?9.:3.)).rgb;
   float pit=line(fract(p.y*2.74)-.5,.013,.031);
   float tie=line(fract(p.y*.47)-.5,.024,.009)*line(kerb-.38,.084,.026);
   float snowTrack=(1.-w)*smoothstep(.429,.661,slush+.127*(1.-smoothstep(.11,.71,kerb))+.046*detail.x+furrow);
   snowTrack*=1.-sat(print);
   vec3 zinc=deck*vec3(.63,.853,.94);
   vec3 oak=deck*vec3(.744,.624,.49);
   albedo=mix((w>.5?zinc:oak)*(1.-pit*.66),pale*.963,snowTrack);
   albedo=mix(albedo,vec3(.21,.176,.117),tie);
   bump=mix((reliefN.xy-.5)*.36,(powder.xy-.5)*.26,snowTrack);
   gloss=mix(.406+.263*w,.179,snowTrack);
   reflectivity=.046+.19*w;
   glow=line(kerb-.42,.014,.012)*w;
  }
  float crest=0.;
  if(abs(uPulse.w)<.75){
   vec3 D=vPosition-uPulse.xyz;
   float elapsed=abs(uPulse.w)-arrival(length(D));
   float v=sin(elapsed*224.+bump.x*2.);
   float fade=exp(-abs(elapsed)*27.);
   float slope=v*fade;
   bump+=D.xz/max(.72,length(D.xz))*slope*.44;
   crest=(.754+.22*v)*fade*fade*fade;
  }
  vec3 N=normalize(planeN+vec3(bump.x,0.,bump.y)*(.35+.65*nearFade));
  vec3 result=incident(vPosition,N,eye,gloss,albedo,.06);
  float f=pow(1.-sat(dot(N,eye)),3.7);
  vec3 refDir=reflect(-eye,N);
  vec3 skyline=mix(vec3(.039,.074,.172),vec3(.155,.065,.033),w)*(.6+.38*refDir.y);
  vec3 onPlane=vPosition-uPlane*dot(uPlane,vPosition-vec3(0.,vPosition.y,uPlayer.z));
  vec4 clip=uMirrorView*vec4(onPlane,1.);
  vec2 uv=clip.xy/max(.01,clip.w)*.5+.5;
  vec2 slope=vec2(dot(vec3(bump.x,0.,bump.y),vec3(viewMatrix[0].x,viewMatrix[1].x,viewMatrix[2].x)),
                  dot(vec3(bump.x,0.,bump.y),vec3(viewMatrix[0].z,viewMatrix[1].z,viewMatrix[2].z)));
  vec2 rip=slope*vec2(.168,.48)*(.213+blurWet)*(.57+.43*nearFade);
  float amount=nearFade*uMirrorEnabled*step(.0,clip.w)*smoothstep(.0,.04,min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y)));
  vec3 reflected=skyline;
  if(amount>0.)reflected=mix(skyline,roughMirror(uv,rip,blurWet,1.-sat(dot(N,eye)),nearFade),amount);
  if(abs(p.y-lineZ)<3.5){
   vec2 below=vec2(abs(p.x-uCar.x),abs(p.y-lineZ));
   float contact=1.-smoothstep(.17,1.681,length(max(vec2(0.),below-vec2(2.561,.641))));
   occlusion*=1.-contact*mix(.417,.115,w);
   occlusion*=1.-.463*(1.-smoothstep(.09,.188,rails))*market;
  }
  result=mix(result,reflected,reflectivity*mix(.359,.946,f))*occlusion;
  result+=vec3(.03,.62,.84)*glow;
  result+=fractureColor(w)*crest*(.082+.192*gloss);
  if(atKerb){
   vec2 inner=max(vec2(0.),abs(localAxle)-vec2(.768,1.861));
   float penumbra=dot(inner,inner);
   float mask=.444*exp(-3.614*penumbra)+.344*exp(-12.*penumbra);
   result*=(1.-tread.z*.833)*(1.-mask*(1.-.242*w));
  }
  result*=.64+.36*smoothstep(.01,.55,kerb);
  if(w<.5){
   float sparkle=smoothstep(.73,.98,fb(p*160.))*sat(dot(N,uSun)+.5);
   result+=vec3(.24,.24,.22)*nearFade*pow(sparkle,3.)*cover;
  }else{
   result+=vec3(.0,.071,.098)*exp(-5.*kerb);
  }
  vec2 v=vTrack.xz-uPlayer.xz;
  float occ=gaussian(v*vec2(2.05,1.3));
  result+=mix(vec3(.42,.113,.034),vec3(.019,.243,.34),w)*exp(-1.844*length(v))*uPlayer.w*uPlayer.w;
  // Preserve the street reflection between Mei's feet. Analytic
  // contact follows both heels and toes as the boot rolls off the road.
  result*=1.-occ*.451*exp(-2.764*abs(uPlayer.y-vPosition.y));
  if(occ>.001){
   for(int j=0;j<4;j+=2){
    vec3 a=uSoles[j],b=uSoles[j+1];
    vec2 e=b.xz-a.xz;
    float t=clamp(dot(vPosition.xz-a.xz,e)/max(.0001,dot(e,e)),0.,1.);
    vec3 d=mix(a,b,t)-vPosition;
    float gap=max(.0,d.y);
    float radius=.063+.011*t+.42*gap;
    float touch=exp(-dot(d.xz,d.xz)/(radius*radius)-8.71*gap);
    result*=1.-.879*touch;
   }
  }
  for(int j=0;j<3;j++){
   vec3 a=others[j];
   result*=1.-.75*gaussian((vPosition.xz-a.xz)*vec2(1.5,.92)/max(.02,a.y));
  }
  gl_FragColor=vec4(result,1.);
 }
`

export const bootPoints=[3324,2165,32380,33418]
export class Street{
 constructor(field,mirror){
  this.index=0
  this.realm=field.w||0
  this.uniforms={
   ...field.uniforms,...mirror.uniforms,
   uCar:{value:new T.Vector3(-83,0,0)},
   uRotor:{value:new T.Vector3(0,0,-1040)},
   uRelief:{value:1},
   uPrintBounds:{value:new T.Vector4(1,1,-1,-1)},
   printTime:{value:new Float32Array(14).fill(-12)},
   prints:{value:Array.from({length:14},()=>new T.Vector4(0,-1000,1,0))},
   uSoles:{value:Array.from({length:4},()=>new T.Vector3(0,-1000,-1000))},
   others:{value:Array.from({length:3},()=>new T.Vector3(0,0,-1000))}
  }
  this.cache=new Map()
 }
 material(width,bridge=false,indoor=false,walk=false){
  const id=walk?2000+width:indoor?1000+width:bridge?-width:width
  if(!this.cache.has(id)){
   const defines=bridge?{}:{ROAD_LAYER:this.realm}
   const m=lit({name:'Frozen surface',defines,vertexShader,fragmentShader},
    {...this.uniforms,uLane:{value:width},uBridge:{value:walk?3:indoor?2:bridge?1:0}})
   this.cache.set(id,m)
  }
  return this.cache.get(id)
 }
 step(g,shoe){
  const i=this.index++%14
  this.uniforms.printTime.value[i]=g.age
  const sign=i%2?1:-1,yaw=shoe?.yaw??g.heading+sign*.091
  const x=shoe?.x??g.x+sign*.109*Math.cos(yaw)
  const z=shoe?.z??g.z-sign*.109*Math.sin(yaw)
  const prints=this.uniforms.prints.value
  const mark=prints[i].set(x,z,Math.cos(yaw),-Math.sin(yaw))
  // Strictly enclose the largest squared-distance test (.68) in both
  // shader stages. Rebuild on replacement, never every frame.
  let l=x,b=z,r=x,t=z
  for(let j=0;j<Math.min(this.index,prints.length);j++){
   const p=prints[j]
   l=Math.min(l,p.x);b=Math.min(b,p.y);r=Math.max(r,p.x);t=Math.max(t,p.y)
  }
  this.uniforms.uPrintBounds.value.set(l-.83,b-.83,r+.83,t+.83)
  return mark
 }
 soles(mesh){
  const v=this.uniforms.uSoles.value
  // Heel and toe vertices on the production boot. Sample the skin with
  // the same bone matrices used for this frame, including stair poses.
  for(let i=0;i<4;i++)mesh.getVertexPosition(bootPoints[i],v[i]).applyMatrix4(mesh.matrixWorld)
 }
 update(foes){
  for(let j=0;j<3;j++){
   const o=foes[j].root,p=o.position
   this.uniforms.others.value[j].set(p.x,o.visible?o.scale.y:0,p.z)
  }
 }
 reset(){
  this.index=0
  this.uniforms.uPrintBounds.value.set(1,1,-1,-1)
  this.uniforms.printTime.value.fill(-12)
  for(const p of this.uniforms.prints.value)p.set(0,-1000,1,0)
 }
}
