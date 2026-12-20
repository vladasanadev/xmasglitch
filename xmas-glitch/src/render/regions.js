// Metres to texels. Six overlapping regions share a single filterable volume.
// Adjacent regions have a margin of at least one cell on every sampled edge.
export const regions=[
 //   start x,y,z       pitch     nx,ny,nz         atlas x,z
 [-27,  -.75, -28,      .375, 144,56,154,      0,0   ],
 [-18,    -1, -78,      .5,    72,56,110,      0,154 ],
 [-18,    -3, -134,     .5,    72,56,76,      72,154 ],
 [-14.4,   4, -277,     .4,    72,56,180,      0,264 ],
 [-16.2,   4, -336,     .45,   72,56,145,     72,230 ],
 [-16.2,  -4, 23.1,     .45,   72,56,69,      72,375 ]
]
export const atlasSize=[144,56,444]
export const fieldProjection=regions.map(([x,y,z,p,a,b,c,x0,z0],i)=>{
 return `
  if(P.z>${(z+p*.51).toFixed(4)}&&P.z<${(z+(c-.51)*p).toFixed(4)}&&abs(P.x)<${(-x-p*.51).toFixed(4)}){
   vec3 t=(P-vec3(${x.toFixed(4)},${y.toFixed(4)},${z.toFixed(4)}))/${p.toFixed(5)};
   vec3 base=vec3(${x0}.0,0.,${z0}.0);
   vec3 extent=vec3(${a}.0,${b}.0,${c}.0);
   float edge=min(min(t.x,extent.x-t.x),min(t.z,extent.z-t.z));
   float amount=smoothstep(.51,3.67,min(edge,extent.y-t.y));
   vec3 pos=clamp(t,vec3(.5),extent-.5);
   #ifdef AIR_BOUNDARY
    vec4 texel=irradianceOfAir((base+pos)/volumeSize,at);
   #else
    vec4 texel=texture(uIrradiance,(base+pos)/volumeSize);
   #endif
   vec4 irr=vec4(texel.rgb*texel.rgb*2.811,texel.a);
   light=mix(light,irr,amount);
  }`
}).join('')
export const volumeGLSL=`
precision highp sampler3D;
uniform sampler3D uIrradiance;
uniform float uBaked;
const vec3 volumeSize=vec3(${atlasSize.map(a=>a+'.0').join(',')});
#ifdef AIR_BOUNDARY
 uniform sampler3D former;
 uniform vec4 localPulse;
 uniform float slow;
 vec4 irradianceOfAir(vec3 p,float t){
  if(t>.998)return texture(uIrradiance,p);
  if(t<.002)return texture(former,p);
  return mix(texture(former,p),texture(uIrradiance,p),t);
 }
#endif
vec4 indirectAt(vec3 P){
 #ifdef AIR_BOUNDARY
  float at=1.;
  if(localPulse.w<.57){
   float arrival=.071*sqrt(min(53.,distance(P,localPulse.xyz)));
   at=slow>.5?smoothstep(.0,.56,localPulse.w):
    smoothstep(max(0.,arrival-.046),arrival+.046,localPulse.w);
  }
 #endif
 vec4 light=vec4(.0,.0,.0,.83);
 if(uBaked<.5)return light;
 ${fieldProjection}
 return light;
}`
