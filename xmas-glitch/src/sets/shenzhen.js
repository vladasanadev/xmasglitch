import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {random,TAU} from '../adventure/math.js'
import {cranes} from './cranes.js'
import {wire} from '../world/garland.js'
import {graphite,iron,gold,brass,signal,tar,light,arctic,scarlet,steel} from './finishes.js'

// The central district is below an elevated line. A second, much larger
// scale of geometry beyond the rail corridor is visible from every roof.
function buildSkyline(city){
 const rand=random(46290),list=[]
 const erect=(x,z,r,h,shape=0)=>{
  const n=shape===1?56:shape===2?8:4
  const p=[],uv=[],params=[],idx=[],offset=rand()*83
  const rings=shape===1?42:shape===2?12:2
  const damage=city.w&&shape===0&&rand()<.37
  const yaw=(shape?.09:Math.PI*.25)+rand()*.23
  for(let y=0;y<=rings;y++){
   let v=y/rings
   let taper=shape===1?(.06+.94*Math.pow(1-v**2.85,.765))*(.94+.09*Math.sin(Math.PI*v)):
    shape===2?Math.max(.031,1-.43*v-.57*Math.max(0,(v-.73)/.27)):1
   for(let j=0;j<=n;j++){
    const a=yaw+TAU*j/n,t=damage&&y===rings?.79+.2*rand():v
    p.push(x+Math.sin(a)*r*taper,-8+h*t,z+Math.cos(a)*r*taper)
    uv.push(j/n,t);params.push(h,r,shape,offset)
    if(y*j){
     const k=p.length/3-1
     idx.push(k-n-2,k-n-1,k,k-n-2,k,k-1)
    }
   }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setAttribute('params',new T.Float32BufferAttribute(params,4))
  g.setIndex(idx);g.computeVertexNormals()
  list.push(g)
 }
 // Keep the rail itself unobstructed, even when the player rides the roof.
 for(let side of [-1,1])for(let i=0;i<35;i++){
  const z=71-i*12.2,x=side*(63+rand()*85)
  erect(x,z,5+rand()*8,26+rand()*53)
  if(i%3===0)erect(side*(163+rand()*38),z,8+rand()*11,65+rand()*47)
 }
 for(let x=-135;x<144;x+=16.4){
  if(Math.abs(x)>(city.w?88:22))erect(x,98+rand()*25,6+rand()*6,20+rand()*42)
 }
 erect(29,-57,7.62,51,1);erect(-38,-86,8,77,2)
 if(!city.w){erect(-19,113,9.24,64,1);erect(38,141,10.4,87,2)}
 erect(-49,-203,10.5,81,1);erect(39,-271,10.1,88,2)
 const material=new T.ShaderMaterial({
  side:T.DoubleSide,uniforms:{fault:{value:city.w},clock:city.field.uniforms.uTime},
  vertexShader:`attribute vec4 params;varying vec4 block;varying vec2 tex;varying vec3 world,n;
  void main(){tex=uv;block=params;world=position;n=normal;
   gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}`,
  fragmentShader:`varying vec4 block;varying vec2 tex;varying vec3 world,n;uniform float fault,clock;
   float hash(vec2 P){return fract(sin(dot(P,vec2(31.73,71.37)))*3912.549);}
   float seam(float x,float thickness){
    float e=abs(fract(x+.5)-.5),aa=clamp(fwidth(x)*.55,.001,.36);
    return 1.-smoothstep(thickness-aa,thickness+aa,e);
   }
   void main(){
    float d=length(world-cameraPosition);
    float side=dot(normalize(n),normalize(vec3(.72,.14,-.8)));
    float facing=abs(dot(normalize(n),normalize(world-cameraPosition)));
    float trim=block.w,style=block.z;
    vec2 floors=tex*vec2(floor(block.y*11.),block.x*1.26);
    vec2 cell=floor(floors)+vec2(17.,19.)*trim;
    float lit=hash(cell),zone=hash(floor(cell*vec2(.33,.6)));
    float windows=(1.-seam(floors.x,.108))*(1.-seam(floors.y,.19));
    vec3 base=mix(vec3(.002,.012,.022),vec3(.018,.044,.052),.45+.5*side);
    base*=.44+.56*tex.y;
    base+=vec3(.021,.062,.079)*pow(1.-facing,3.);
    vec3 bright=mix(vec3(.057,.361,.498),vec3(.78,.305,.073),step(.54,hash(floor(cell*.57))));
    base+=bright*windows*(.016+smoothstep(.69,.92,.75*lit+.25*zone)*(.25+.75*zone));
    float line=seam(tex.x*4.,.008)*step(.82,fract(block.w))*step(.186,tex.y);
    line+=seam((tex.y-.938)*.77,.0021)*step(.52,fract(trim*.84));
    vec3 led=mix(vec3(.08,.69,.95),vec3(1.35,.171,.04),step(.67,fract(trim*8.)));
    if(style>.5){
     float grid=style<1.5?seam(tex.x*14.+tex.y*4.,.019)+seam(tex.x*14.-tex.y*4.,.019):
      seam(tex.x*8.,.016);
     base+=vec3(.014,.032,.044)*(.51+sin(tex.x*123.));
     float bands=seam(tex.y*6.,.009);
     line+=.63*grid+.24*bands+step(.945,tex.y)*.25;
     led=style<1.5?vec3(.46,.94,1.35):vec3(.93,.53,.21);
     base+=led*pow(tex.y,16.)*.472;
    }
    float warn=step(.993,tex.y)*(.38+.62*pow(.5+.5*cos(3.6*clock+trim),8.));
    base+=led*line*.84+vec3(3.,.06,.004)*warn;
    float fog=clamp(.17+(d-60.)*.0048+.49*exp(-max(.0,world.y)*.049),.08,.93);
    vec3 haze=vec3(.018,.084,.109)*(.78+.22*sin(6.*tex.y+trim));
    if(fault>.5){
     base=dot(base,vec3(.22,.59,.19))*vec3(.72,.25,.08)+line*vec3(.98,.33,.058)*(.43+.36*sin(clock+trim));
     haze=vec3(.422,.148,.059)*(.32+1.04*exp(-max(.0,world.y)*.052));
     fog*=.794;
    }
    gl_FragColor=vec4(mix(base,haze,fog),1.);
   }`
 })
 const blocks=new T.Mesh(mergeGeometries(list),material)
 blocks.name='Futian · Nanshan · Spring Bamboo'
 city.root.add(blocks)
}
const scarletSilk=light(0xff260c,1.28),ruby=light(0xbd0e08,.63),goldLight=light(0xffb43d,2.04)
function lantern(k,x,y,z,d,w){
 const drop=(a,h)=>y-d*a-h
 const center=drop(.69,.165)
 k.rod(iron,x,y,z,x,center,z,.013)
 k.ball(w?ruby:scarletSilk,x,center,z,d,d*1.16,d)
 for(let n=0;n<8;n++){
  const t=n*TAU/8
  k.ball(w?scarletSilk:ruby,x+d*.391*Math.cos(t),center,z+d*.391*Math.sin(t),.237*d,d*1.008,.237*d)
 }
 for(const s of [-1,1]){
  k.pole(brass,x,center+d*.527*s,z,d*.45,.115*d,d*.45)
  k.pole(goldLight,x,center+d*.473*s,z,d*.617,.037*d,d*.617)
 }
 k.pole(gold,x,center-d*.69,z,.054*d,.351*d,.054*d)
 k.pole(scarlet,x,center-d*.894,z,.132*d,.448*d,.132*d)
 k.glow(x,center,z,w?0xff2013:0xff3509,d*3.11,w?.33:.61)
}
// Each sign is a light box with return faces, not a screen-space label.
const tiles=new Map()
export function placard(text,cold,paper,horizontal){
 const key=[text,cold,paper,horizontal].join('-')
 if(tiles.has(key))return tiles.get(key)
 const cn=document.createElement('canvas'),s=128
 cn.width=horizontal?s*text.length:s;cn.height=horizontal?s:s*text.length
 const c=cn.getContext('2d')
 const glow=cold?'#03fffd':'#ff3216',white=cold?'#98f3ee':'#ffe4ac'
 c.fillStyle=paper?'#fff1cf':cold?'#021419':'#380908'
 c.fillRect(0,0,cn.width,cn.height)
 c.shadowColor=glow;c.shadowBlur=paper?0:11
 if(!paper){
  c.strokeStyle=glow;c.lineWidth=3
  c.strokeRect(6,6,cn.width-12,cn.height-12)
  c.lineWidth=1;c.strokeStyle=white;c.strokeRect(10,10,cn.width-20,cn.height-20)
 }
 c.font=(paper?800:600)+' 94px "PingFang SC", "Microsoft YaHei","Noto Sans CJK SC",sans-serif'
 c.textAlign='center';c.textBaseline='middle'
 for(const [i,char] of [...text].entries()){
  const x=64+(horizontal?128*i:0),y=64+(horizontal?0:i*128)
  if(!paper){
   c.lineWidth=2.4;c.strokeStyle=glow;c.strokeText(char,x,y)
  }
  c.fillStyle=paper?'#161617':white;c.fillText(char,x,y)
 }
 const tex=new T.CanvasTexture(cn)
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
 tiles.set(key,tex);return tex
}
function frontage(city){
 const w=city.w,root=new T.Group();root.name='Shenzhen Bay · signs and shopfronts'
 city.root.add(root)
 const objects=new Map()
 function add(map,x,y,z,width,height,yaw,gain=1,u=0,v=0,du=1,dv=1){
  const key=map.uuid+'-'+gain
  if(!objects.has(key))objects.set(key,{map,gain,list:[]})
  const p=new T.PlaneGeometry(width,height),uv=p.attributes.uv
  for(let i=0;i<4;i++)uv.setXY(i,u+uv.getX(i)*du,v+uv.getY(i)*dv)
  objects.get(key).list.push(p.rotateY(yaw).translate(x,y,z))
 }
 function sign(t,x,y,z,sz,yaw,cool=false,horiz=false,paper=false){
  add(placard(t,cool,paper,horiz),x,y,z,sz*(horiz?t.length:1),sz*(horiz?1:t.length),yaw,paper?1.84:cool?2.78:2.45)
 }
 const half=Math.PI/2
 for(let i=0;i<4;i++){
  const yaw=-.31+half*i
  sign(w?'零点热线':'公用电话',2.8+.683*Math.sin(yaw),2.253,8+.683*Math.cos(yaw),.212,yaw,false,true,true)
 }
 for(const a of [-.117,Math.PI-.117])sign(w?'无界旅社':'深圳旅馆',8.867+.322*Math.sin(a),5.75,-.586+.322*Math.cos(a),.984,a,w)
 for(const side of [-1,1]){
  const yaw=-side*half
  const glow=side>0
  for(let i=0;i<8;i++){
   const z=20-i*5.75
   add(city.assets.city.tower,side*26.49,12.5,z,5.745,14.94,yaw,w?.199:.382,i%3*.25,0,.25,1)
  }
  for(let j=0;j<5;j++){
   const z=17-j*7
   add(city.assets.city.shops,side*26.017,2.78,z,6.95,5.58,yaw,w?.25:.58,(j%4)*.25,0,.25,.85)
  }
  sign(w?'月台封闭':'深圳湾站',side*8.21,9.51,-23.032,1.13,0,glow,true)
  for(const z of [-19.1,21.3])sign(side<0?'海上世界':'南山百货',11.13*side,5.97,z,1.03,yaw,side<0,true)
 }
 city.cell(0,2,28,31,k=>{
  for(const i of [0,2,3,5])for(let j=0;j<8;j++){
   if(i===3&&(j===3||j===4))continue
   const [x,y,z]=wire(i,-10.3+j*2.96)
   if(w&&(i+j)%3===1)continue
   lantern(k,x,y,z,.5+(j%3)*.052,w)
  }
  for(const side of [-1,1]){
   for(const [z,txt,cold,h] of side===-1?[[.48,'钟表维修',true,6.34],[-11.52,'光明眼镜',false,6.19],[17.5,'南山影城',false,7.18]]:
    [[15.93,'深夜食堂',true,6.57],[-11.17,'深圳邮政',true,6.31],[7.13,'茶餐厅',false,6.84]]){
    const x=side*10.26
    const size=1.03
    k.box(graphite,x,h,z,1.29,size*txt.length+.29,.34)
    for(const s of [-1,1]){
     k.box(iron,side*11.22,h+s*1.32,z,1.86,.115,.094)
     k.box(cold?arctic:signal,x+s*.572,h,z,.037,size*txt.length,.388)
     sign(txt,x,h,z+s*.179,size,s===1?0:Math.PI,cold)
     k.glow(x,h,z+s*.28,cold?0x4dd8ff:0xff3921,3.73,.23)
    }
   }
   for(const z of [-5.7,9.6,20.4])for(let j=0;j<4;j++)lantern(k,side*10.9,4.21,z+(j-1.5)*1.65,.385,w)
   k.box(tar,side*8.21,9.51,-23.22,4.78,1.3,.325)
   k.box(steel,side*8.21,10.211,-23.233,4.92,.121,.461)
   k.vent(9.49*side,.262,side===1?7.591:-.65,2.87,.352,.23,w?0x7b5a48:0x538892,41,.47,.231)
  }
 },{shadow:false,range:76})
 bayDistrict(city,add,sign)
 for(const {map,gain,list} of objects.values()){
  const mat=new T.MeshBasicMaterial({map,color:new T.Color().setScalar(gain),fog:false})
  const mesh=new T.Mesh(mergeGeometries(list),mat)
  root.add(mesh)
 }
}
export function shenzhen(city){
 buildSkyline(city);frontage(city);cranes(city)
}

// A stepped, swept tile edge. The timber supports are inside the rail
// posts so the passage for the player and the ferry passengers stays clear.
const malachite=light(0x236353,.26),vermilion=light(0xae2010,.74)
function canopy(k,x,y,z,width,w){
 const edge=width*.5,tile=w?graphite:malachite
 const h=t=>y+.39*Math.abs(t)**4
 k.box(iron,x,y-.072,z,width*.82,.148,.83)
 k.box(vermilion,x,y-.147,z,width*.88,.127,.87)
 k.box(gold,x,y-.068,z,width*.896,.021,.9)
 const rows=38
 for(let j=0;j<=rows;j++){
  const u=j/rows*2-1,at=x+edge*u,b=h(u),ridge=y+.475+.203*Math.abs(u)**4
  for(const s of [-1,1]){
   const radius=width/rows
   k.line(tile,at,ridge,z,at,b,z+s*.746,radius*1.19)
   k.line(w?steel:iron,at,ridge+.045,z,at,b+.045,z+s*.75,.069)
   k.ball(j%4===0?gold:tile,at,b-.003,z+s*.754,radius*.89,radius*.865,.082)
   if(j)k.rod(brass,at-width/rows,h(u-2/rows)-.053,z+s*.75,at,b-.053,z+s*.75,.038)
  }
  if(j)k.line(tile,at-width/rows,y+.487+.203*Math.abs(u-2/rows)**4,z,at,ridge+.016,z,.167)
 }
 for(const s of [-1,1]){
  const at=x+s*edge
  k.rod(gold,at,y+.718,z,at+s*.187,y+.973,z,.066,.043)
  k.line(vermilion,x+s*width*.31,y-.43,z,x+s*width*.41,y-.106,z,.09)
  for(const d of [-1,1])k.box(brass,x+s*width*.314,y-.197,z+d*.351,.31,.148,.09)
  lantern(k,x+s*width*.396,y-.164,z-.205,.544,w)
 }
}
function knot(k,x,y,z,scale){
 const n=24
 for(const flip of [-1,1]){
  let p
  for(let j=0;j<=n;j++){
   const a=j/n*TAU,u=Math.sin(a)*.278,v=Math.sin(a*2)*.184
   const q=[x+(flip*u+v)*scale,y+(v-flip*u)*scale,z+.04*Math.cos(a)*scale]
   if(j)k.line(scarletSilk,...p,...q,.037*scale)
   p=q
  }
 }
 k.ball(goldLight,x,y,z,.102*scale,.102*scale,.102*scale)
 for(const i of [-1,1]){
  k.pole(gold,x+i*.073*scale,y-.422*scale,z,.042*scale,.23*scale,.042*scale)
  k.pole(vermilion,x+i*.073*scale,y-.69*scale,z,.081*scale,.42*scale,.081*scale)
 }
}
function bayDistrict(city,add,sign){
 const w=city.w,half=Math.PI*.5,x=4.168
 // Keep the lettering on the physical face of the pier sign. Both
 // sides remain readable against the strong backlight from the bay.
 add(placard(w?'四号码头':'蛇口码头',false,false,true),x,2.776,26.053,1.31,.239,Math.PI,1.27)
 city.cell(x,26,3.2,2.3,k=>{
  canopy(k,x,3.187,26.141,5.46,w)
  for(const s of [-1,1]){
   k.pole(iron,x+s*1.565,2.867,26.139,.136,.625,.136)
   k.pole(gold,x+s*1.565,2.952,26.139,.187,.071,.187)
   k.lamp(x+s*2.04,2.327,25.574,0xff5e21,4.61,4.21)
  }
 },{range:51,shadow:false})
 const rooms=[
  [-1,-6,'南山钟表行',['校时','修表','配件'],['机械表','台钟','怀表']],
  [1,-5,'深圳邮政',['南山','福田','罗湖'],['退件','包裹','信件']],
  [1,11,'鹏城茶餐厅',['丝袜奶茶','酥皮蛋挞','菠萝油'],['鸳鸯','叉烧饭','云吞面']]
 ]
 for(const [side,z,title,first,second] of rooms){
  const center=side*(13.03+(z===11?9.33:8.07)*.5)
  for(const s of [-1,1]){
   const yaw=s===1?Math.PI:0
   const titles=s===1?first:second
   for(let j=0;j<3;j++){
    const txt=titles[j]
    const px=center-s*(j-1)*(z===11?3.056:2.531)
    // Enamel nameplates above the English sorting trays or menu.
    add(placard(txt,side<0,false,true),px,4.513,z+4.966*s,txt.length*.345,.325,yaw,1.72)
   }
  }
  add(placard(title,false,false,true),side*11.038,4.94,z,title.length*.645,.596,-side*half,1.54)
  city.cell(side*16,z,8,6,k=>{
   k.within(side*11.24,4.94,z,-side*half,()=>{
    k.box(graphite,0,0,0,4.256,.735,.375)
    for(const i of [-1,1]){
     k.box(brass,0,i*.327,.203,4.22,.032,.052)
     k.box(gold,i*2.063,0,.205,.043,.64,.038)
     k.line(iron,i*1.637,.241,-.83,i*1.637,.241,.057,.112)
     knot(k,i*1.906,-.828,.184,.781)
    }
   })
   for(const i of [-1,1]){
    k.box(iron,center,4.513,z+i*5.185,8.041,.413,.356)
    k.box(brass,center,4.698,z+i*4.999,8.067,.025,.035)
    k.box(brass,center,4.327,z+i*4.999,8.067,.025,.035)
    lantern(k,side*14.64,4.816,z+2.928*i,.538,w)
    lantern(k,side*21.691,4.84,z+2.957*i,.62,w)
    knot(k,side*23.637,3.279,z+2.284*i,.819)
   }
  },{shadow:false,range:32})
 }
 // The gateway on the inland side carries apartment addresses and
 // scarlet good-luck knots instead of a generic billboard.
 city.cell(0,-22.3,5,3,k=>{
  for(const s of [-1,1]){
   const x=4.316*s
   k.box(tar,x,4.18,-22.377,.65,3.112,.23)
   k.box(gold,x,5.734,-22.369,.711,.088,.303)
   k.box(gold,x,2.623,-22.369,.711,.088,.303)
   k.line(brass,x,5.701,-22.493,x,5.701,-23.987,.068)
   knot(k,x,2.207,-22.341,.906)
   sign(w?s===1?'归途无期':'旧梦难寻':s===1?'四季平安':'万家灯火',x,4.18,-22.24,.635,0)
  }
 },{shadow:false,range:54})
}
