// A point on each ray is projected back through the spinning rotor. Use
// the same phase and blade count on the fan, its shadows and in the steam.
export const rotorAngle=(time,fault)=>time*(fault?-1.867:.911)+.14*Math.sin(time*1.464)
export const rotorMask=`
 float throughBlades(vec3 P,float age,float fault){
  float t=clamp(2.085/max(.1,24.301-P.x),.06,1.);
  vec2 disk=(P.zy-vec2(3.,2.849))*t;
  float radius=length(disk);
  if(radius>1.256||P.x>22.614)return 0.;
  float phase=age*mix(.911,-1.867,fault)+.14*sin(age*1.464);
  float theta=atan(disk.y,disk.x+.00001)-phase;
  float band=abs(sin((theta-.196-radius*.267)*3.5));
  float blur=.068+.186*(1.-t);
  float opening=smoothstep(.47-blur,.55+blur,band);
  float blade=mix(.186,1.,opening)*smoothstep(.111,.201,radius);
  float rim=1.-smoothstep(.698,.921,radius);
  float rib=abs(fract((disk.y+.037)/.276)-.5);
  float louvre=mix(.644,1.,smoothstep(.01,.34,rib));
  return ((.14+.86*blade)*rim+.076)*louvre;
 }
`
