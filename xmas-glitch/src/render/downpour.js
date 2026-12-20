// Shared by the road shader and the moving drops. The expanding wave, the
// falling column, and each crown of spray meet at the same point in time.
export const raindrop=`
 vec3 rainStrike(float r,float s,float time){
  return vec3(.23+.55*vec2(r,s),fract(time*1.5+r*17.));
 }
`
const hash=`
 float hash12(vec2 p){
  vec3 q=fract(vec3(p.xyx)*vec3(.1063,.1313,.1131));
  q+=dot(q,q.yzx+33.31);
  return fract((q.x+q.y)*q.z);
 }
`
export const landing=hash+raindrop+`
 float crown(vec3 orbit,float t,out vec3 point,out vec3 velocity,out float width){
  float frequency=orbit.z<.5?1.162:2.;
  float offset=orbit.z<.5?0.:.72;
  float index=fract(orbit.z)*16.;
  vec2 tile=floor(center.xz*frequency+offset)+orbit.xy;
  float r=hash12(tile+1.),s=hash12(tile*3.1);
  vec3 q=rainStrike(r,s,t);
  vec2 xz=(tile+q.xy-offset)/frequency;
  float x=abs(xz.x),z=xz.y;
  float level=.0055;
  if(z> -24.&&z<26.){
   if(x>11.94)return 0.;
   bool walk=(z> -22.65&&z< -18.31)||(z> -12.73&&z<.12)||(z>2.22&&z<17.83);
   if(walk&&x>6.21)level+=.106;
   if(length(xz-vec2(2.8,8.))<.89||length(xz-vec2(-5.5,-5.5))<2.89)return 0.;
  }else if(z< -42.9&&z> -74.){
   level+=6.;
   if(x>10.94)return 0.;
   if(z> -56.99&&z< -49.&&(xz.x<3.64||xz.x>11.35))return 0.;
   if(z< -61.38&&z> -68.144&&(xz.x> -4.41&&xz.x<4.52))return 0.;
  }else if(z< -299.89&&z> -333.07){
   level+=6.;
   if(x>10.7)return 0.;
  }else return 0.;
  vec2 d=xz-center.xz;
  float dist=length(d);
  float visible=1.-smoothstep(3.9,6.97,dist);
  if(visible<=.0)return 0.;
  point=vec3(xz.x,level,xz.y);
  if(index<.5){
   // For the last four metres preceding impact the particle follows
   // the plane's wave clock, including its independent sub-cell offset.
   float lag=(1.-q.z)*.6666667;
   velocity=vec3(.813+.214*sin(t*.761+z),-6.683-1.412*s,.096);
   point-=velocity*lag;
   width=.00117+.00086*r;
   return visible*smoothstep(.01,.18,q.z)*.304;
  }
  float h=q.z*.666667;
  float angle=index*2.401419+TAU*r;
  float fly=.372+.383*fract(13.23*s+index*.344);
  float lift=.482+.781*fract(17.913*r+index*.217);
  float cap=1.0-smoothstep(.093*lift,.184*lift,h);
  if(cap<=.0)return 0.;
  velocity=vec3(sin(angle)*fly,lift,cos(angle)*fly);
  point+=velocity*h;
  point.y-=4.905*h*h;
  velocity.y-=9.81*h;
  width=.001261+.002164*fract(r*51.+index*.41);
  return visible*cap*.67;
 }
`
