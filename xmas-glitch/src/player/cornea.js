import * as T from 'three'

// Concentrate rings at the front pole. The transparent bulge and iris are
// evaluated on opposite sides of a refracting interface, avoiding a pair
// of nearly coplanar transparent spheres and their depth-order artefacts.
function sphere(radial,rings){
 const g=new T.SphereGeometry(1,radial,rings).rotateX(Math.PI/2)
 const p=g.attributes.position,n=g.attributes.normal
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  if(z<.899)continue
  const d=Math.max(0,1.-(x*x+y*y)/.191)
  // Analytic meridian gradient avoids a star at the common pole.
  const m=1+z*.048*3.36/.191*Math.pow(d,.68)
  const len=Math.hypot(m*x,m*y,z)
  p.setZ(i,z+.048*Math.pow(d,1.68))
  n.setXYZ(i,m*x/len,m*y/len,z/len)
 }
 return g
}

const close=sphere(58,54),street=sphere(24,18)
export const globe=principal=>principal?close:street

const vertex=`
 varying vec3 eyeLocal,eyeX,eyeY,eyeZ;
 varying vec2 socket;
 uniform vec4 headFromIris;
 uniform vec2 eyelid;
`
const lens=`
 vec3 sight=normalize(vViewPosition);
 mat3 toView=mat3(eyeX,eyeY,eyeZ);
 vec3 ray=refract(-sight,normalize(vNormal),.746);
 vec3 inward=ray*toView;
 // The iris sits behind the limbus. The aperture becomes elliptical
 // and shifts off-centre when seen from the side.
 float path=clamp((eyeLocal.z-.907)/max(.237,-inward.z),0.,.347);
 vec2 irisUV=eyeLocal.xy+path*inward.xy;
 float r=length(irisUV)*.995;
 float a=atan(irisUV.y,irisUV.x);
 float aa=clamp(fwidth(r)*.384,.001,.055);
 float angleOffset=eyelid.x*.861;
 float turn=a+.033*sin(7.*a+5.*r)+.016*sin(a*4.-r*14.)+angleOffset;
 float ray1=sin(28.*turn+radialNoise(13.*turn)*2.);
 float ray2=sin(72.*turn+33.*r+1.4*sin(27.*a));
 float rays=sin(163.*turn-42.*r+.886*ray2);
 float radial=clamp((r-pupil)/(.345-pupil),0.,1.);
 float detail=1.-smoothstep(.004,.029,aa);
 float spokes=.53*ray1+(.365*ray2+.388*rays)*detail;
 float crypts=.673*sin(turn*53.+7.*r+1.78*ray1)+.327*sin(turn*139.+r*141.+rays);
 float fibre=.39*crypts+.43*abs(sin(a*7.624+4.*radial))+.18*rays;
 float band=sin(52.*radial+1.35*ray1+sin(a*6.));
 float collarette=1.-smoothstep(.014,.047,abs(radial-.33+spokes*.131));
 float enamel=1.-smoothstep(.275,.36,r+.01*spokes);
 vec3 gold=vec3(.186,.068,.013)*(.2+.54*collarette+.144*ray1);
 vec3 stroma=iris*(.643+.294*spokes+.194*fibre+.104*sin(a*19.+r*18.)+.204*collarette);
 stroma+=gold*(1.-radial);
 stroma+=vec3(.031,.036,.033)*smoothstep(.34,.659,radial);
 stroma*=1.+detail*(.223*crypts+.067*band*smoothstep(.56,.81,radial));
 stroma*=.117+.883*enamel;
 stroma*=.51+.572*smoothstep(-.191,.176,-eyeLocal.y);
 stroma=mix(vec3(.0018,.0012,.0014),stroma,smoothstep(pupil-aa,pupil+.014+aa,r));
 // Occlusion by both lids, the wet pink margin and the tiny branching
 // vessels towards each corner. Keep the iris, sclera and gloss separate.
 // Light trapped under the lid is measured on the socket, in the
 // head's local axes. It stays against the lid as the iris rotates.
 float x=socket.x;
 float arch=.29+.039*x-.471*x*x+.058*x*x*x;
 float bottom=-.335+.024*x+.224*x*x-.04*x*x*x;
 float gap=mix(arch,bottom+.011,eyelid.y)-socket.y;
 float penumbra=.171+.829*smoothstep(-.029,.344,gap);
 // Light passing through little groups of lashes at grazing incidence.
 float shadow=sin(x*53.+3.*sin(x*7.)+2.4*gap)+.46*sin(x*86.-6.9*gap);
 penumbra*=1.-.135*(1.-smoothstep(.013,.157,gap))*smoothstep(.3,1.31,shadow);
 float lid=penumbra*(.616+.384*smoothstep(-.028,.115,socket.y-bottom));
 float fringe=smoothstep(.322,.828,length(socket));
 vec3 white=mix(vec3(.41,.403,.385),vec3(.359,.166,.151),fringe);
 float margin=max(abs(socket.y+.015)*2.66,abs(socket.x));
 white*=1.-.24*smoothstep(.49,.87,margin);
 float artery=a*34.+12.*r+2.*sin(5.*a)+sin(r*31.+a*3.);
 float twig=sin(artery)+.103*sin(53.*r+6.*a);
 white.gb*=1.-.143*smoothstep(.918,1.001,twig)*fringe;
 float sclera=smoothstep(.325-aa,.385+aa,r+.006*spokes+.003*crypts);
 float swash=(1.-smoothstep(.002,.034,abs(socket.y-bottom-.007)))*smoothstep(.04,.79,1.-abs(x));
 white+=vec3(.131,.048,.036)*swash;
 white.gb*=vec2(.841,.818)+vec2(.159,.182)*smoothstep(.078,.235,gap);
 diffuseColor.rgb=lid*mix(stroma,white,sclera);
 totalEmissiveRadiance+=lid*mix(.083*stroma,.034*vec3(.56,.642,.723),sclera);
`
const glint=`
 // Corneal reflection travels with the actual eye, local shop windows,
 // sky, key and bounce. Integrate smaller highlights across the pixel.
 vec3 normalWS=normalize((vec4(normal,0.)*viewMatrix).xyz);
 vec3 viewerWS=normalize(cameraPosition-worldSample);
 vec3 beam=reflect(-viewerWS,normalWS);
 float incidence=clamp(dot(viewerWS,normalWS),.0,1.);
 float glazing=.023+.417*pow(1.-incidence,5.);
 vec3 reflected=localSpecular(worldSample,beam,.024);
 float footprint=min(.581,.326*length(fwidth(beam)));
 float spot=reflex(beam,uPortraitDir,.053,footprint);
 // A reflected window spans a larger solid angle than a single bulb.
 // Resolve the lights in the frame only when the cornea is close.
 vec3 windowDir=normalize(viewerWS*.61+uPortraitDir*.39+vec3(0.,.077,0.));
 vec3 frame=normalize(cross(windowDir,vec3(0.,1.,0.)));
 vec2 coord=vec2(dot(beam,frame),dot(beam,cross(frame,windowDir)));
 vec2 bounds=vec2(.071,.098);
 float border=max(abs(coord.x)-bounds.x,abs(coord.y)-bounds.y);
 float blur=.009+footprint;
 float glass=(1.-smoothstep(-blur,blur,border))*smoothstep(.95,1.,dot(beam,windowDir));
 float divisions=smoothstep(.001,.008+footprint,abs(coord.x-.014))*smoothstep(.001,.009+footprint,abs(coord.y+.028));
 float panel=glass*mix(.118+.882*divisions,.687,smoothstep(.015,.061,footprint));
 panel*=.008/(.008+footprint*footprint);
 vec3 softbox=normalize(uPortraitDir+vec3(0.,.142,0.));
 float wide=reflex(beam,softbox,.31,footprint);
 float fill=reflex(beam,uBounceDir,.034,footprint);
 vec3 sparkle=uPortraitC*(spot*.097+panel*.774+wide*.026)*(.388+.612*occHair)+uBounceHue*fill*.19;
 sparkle=mix(sparkle,vec3(max(max(sparkle.r,sparkle.g),sparkle.b)),.481);
 // Cool fill from the street just above the lower meniscus.
 vec3 road=normalize(viewerWS+vec3(.0,.158,.0)+(uBounceDir-viewerWS)*.147);
 float street=reflex(beam,road,.071,footprint);
 float softPin=reflex(beam,road,.088,footprint);
 sparkle+=street*(vec3(.754,.824,.919)+uBounceHue*.127)*uStaging.w;
 sparkle+=softPin*vec3(.947,.987,1.1)*(.03+.97*smoothstep(.008,.063,footprint));
 sparkle*=staged;
 #if NUM_DIR_LIGHTS>0
  vec3 skyRay=normalize((vec4(directionalLights[0].direction,0.)*viewMatrix).xyz);
  sparkle+=directionalLights[0].color*.118*reflex(beam,skyRay,.061,footprint);
 #endif
 // The smooth surface is a single optical interface. Remove the
 // dielectric lobe from the underlying sclera and retain its diffuse light.
 outgoingLight=(totalDiffuse+totalEmissiveRadiance)*.912;
 float lashCut=smoothstep(-.058,.042,gap);
 vec3 worldReflection=min(reflected,vec3(1.81))*uProbeWeight*min(.29,glazing*2.49);
 outgoingLight+=(.083+.917*lashCut)*(worldReflection+sparkle);
 outgoingLight+=swash*lashCut*vec3(.009,.007,.006);
`

export function eyes(tone,pupil,side){
 const material=new T.MeshStandardMaterial({roughness:.179})
 const orbit=material.userData.orbit={value:new T.Quaternion()}
 const lid=material.userData.lid={value:new T.Vector2(side,0)}
 material.onBeforeCompile=shader=>{
  shader.uniforms.iris={value:new T.Color(tone)}
  shader.uniforms.pupil=pupil
  shader.uniforms.headFromIris=orbit
  shader.uniforms.eyelid=lid
  shader.vertexShader=vertex+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   eyeLocal=position;
   eyeX=normalize(modelViewMatrix[0].xyz);
   eyeY=normalize(modelViewMatrix[1].xyz);
   eyeZ=normalize(modelViewMatrix[2].xyz);
   vec3 q=headFromIris.xyz;
   vec3 radial=normalize(position);
   socket=(radial+2.*cross(q,cross(q,radial)+headFromIris.w*radial)).xy;
   socket.x*=eyelid.x;`)
  shader.fragmentShader=vertex+`
   uniform float pupil;
   uniform vec3 iris;
   float radialNoise(float a){
    return .709*sin(1.47*a+1.926*sin(a))+.291*sin(a*5.29);
   }
   float reflex(vec3 r,vec3 toLight,float width,float pixel){
    vec3 delta=r-toLight;
    float blur=width*width+pixel*pixel;
    return exp(-dot(delta,delta)/blur)*width*width/blur;
   }
  `+shader.fragmentShader
   .replace('#include <map_fragment>',`#include <map_fragment>${lens}`)
   .replace('#include <opaque_fragment>',glint+'\n#include <opaque_fragment>')
 }
 material.customProgramCacheKey=()=> 'aqueous'
 return material
}
