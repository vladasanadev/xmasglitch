import * as T from 'three'

const turbulence=`
 float hash(vec3 p){
  p=fract(p*.1031);p+=dot(p,p.yzx+33.33);
  return fract((p.x+p.y)*p.z);
 }
 float noise(vec3 p){
  vec3 i=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(
   mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),
       mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
   mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),
       mix(hash(i+vec3(0,1,1)),hash(i+1.),f.x),f.y),f.z);
 }
 float cloud(vec3 p){
  float f=.535*noise(p)+.26*noise(p*2.11+4.8);
  f+=.137*noise(p*4.46)+.068*noise(p*8.16);
  return f;
 }
`

export function sky(city){
 const w=city.w
 const dome=new T.SphereGeometry(1,56,29)
 const u={...city.field.uniforms,panorama:{value:w?city.assets.city.ruin:city.assets.city.bay}}
 const vertexShader=`
  varying vec3 dir;
  void main(){
   dir=position;
   vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
   gl_Position=p.xyww;
  }
 `
 const fragmentShader=`
  varying vec3 dir;
  uniform float uTime,uRealm;
  uniform sampler2D panorama;
  uniform vec3 uSun;
  `+turbulence+`
  void main(){
   vec3 d=normalize(dir);
   float h=max(.0,d.y);
   float band=exp(-4.99*h);
   float glow=clamp(dot(d,uSun),.0,1.);
   float a=uTime*.0062;
   vec3 p=vec3(d.xz*(3.12/(h+.17)),.33)*vec3(.88,1.61,1.);
   p.x+=a;p.z+=a*.22;
   float cirrus=cloud(p*.63);
   float cover=smoothstep(.318,.721,cirrus);
   float chaos=cloud(p*vec3(1.48,2.23,2.2)+vec3(a*.68,0.,cirrus*.39));
   float r=clamp(cirrus+chaos*.32,.0,1.);
   vec3 col;
   if(uRealm>.5){
    vec3 haze=mix(vec3(.042,.031,.066),vec3(1.05,.245,.054),band);
    haze+=vec3(1.04,.165,.021)*pow(glow,3.12);
    vec3 cloudCol=mix(vec3(.081,.032,.035),vec3(1.06,.249,.043),1.-smoothstep(.45,.95,r));
    cloudCol*=.45+pow(glow,4.)*.51+band*.74;
    col=mix(haze,cloudCol,.914*cover);
    col+=vec3(1.39,.512,.061)*pow(glow,32.)+vec3(2.87,1.97,.71)*pow(glow,122.);
   }else{
    vec3 haze=mix(vec3(.0027,.009,.043),vec3(.208,.211,.379),band);
    vec3 cloudCol=mix(vec3(.017,.041,.119),vec3(.35,.215,.233),band+clamp(glow-.58,.0,1.));
    col=mix(haze,cloudCol*(.46+.92*chaos),cover*.91);
    col+=vec3(.37,.36,.37)*pow(glow,27.)+vec3(.428,.387,.236)*pow(glow,96.);
    // Aurora curtains see through the higher cloud banks.
    float curtain=.438+.114*sin(3.*d.x+d.z*5.+sin(6.*d.x)+a*1.8)+.11*(chaos-.51);
    float swath=exp(-13.*abs(curtain-h))*(.68+.32*sin(d.x*68.+d.z*8.+p.z));
    col+=mix(vec3(.017,.281,.164),vec3(.171,.067,.413),smoothstep(.28,.81,h))*swath*(1.-cover)*.79;
    float pins=pow(hash(floor(d*468.)),59.);
    pins*=1.-smoothstep(.03,.43,length(fract(d*468.)-.5));
    col+=vec3(.802,.963,1.42)*pins*(1.-cover)*smoothstep(0.,.33,d.y);
   }
   col=mix(vec3(.017,.024,.04),col,smoothstep(-.216,.05,d.y));
   // A distant photographic coast behind the volumetric megastructures.
   // Mirror the two ends to keep the 360-degree orbital seam continuous.
   float bearing=atan(d.x,-d.z);
   // Frame the eclipse over the left parapet and clear the Spring Bamboo
   // when looking back across the water from the ferry.
   float pan=mix(-.057,-.052+.189*smoothstep(.0,.95,d.z),uRealm);
   float az=asin(sin(bearing+pan))/3.14159265+.5;
   float py=asin(clamp(d.y,-1.,1.));
   float height=.265+.849*py+uRealm*mix(-.056,.116,smoothstep(-.35,.93,d.z));
   // Remap the circular negative in angular space instead of stretching
   // the sun with the equirectangular skyline.
   vec2 uv=vec2(az,height);
   vec2 centre=vec2(.4043,.677);
   vec2 radial=uv-centre;
   float local=1.-smoothstep(.069,.246,length(radial*vec2(3.,1.)));
   uv+=uRealm*local*radial*mix(vec2(.135,.58),vec2(.232,.43),smoothstep(-.5,.68,d.z));
   vec3 waterline=texture2D(panorama,clamp(uv,.004,.996)).rgb;
   float dSun=length((uv-centre)*vec2(3.,1.));
   float occult=(1.-smoothstep(.072,.086,dSun))*uRealm;
   waterline*=1.-.821*occult;
   waterline+=uRealm*vec3(1.69,.73,.154)*exp(-abs(dSun-.089)*322.);
   // The coast plate lives at infinity. Give it a separate low bank so
   // the skyline sinks into the same mist as the physical pier.
   if(uRealm>.5){
    float rim=exp(-abs(dSun-.092)*39.);
    float marine=exp(-pow(abs(py-.049)*5.65,1.52));
    float eddy=.74+.25*cirrus+.16*chaos;
    float body=1.-smoothstep(.06,.353,abs(py-.12));
    float haze=clamp((.305*marine+.062*body)*eddy,0.,.515);
    waterline=mix(waterline*vec3(.879,.856,.904),vec3(.52,.189,.074),haze);
    waterline+=vec3(.119,.044,.014)*rim;
   }
   float upper=smoothstep(.579,.87,py);
   float drift=.921+.12*cirrus;
   vec3 plate=waterline*mix(1.08,1.23,uRealm)*drift+vec3(.003,.008,.009);
   col=mix(plate,col*mix(vec3(.32,.73,.64),vec3(.69,.57,.54),uRealm),upper);
   gl_FragColor=vec4(col,1.);
  }
 `
 const o=new T.Mesh(dome,new T.ShaderMaterial({name:'Winter atmosphere',vertexShader,fragmentShader,
  side:T.BackSide,depthWrite:false,uniforms:u}))
 o.renderOrder=5;o.frustumCulled=false;city.root.add(o)
 const light=new T.SphereGeometry(w?19:10.8,48,28)
 const orb=new T.Mesh(light,new T.ShaderMaterial({name:w?'Sun':'Moon',uniforms:u,
  vertexShader:`
   uniform vec3 uSun;
   varying vec3 n;
   void main(){
    n=normal;
    gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*(position+uSun*297.),1.);
    gl_Position.z=gl_Position.w*.99999954;
   }`,fragmentShader:`
    varying vec3 n;
    uniform float uRealm;
    `+turbulence+`
    void main(){
     vec3 p=normalize(n);
     float maria=cloud(p*6.)+.148*noise(p*78.);
     float lit=clamp(.73+dot(p,vec3(-.35,.37,.33)),.0,1.);
     vec3 pearl=vec3(2.14,1.91,1.48)*lit*(.54+.87*maria);
     gl_FragColor=vec4(mix(pearl,vec3(5.7,2.87,.63),uRealm),1.);
    }
   `}))
 orb.frustumCulled=false;if(!w)city.root.add(orb)
}
