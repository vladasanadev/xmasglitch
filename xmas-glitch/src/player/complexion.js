// Work in the unmorphed frame, in metres. Pores and pigment must follow a
// smile. Fade the finest mesostructure before it aliases at walking distance.
export const skinGLSL=`
 vec3 scatterSeed(vec2 p){
  vec3 h=fract(p.xyx*vec3(.10313,.10301,.09731));
  h+=dot(h,h.yzx+33.33);
  return fract((h.xxy+h.yzz)*h.zyx);
 }
 float dermis(vec2 p){
  vec2 id=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  vec2 a=vec2(1.,0.);
  return mix(mix(scatterSeed(id).x,scatterSeed(id+a).x,f.x),
             mix(scatterSeed(id+a.yx).x,scatterSeed(id+1.).x,f.x),f.y);
 }
 float stipple(vec2 uv,float footprint,float frequency,float limit){
  vec2 h=uv*frequency,id=floor(h),p=fract(h)-.5;
  vec3 v=scatterSeed(id);
  vec2 delta=p-(v.xy-.5)*.624;
  float r=.013+.146*pow(max(.001,v.z),5.);
  float width=clamp(footprint*frequency*.6,.027,.287);
  float sm=1.-smoothstep(r-width,r+width,length(delta*vec2(1.,1.28)));
  float power=smoothstep(limit,1.,v.z);
  return sm*power*(1.-smoothstep(.24,.81,footprint*frequency));
 }
 void complexion(vec3 point,float lip,float wet,float tint,inout vec3 tone,out float relief,out float oil){
  float under=1.6355-point.y;
  float u=abs(point.x);
  float mask=smoothstep(-.011,.077,point.z+u*.272);
  float orbit=length(vec2((u-.033)*.747,under));
  float exposed=mask*(1.-lip*.775)*(1.-wet*.85);
  vec2 skin=vec2(point.x*(1.+.71*u)-point.z*point.x*3.77,point.y-.04*u+.092*point.z);
  float size=length(fwidth(skin))*.732;
  float near=1.-smoothstep(.000393,.00177,size);
  float fine=1.-smoothstep(.000136,.000438,size);
  float warmth=dermis(skin*201.)*.52+dermis(skin*403.)*.32+dermis(skin*97.)*.16;
  float fleck=dermis(skin*773.);
  float cheek=exp(-1582.*pow(abs(under-.027),2.)-1756.*pow(abs(u-.038),2.));
  float blush=(.721*cheek+.464*exp(-1690.*pow(abs(under-.039),2.)-2523.*u*u))*exposed;
  vec2 fuv=skin+vec2(warmth,fleck)*.0005;
  float dust=stipple(fuv, size,186.,.721)+.64*stipple(fuv.yx,size,368.,.825);
  float flecks=exp(-2845.*pow(abs(under-.026),2.))+.122;
  float speckle=dust*flecks*exposed*tint;
  tone*=1.+(.337*(warmth-.5)+.158*near*(fleck-.5))*exposed;
  tone*=1.-clamp(speckle,0.,1.)*vec3(.395,.563,.618);
  tone*=1.+vec3(.064,-.113,-.097)*blush;
  float nose=exp(-2724.*u*u-577.*pow(abs(under-.028),2.));
  float brow=exp(-1868.*pow(abs(under+.038),2.));
  float tZone=clamp(.84*nose+.558*brow,0.,1.);
  float ridge=dermis(vec2(point.x*1503.+21.*point.z,point.y*213.));
  float cell=dermis(skin*1732.);
  float grain=(.403*warmth+.664*fleck+fine*.646*(cell-.5)-.498);
  relief=(near*grain*(.000072+cheek*.000091)*exposed+
   lip*(.000153*(ridge-.5))*near)*mask;
  oil=clamp(.807*tZone+.476*exp(-6334.*orbit*orbit)+.511*max(0.,fleck-.42)*near+.21*warmth,.0,1.)*exposed;
 }
 vec3 fineSkinNormal(vec3 pos,vec3 n,float height){
  vec3 u=dFdx(pos),v=dFdy(pos);
  vec3 du=cross(v,n),dv=cross(n,u);
  float det=dot(u,du);
  vec3 grad=du*dFdx(height)+dv*dFdy(height);
  float weight=sign(det)/max(abs(det),.00000000045);
  return normalize(n-clamp(grad*weight,vec3(-.183),vec3(.183)));
 }
`
