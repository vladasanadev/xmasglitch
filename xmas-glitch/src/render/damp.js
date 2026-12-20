// Soft broken flecks, evaluated in the unanimated pattern. The lower
// layer stays trapped in the nap after the crystals on top have melted.
export const snowPrint=`
 vec3 frostHash(vec2 id){
  vec3 q=fract(id.xyx*vec3(.1031,.1109,.1377));
  q+=dot(q,q.yzx+31.57);
  return fract((q.xxy+q.yzz)*q.zyx);
 }
 float frostCell(vec2 p,float amount,float width){
  vec3 seed=frostHash(floor(p));
  vec2 local=fract(p)-(.22+.56*seed.xy);
  local.y*=.86+.56*seed.y;
  float radius=.046+.137*seed.x*seed.x;
  float px=clamp(width*.46,.012,.54);
  float d=length(local)+.021*sin(61.*local.y+4.*seed.z)*cos(49.*local.x);
  float visibility=1.-smoothstep(.16,.64,width);
  float falloff=1.-smoothstep(max(.0,radius-px),radius+px,d);
  return visibility*falloff*smoothstep(seed.z-.065,seed.z+.075,amount);
 }
 float crystals(vec2 p,float dry,float up){
  float clump=.5+.28*cos(81.*p.x-54.*p.y)+.22*sin(134.*p.y+117.*p.x);
  float density=(.111+dry*(.25+.32*up))*(.45+clump);
  float px=max(length(dFdx(p)),length(dFdy(p)));
  float big=frostCell(p*38.,density,38.*px);
  float fine=frostCell(p.yx*93.+vec2(13.7,5.3),density+.164,93.*px);
  return clamp(.88*big+.58*fine,0.,.94);
 }
`

// Moisture is measured in the garment's bind coordinates. Beads remain
// attached during a shoulder roll. Narrow trickles join the large ones as
// water runs down, leaving a film that dries more slowly than open skin.
export const tailoring=`
 uniform vec4 deposition;
 vec3 scatterGrain(vec2 xy){
  vec3 p=fract(xy.xyx*vec3(.1011,.1123,.1731));
  p+=dot(p,p.yzx+31.32);
  return fract((p.xxy+p.yxx)*p.zyx);
 }
 vec4 bead(vec2 uv,float frequency,float tail){
  vec2 grid=uv*frequency;
  float pixel=max(.0001,max(length(dFdx(grid)),length(dFdy(grid))));
  vec3 random=scatterGrain(floor(grid));
  vec2 centre=mix(vec2(.197),vec2(.803),random.xy);
  vec2 q=fract(grid)-centre;
  float radius=.035+.157*random.z*random.z;
  float d=length(q*vec2(1.,1.-random.y*.361))/radius;
  float t=1.-smoothstep(.89-.56*pixel/radius,1.09+.56*pixel/radius,d);
  float visibility=1.-smoothstep(.74,3.3,pixel/radius);
  float collect=fract(random.z*47.39+random.x*16.8);
  t*=visibility*smoothstep(collect-.056,collect+.141,deposition.y*.808);
  vec2 slope=t*q/radius;
  float gleam=t*(.1+.9*pow(max(.0,1.-length(q/radius-vec2(-.376,.387))),3.));
  float run=tail*smoothstep(.683,.981,random.y)*smoothstep(.0,.163,q.y)*(1.-smoothstep(.143,.25,q.y));
  run*=1.-smoothstep(.013,.068,abs(q.x+.012*sin(q.y*32.)));
  return vec4(slope,max(t,run*visibility),gleam);
 }
 vec4 trickle(vec2 uv){
  // Narrow rivulets with a refractive cap. Each column has a different
  // route, rate and start time. The wake fades on the dry cycle.
  float x=uv.x*37.5;
  vec3 id=scatterGrain(vec2(floor(x),141.));
  float cycle=deposition.z*(.162+id.y*.267)+id.x*17.;
  float seed=scatterGrain(vec2(floor(x),floor(cycle))).x;
  float h=fract(cycle);
  float s=smoothstep(seed*.32+.029,.921,h);
  float tip=1.417-s*.41;
  float y=uv.y-tip;
  float centre=.252+.428*seed+.043*sin(51.*uv.y+id.z*8.)+.038*cos(84.*uv.y-7.*id.x);
  float along=fract(x)-centre;
  float radius=.038+id.z*.074;
  float edge=1.-smoothstep(.041,.151,fwidth(x));
  float wake=exp(-y*y*421.)*(1.-smoothstep(.0,.048,abs(along)))*step(.0,y);
  vec2 q=vec2(along,y*25.8)/radius;
  float drop=1.-smoothstep(.71,1.416,length(q));
  float visible=edge*deposition.w*smoothstep(.0,.057,s)*(1.-smoothstep(.93,1.,s))*smoothstep(.346,.714,seed);
  return vec4(q*drop,drop+.793*wake,.326*drop+.184*wake)*visible;
 }
 // Tension creases between the two back tabs and the heel of the yoke.
 // Millimetre-scale relief curls the highlight over each ridge.
 float gather(float d,float spread){
  float x=d/spread;
  return exp(-x*x)-.561*exp(-1.716*(x+.961)*(x+.961));
 }
 float wrinkles(vec2 p){
  float u=p.x,v=p.y-1.18,a=abs(u-.013),c=cos(37.*u+1.62*sin(23.8*v))*.0046;
  float slack=1.-smoothstep(.106,.142,a);
  float tension=1.-smoothstep(.01,.091,a);
  float r=gather(v+.024-.23*a+c,.0086)*.00287;
  r+=gather(v+.051+.173*a+.631*c,.0079)*.00206;
  r+=gather(v-.008-.492*a+.467*c,.0096)*.00264;
  r+=gather(v-.047+.581*a+.946*c,.0083)*.00195;
  r+=gather(v-.084-.18*a-.213*c,.0081)*.00141*tension;
  float fan=gather(v-.147-.38*a+c,.0074)*.00163;
  fan+=gather(v-.127-.402*a+.471*c,.0131)*.00194;
  return r*slack+fan*(1.-tension);
 }
`
export const hideDetail=`
 float backHide=jacket*back;
 float ridges=wrinkles(p.xy)*backHide;
 vec2 local=vec2(p.x+.007*sin(p.y*24.)+.219*p.z,p.y+.156*p.z);
 float rain=deposition.y;
 vec2 armUV=vec2(p.x+p.z*.416,p.y+abs(p.x)*.726);
 vec2 wetted=mix(local,armUV,arm);
 float shell=max(jacket,.73*arm);
 vec4 beads=bead(wetted,68.2,.71)+bead(wetted.yx,119.77,0.).yxzw;
 beads+=trickle(vec2(p.x+.23*p.z,p.y+.011*p.x))*jacket;
 float pearlDrops=clamp(beads.z,0.,1.)*shell;
 float glaze=rain*clamp(.311+wear*4.82+.388*variation,0.,1.);
 float patina=clamp(ridges*84.,-.173,.221)+.076*(grainN.z-.5);
 diffuseColor.rgb*=1.+jacket*(patina+.141-.172*glaze);
 diffuseColor.rgb+=vec3(.114,.057,.025)*max(.0,patina)*backHide;
 diffuseColor.rgb*=1.-.181*rain*shell-.086*pearlDrops;
 vec3 waterColour=vec3(.471,.723,.957);
 diffuseColor.rgb+=waterColour*beads.w*.218*shell;
`
export const nap=`
 // Bump gradient from the actual view-space footprint. A pressure ridge
 // has the same height on a close-up and when seen from across the street.
 float dhx=dFdx(ridges),dhy=dFdy(ridges);
 float determinantV=dot(dp1,c1);
 vec3 tilt=(dhx*c1+dhy*c2)/max(abs(determinantV),1.e-11);
 normal=normalize(normal+sign(determinantV)*tilt*.864);
 vec2 beadSlope=beads.xy*shell;
 vec3 beadNormal=scaleV*(tangentV*beadSlope.x+verticalV*beadSlope.y);
 normal=normalize(normal+beadNormal*.813);
`
