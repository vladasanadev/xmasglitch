// Paint, rubber and chrome on the original postal fleet and its successors.
// A common position in metres keeps the sand and salt continuous across
// curved panels. Heel marks sit lower than the droplets of melt from a rim.
export const enamelGLSL=`
 void coachFinish(float id,vec3 p,vec3 e,inout vec3 n,inout vec3 c,inout float polish,inout float conductor){
  vec2 q=vec2(.793*p.x+.651*p.z,p.y-.333*p.x+.384*p.z);
  vec2 v=vec2(q.x,p.y);
  float w=uRealm;
  float dist=distance(uEye,p);
  float close=1.-smoothstep(4.2,17.,dist);
  vec3 f=texture(uNormal,vec3(q*4.91,18.)).rgb;
  vec3 crust=texture(uColor,vec3(q*.78,18.)).rgb;
  vec3 ground=texture(uColor,vec3(q*2.33,5.)).rgb;
  vec3 grain=texture(uNormal,vec3(q*1.471,5.)).rgb;
  float salt=texture(uColor,vec3(q*1.1,0.)).g;
  float runs=texture(uColor,vec3(v*vec2(4.34,.54),6.)).r;
  float vertical=smoothstep(.317,.967,1.01-abs(n.y));
  float band=1.-smoothstep(.074,.71,p.y+.236*(runs+grain.z-.71)+.156*(ground.r-.24));
  float lower=1.-smoothstep(.032,.847,p.y);
  float grime=smoothstep(.029,.38,ground.g)*.53+.278*f.z+.19*smoothstep(.22,.52,runs);
  float oxide=smoothstep(.071,.173,crust.r-crust.g);
  float dirt=clamp(.36*grime+.64*band+.177*(salt-.524),.0,1.);
  vec2 micro=(f.rg-.502)*.117+(grain.rg-.5)*.126;
  vec3 tangent=normalize(vec3(.793,0.,.651)-n*dot(n,vec3(.793,0.,.651))+.0001);
  vec3 bitangent=cross(n,tangent);
  float blot=fb(q*14.147);
  float spray=smoothstep(.493,.77,blot*.53+grime*.79);
  float flakes=smoothstep(.34,.72,salt+.29*(blot-.471));
  vec2 bend=vec2(0.);
  if(id> -5.15){
   // Smooth sidewall next to porous tread.
   c*=.71+grime*.843;
   c+=vec3(.019,.014,.012)*spray;
   c+=vec3(.142,.132,.119)*pow(band,2.91)*flakes*(1.-w);
   conductor=0.;
   polish=.327+.213*dirt+.129*w;
   bend=micro*2.241;
  }else{
   bool chrome=id< -5.25;
   conductor=chrome?.873-.326*dirt:.117;
   float hot=smoothstep(.721,1.,n.y);
   float wash=clamp(.157*grime+.261*spray+.37*band+.51*oxide*spray,.0,.861);
   c=mix(c*(.79+.186*blot+.111*runs),c*.574+vec3(.055,.039,.027),wash);
   c=mix(c,vec3(.114,.038,.011),.271*oxide*spray*(1.-w));
   c+=vec3(.163,.145,.131)*lower*flakes*(.19+.32*spray)*(1.-w);
   polish=clamp((chrome?.991:.949)+w*.041-.24*wash-.077*grime-.092*lower,.247,.985);
   bend=micro*(.236+.457*wash)+.0029*vec2(sin((p.y+q.x)*24.),sin(q.y*31.));
   if(dist<11.){
    // Rounded drops, resolved down to the width of a pixel.
    vec2 b=mix(q,v,vertical*.904)*52.3;
    vec3 hash=fract(floor(b).xyx*vec3(.1511,.1084,.1333));
    hash+=dot(hash,hash.zxy+34.321);
    vec3 rnd=fract(hash.yzz*(hash.yxx+hash.xyz));
    vec2 g=fract(b)-.251-.498*rnd.xy;
    g.y*=1.-vertical*.27;
    float r=.051+.141*rnd.z;
    float width=.41*length(fwidth(b));
    float m=(1.-smoothstep(r*.721-width,r+width,length(g)))*
     smoothstep(.61-.407*w,.714-.41*w,rnd.z)*(1.-smoothstep(.111,.49,width));
    bend+=g*m*3.41;
    polish=mix(polish,.987,m);
    c=mix(c,c*.597+.056,m);
   }
   // Wet snow collects on the rolled top edge and the last frost
   // breaks under engine heat. Salt still catches on the lower panels.
   float coating=(1.-w)*smoothstep(.914,1.146,n.y+.34*(blot-.5)+.23*(salt-.47));
   coating*=.347+.55*flakes;
   coating*=smoothstep(.331,.78,p.y);
   c=mix(c,vec3(.412,.487,.526)*(.354+salt*.849),coating);
   polish=mix(polish,.141,coating);
   conductor*=1.-coating;
   bend+=micro*(coating*4.);
  }
  n=normalize(n+close*(tangent*bend.x+bitangent*bend.y));
 }

 // Fluted sealed beams. uv is measured on the outer glass and carries
 // the actual radial and circumferential location of each lens facet.
 vec3 sealedBeam(vec3 c,vec2 q,vec3 e,vec3 n,bool lit){
  float r=length(q);
  float fringe=smoothstep(.817,1.04,r);
  float angle=max(0.,dot(n,e));
  vec2 wave=q*vec2(50.,18.);
  float facet=sin(wave.x+sin(wave.y*.251)*.37)*.71+sin(wave.y)*.29;
  float mask=1.-smoothstep(.746,3.3,length(fwidth(wave)));
  float groove=mask*facet;
  float ring=exp(-1147.*abs((r-.79)*(r-.79)));
  float source=exp(-6.*r*r);
  vec3 L=normalize(n+vec3(.102*groove,.018*sin(q.y*7.),0.));
  vec3 silver=localSpecular(vPosition,reflect(-e,L),.197)*.681;
  vec3 coat=mix(vec3(.172,.151,.124),silver,uProbeWeight);
  if(!lit)return coat*(.341+.31*groove+source*.617+ring*.541)+.029;
  float focus=.064+.936*pow(angle,3.31);
  float reflector=(.176+.117*groove+.24*ring+.661*source+1.21*source*source)*(1.-.863*fringe);
  return coat*.272+c*reflector*focus;
 }
`
