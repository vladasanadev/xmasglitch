import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// The brass numerals frame a mechanical clock like the one over the gate.
// This little scene has its own orthographic camera. It shares
// the game's WebGL context and is only drawn while the menu is visible.
const tau=Math.PI*2
const vertexShader=`
 varying vec3 N,P;
 varying vec2 finish;
 attribute vec2 alloy;
 void main(){
  vec4 p=modelViewMatrix*vec4(position,1.);
  gl_Position=projectionMatrix*p;
  P=p.xyz;N=normalize(normalMatrix*normal);finish=alloy;
 }
`
const fragmentShader=`
 varying vec3 N,P;
 varying vec2 finish;
 uniform float seconds,cold;
 float speck(vec2 a){
  vec3 p=fract(a.xyx*vec3(.1247,.1841,.1234));p+=dot(p,p.yzx+31.67);
  return fract((p.x+p.z)*p.y);
 }
 void main(){
  vec3 n=normalize(N);
  vec3 eye=normalize(vec3(-P.xy*.094,1.));
  vec3 r=reflect(-eye,n);
  float coarse=speck(floor(P.xy*142.))-.5;
  float brush=speck(floor(vec2(14.*P.x,1133.*P.y)))-.5;
  float mottled=.42*coarse+.28*brush+.3*(speck(floor(P.xy*449.))-.5);
  float slope=clamp(r.y*.427+r.x*.32+P.y*.502+P.x*.084,.0,1.);
  float gradient=clamp(.641+P.y*.621+.102*cos((P.x*.41-P.y)*9.)+mottled*.186,.0,1.31);
  vec3 metal=mix(vec3(.974,.507,.174),vec3(.404,.817,1.),cold);
  vec3 light=mix(vec3(1.,.837,.586),vec3(.94,1.,1.),cold);
  vec3 metalShade=mix(vec3(.193,.064,.027),vec3(.034,.163,.227),cold);
  float stripe=P.x*.515+P.y*.293-.766*cos(seconds*.488)+r.x*.482+r.y*.349;
  float key=exp(-42.*stripe*stripe)*.365;
  float edge=1.-smoothstep(.46,.967,n.z);
  float spec=pow(max(0.,dot(r,normalize(vec3(-.61,.724,.289)))),3.);
  vec3 col=mix(metalShade,metal,(.269+.731*gradient)*(.93-.767*edge));
  col+=light*(.183*slope+key+.59*edge*spec);
  col=mix(col,light,finish.y);
  col*=finish.x;
  col+=.067*spec;
  gl_FragColor=vec4(col,1.);
 }`
function ring(outer,inner,depth,bevel=.0021){
 const a=new T.Shape(),b=new T.Path()
 a.absarc(0,0,outer,0,tau,false)
 b.absarc(0,0,inner,0,tau,true)
 a.holes.push(b)
 return cut(a,depth,bevel,44)
}
function cut(a,depth=.035,bevel=.006,curveSegments=2){
 return new T.ExtrudeGeometry(a,{depth,bevelEnabled:true,bevelThickness:bevel,bevelSize:bevel,bevelSegments:2,curveSegments})
}
function outline(list,hole=false){
 const a=hole?new T.Path():new T.Shape()
 for(const [i,pt]of list.entries())i===0?a.moveTo(...pt):a.lineTo(...pt)
 a.closePath()
 return a
}
function buildNumerals(material){
 const geo=[]
 function add(shape,x,y,z,tone=1,light=0,turn=0){
  if(shape.index)shape=shape.toNonIndexed()
  shape.rotateZ(turn);shape.translate(x,y,z)
  shape.deleteAttribute('uv')
  const alloy=new T.Float32BufferAttribute(new Float32Array(shape.attributes.position.count*2),2)
  for(let i=0;i<alloy.count;i++)alloy.setXY(i,tone,light)
  shape.setAttribute('alloy',alloy)
  geo.push(shape)
 }
 function batch(){
  const merged=mergeGeometries(geo)
  geo.length=0
  return new T.Mesh(merged,material)
 }
 function polar(shape,rad,theta,z,tone,light){
  add(shape,-rad*Math.sin(theta),rad*Math.cos(theta),z,tone,light,theta)
 }
 const four=outline([[-.304,-.062],[.025,.454],[.222,.454],[.222,-.059],[.304,-.059],[.304,-.204],[.222,-.204],[.222,-.454],[.045,-.454],[.045,-.204],[-.304,-.204]])
 four.holes.push(outline([[-.127,-.064],[.056,-.064],[.056,.242]],true))
 for(const x of [-.839,.839]){
  add(cut(four,.043,.0114),x,.0,.0)
  // The two engraved lines are cut short at the crossing stroke.
  for(const [a,b,l]of [[.207,.195,.479],[.207,-.332,.212],[-.121,-.189,.321]])
   add(new T.BoxGeometry(b===-.189?l:.0048,b===-.189?.0048:l,.002),x+a,b,.054,.476)
 }
 add(new T.CylinderGeometry(.391,.391,.03,96).rotateX(Math.PI/2),0,0,.009,.037)
 add(ring(.469,.345,.039,.0071),0,0,.001)
 add(ring(.45,.439,.015,.001),0,0,.042,.627)
 add(ring(.448,.445,.013,.001),0,0,.046,1.1,.67)
 add(ring(.355,.34,.011),0,0,.048,.491)
 add(ring(.343,.336,.011,.001),0,0,.049,1.076,.53)
 add(ring(.281,.276,.006,.001),0,0,.034,.652)
 for(let j=0;j<60;j++){
  const a=j*tau/60,mark=j%5===0
  polar(new T.BoxGeometry(mark?.016:.006,mark?.063:.021,.015),mark?.304:.319,a,.048,mark?1.12:.86,mark?.29:.11)
  if(!mark)continue
  if(j%15===0)polar(new T.BoxGeometry(.019,.019,.01).rotateZ(.785),.396,a,.051,.371,0)
 }
 const base=batch()
 for(let i=0;i<24;i++){
  const a=i*tau/24
  polar(new T.BoxGeometry(.018,.023,.006),.226,a,.054,.4,.1)
  if(i%6===0)polar(new T.BoxGeometry(.012,.178,.008),.118,a,.054,.33,.12)
 }
 add(ring(.221,.206,.006,.001),0,0,.053,.49,.05)
 const wheel=batch()
 function hand(radius,w,z,lum){
  add(cut(outline([[0,radius],[-w*.56,radius*.7],[-w*.182,radius*.384],[-w*.318,-.074],[0,-.108],[w*.318,-.074],[w*.182,radius*.384],[w*.56,radius*.7]]),.01,.0017),0,0,z,1,lum)
  return batch()
 }
 const hour=hand(.191,.045,.069,.29),minute=hand(.302,.021,.089,.78)
 add(new T.BoxGeometry(.009,.423,.004),0,.122,.123,1.48,.624)
 add(new T.CylinderGeometry(.034,.034,.012,32).rotateX(Math.PI/2),0,0,.126,1.35,.39)
 add(new T.CylinderGeometry(.013,.013,.009,24).rotateX(Math.PI/2),0,0,.139,.3,.04)
 const second=batch()
 const frame=new T.Group()
 frame.add(base,wheel,hour,minute,second)
 return {frame,wheel,hour,minute,second}
}

export class Masthead{
 constructor(){
  this.el=document.getElementById('metal')
  this.area={value:new T.Vector4()}
  this.camera=new T.OrthographicCamera(-1.187,1.187,.536,-.536,.05,8)
  this.camera.position.z=4
  this.stage=new T.Scene()
  this.buffer=new T.WebGLRenderTarget(968,438,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
  this.elapsed=0
  this.seconds={value:0};this.cold={value:0}
  const alloy=new T.ShaderMaterial({name:'The final minute',uniforms:{seconds:this.seconds,cold:this.cold},vertexShader,fragmentShader})
  Object.assign(this,buildNumerals(alloy))
  this.stage.add(this.frame)
  this.underlay={value:this.buffer.texture}
  this.clear=new T.Color()
 }
 draw(r,g,blend,reduced){
  const box=this.el.getBoundingClientRect(),area=this.area.value
  if(!box.width){area.set(0,0,0,0);return}
  if(!this.el.dataset.cast)this.el.dataset.cast='1'
  const scale=Math.min(box.width/2.374,box.height/1.072)
  const fw=scale*2.374,fh=scale*1.072
  area.set((box.left+(box.width-fw)*.5)/innerWidth,1.-(box.top+(box.height+fh)*.5)/innerHeight,fw/innerWidth,fh/innerHeight)
  const t=reduced?0:g.age
  const shift=blend>.76?1:blend/.76
  this.seconds.value=t
  this.cold.value=g.world?shift:1.-shift
  // The second hand goes backwards on the far side of the watch.
  if(!reduced)this.elapsed+=(g.world?-1:1)*Math.max(0,Math.min(.165,t-(this.last??t)))
  this.last=t
  const s=54+this.elapsed
  const beat=Math.floor(s)
  const phase=s-beat
  const tick=beat+Math.min(1,phase*8)+Math.sin(phase*39)*Math.exp(-phase*8)*.11
  this.wheel.rotation.z=tick*tau/96
  this.second.rotation.z=-tau*tick/60
  this.minute.rotation.z=.10472
  this.hour.rotation.z=.00873
  this.frame.rotation.set(.042*Math.cos(t*.316),.057*Math.sin(t*.267),0)
  const target=r.getRenderTarget(),alpha=r.getClearAlpha()
  const was=r.shadowMap.needsUpdate
  r.shadowMap.needsUpdate=false;r.getClearColor(this.clear)
  r.setRenderTarget(this.buffer);r.setClearColor(0x000000,0)
  r.render(this.stage,this.camera)
  r.setRenderTarget(target);r.setClearColor(this.clear,alpha)
  r.shadowMap.needsUpdate=was
 }
}
