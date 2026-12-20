import {cars,axle} from '../adventure/traffic.js'

// Inverse rigid transform at each kerb. A constant selector avoids a
// per-fragment matrix multiply for every car on the other side of town.
const positions=cars.map(([x,z,a])=>'vec4('+[x,z,Math.cos(a),Math.sin(a)].map(n=>n.toFixed(7)).join(',')+')')
export const tracksGLSL=`
 vec4 nearestCar(vec2 p){
  if(p.x>0.)return ${positions[1]};
  if(p.y< -6.7)return ${positions[2]};
  return ${positions[0]};
 }
 vec2 axleSpace(vec2 p,vec4 park){
  vec2 v=p-park.xy;
  return vec2(dot(v,park.zw*vec2(1.,-1.)),dot(v,park.wz));
 }

 // x = packed tread, y = displaced slush, z = contact and w = rubber.
 // Local coordinates place the end of the tracks under the front wheel.
 vec4 stamp(vec2 q,float variation,float footprint){
  float inner=q.x-.027*max(0.,-q.y-2.6)*max(0.,-q.y-2.6);
  float r=abs(inner)-${axle.width};
  float t=abs(r)+.049*variation;
  float end=1.-smoothstep(${axle.front}-.016,${axle.front}+.061,q.y+.096*variation);
  float a=end*smoothstep(-8.,-2.6,q.y);
  float snow=(1.-smoothstep(.082,.129,t))*a;
  float edge=(1.-smoothstep(.019,.093,abs(t-.136)))*a;
  float groove=q.y*11.678+abs(r)*2.61;
  float strip=1.-smoothstep(.174,.394,abs(fract(groove)-.5));
  float pattern=strip*(1.-smoothstep(.016,.046,footprint));
  float grip=(1.-smoothstep(.004,.019,abs(abs(r)-.047)));
  float dist=min(abs(q.y-${axle.front}),abs(q.y-(${axle.rear})));
  vec2 hub=vec2(t,dist);
  float contact=exp(-dot(hub,hub)*64.)*.641+exp(-dot(hub,hub)*10.)*.356;
  return vec4(snow*(.817+.27*pattern-.227*grip),edge,contact,snow*pattern);
 }
 vec2 propWash(vec2 q,vec4 park,float time,vec2 grit,float noise){
  vec2 b=abs(q)-vec2(${axle.relay},${axle.pods});
  float r=length(b)+.045*noise;
  vec2 ripple=(grit*.207+.029*b*sin(r*38.-time*35.)/max(.11,r));
  return mat2(park.z,-park.w,park.w,park.z)*(1.-smoothstep(.17,1.059,r))*(sign(q)*ripple);
 }
`
