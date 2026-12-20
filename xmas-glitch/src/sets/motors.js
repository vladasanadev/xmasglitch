import * as T from 'three'
import {two,half,tau,material,light,frost} from './finishes.js'
import {axle} from '../adventure/traffic.js'

export const lacquer=c=>material(-5.2,c,.62,.831)
export const tyre=material(-5.1,0x1a1714,.26,.18),rubber=material(-5.1,0x2c2925,.383,.261)
export const chrome=material(-5.3,0xa8aaab,.391,.961),brushed=material(-5.3,0x77736c,.267,.811)
const chalk=material(-5.1,0xbba87f,.384,.24),enamel=lacquer(0x130f11)
const gunmetal=material(-5.3,0x4d4c49,.34,.72),badge=material(-5.3,0xe7ba7d,.21,.96)
// Lower detail retains every change of section. Only the number of
// angular samples changes, keeping the tyre in contact with the ground.
export function machining(model,low){
 model.userData.distant=low
 model.userData.machine=true
 model.name='Turned '+model.type
 low.name='Distant '+model.type
 return model
}
export function revolve(pts,steps=44){
 const lathe=n=>new T.LatheGeometry(pts.map(([r,z])=>new T.Vector2(r,z)),n).rotateX(half)
 const radius=Math.max(...pts.map(p=>p[0]))
 return machining(lathe(steps),lathe(radius<.125?12:radius<.222?16:24))
}
const carcass=revolve([
 [.205,-.064],[.237,-.077],[.348,-.094],[.393,-.081],[.417,-.064],[.419,.064],[.41,.079],[.401,.088],
 [.372,.098],[.314,.104],[.277,.102],[.254,.092],[.243,.082],[.212,.078],[.206,.064],[.205,-.064]
],64)
const flange=revolve([
 [.211,-.079],[.227,-.072],[.239,.064],[.248,.076],[.251,.084],[.247,.093],[.241,.099],
 [.236,.096],[.229,.081],[.219,.073],[.181,.067],[.14,.074],[.107,.092],[.091,.099],[0,.092]
])
const rim=revolve([[.236,.093],[.24,.101],[.241,.101],[.247,.096],[.248,.09],[.247,.086],[.24,.09]].reverse())
const band=revolve([[.361,.096],[.356,.103],[.287,.105],[.279,.103],[.278,.1]],56)
const hub=revolve([[.097,.092],[.122,.096],[.129,.109],[.128,.113],[.103,.124],[.09,.142],[.066,.155],[.043,.16],[.0,.162]])
const cap=revolve([[.119,.094],[.122,.098],[.124,.104],[.121,.106],[.112,.107],[.112,.111],[.117,.118],[.094,.124],[.084,.128],[.097,.15],[.084,.153],[.07,.172],[.05,.181],[.025,.184],[0,.185]])
const ring=machining(new T.TorusGeometry(.5,.007,5,48),new T.TorusGeometry(.5,.008,4,24))
const roll=machining(new T.TorusGeometry(.5,.015,7,56),new T.TorusGeometry(.5,.015,4,20))
const drum=machining(new T.CylinderGeometry(.5,.5,1,44),new T.CylinderGeometry(.5,.5,1,10))
const bolt=new T.CylinderGeometry(.5,.5,1,6)
const lens=revolve([[.096,.0],[.111,.01],[.108,.017],[.095,.024],[.071,.032],[.041,.038],[0,.041]],48)
const shell=revolve([[0,-.246],[.044,-.234],[.082,-.212],[.116,-.177],[.129,-.139],[.133,-.081],[.131,-.043],[.122,-.014],[.118,.008],[.107,.016],[.104,.004],[.103,-.007]])
const ringFace=revolve([[.13,-.07],[.134,-.064],[.134,-.019],[.131,-.006],[.122,.016],[.118,.021],[.114,.021],[.111,.017],[.108,.006],[.099,.001]])
for(const g of [lens,lens.userData.distant]){
 const {position,uv}=g.attributes
 for(let i=0;i<position.count;i++)uv.setXY(i,position.getX(i)/.111,position.getY(i)/.111)
}
// Tangent blocks are cut diagonally in two rows, with a central channel.
// Compress the loaded rubber at the contact patch rather than bury it.
function tread(){
 const p=[],uv=[],idx=[]
 const rows=[[-.088,-.041],[-.039,-.006],[.006,.039],[.041,.088]]
 for(let j=0;j<52;j++)for(const [l,r] of rows){
  const shift=l<0?0:.43,n=p.length/3
  for(let s=0;s<2;s++)for(let k=0;k<4;k++){
   const out=(k===1||k===2)?r:l
   const a=(j+shift+(k>=2?.877:0)+Math.abs(out)*4.66)*tau/52
   const R=(s?.429:.404)-.005*Math.pow(out/.088,4)
   const y=R*Math.sin(a),weight=Math.max(0,-y-.39)
   p.push(R*Math.cos(a),Math.max(y,-.422),out*(1+weight*1.34))
   uv.push((j+(k>=2?.87:0))/52,out)
  }
  for(let k=0;k<4;k++){
   const next=(k+1)%4
   idx.push(n+k,n+k+4,n+next,n+k+4,n+next+4,n+next)
  }
  idx.push(n+4,n+6,n+5,n+4,n+7,n+6)
 }
 const g=new T.BufferGeometry()
 g.setIndex(idx);g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.computeVertexNormals()
 return g
}
const blocks=machining(tread(),new T.CylinderGeometry(.425,.425,.158,24,1,true).rotateX(half))
const put=(k,model,m)=>k.piece(model,m,0,0,0,1,1,1)

export function roadWheel(k,side,z,body,limo){
 k.within(axle.width*side,.421,z,side*half,()=>{
  k.contact(0,-.416,0,1.062,.536,.96)
  put(k,carcass,tyre);put(k,blocks,rubber)
  put(k,band,limo?chalk:tyre)
  put(k,flange,body);put(k,rim,chrome)
  put(k,limo?cap:hub,chrome)
  k.piece(ring,rubber,0,0,.104,.602,.602,.446)
  k.piece(ring,tyre,0,0,.098,.733,.733,.184)
  k.piece(ring,rubber,0,0,.099,.757,.757,.531)
  k.piece(roll,brushed,0,0,.079,.421,.421,.364)
  k.piece(drum,body,0,0,limo?.182:.16,.081,.016,.081,half)
  k.piece(ring,badge,0,0,limo?.189:.169,.071,.071,.11)
  k.box(badge,0,0,limo?.191:.17,.014,.043,.011,0,0,.23*z)
  for(let i=0;i<12;i++){
   const a=i*tau/12,x=Math.sin(a),y=Math.cos(a)
   k.piece(drum,enamel,x*.174,y*.174,.072,.032,.011,.049,half,0,-a)
   if(i%2)continue
   k.piece(drum,gunmetal,x*.136,y*.136,.085,.042,.016,.042,half)
   k.piece(bolt,brushed,x*.136,y*.136,.096,.031,.024,.031,half,0,a)
  }
  const valve=side*z
  k.pole(tyre,.205*Math.sin(valve),.205*Math.cos(valve),.099,.011,.059,.011,half,.172)
  k.contact(0,-.412,0,.482,.31,.711)
 })
}
const shade={...light(0xc2cfcb,1),layer:-5}
const beam={...light(0xffdda4,6.344),layer:-5,polish:1}
const amber={...light(0xff8f1d,2.873),layer:-5,polish:1}
export function lantern(k,x,y,z,scale,on,warm=false){
 k.piece(shell,enamel,x,y,z,scale,scale,scale)
 k.piece(ringFace,warm?brushed:chrome,x,y,z,scale,scale,scale)
 k.piece(lens,on?warm?amber:beam:shade,x,y,z,scale,scale,scale)
 for(const [dz,d,mat] of [[-.041,.269,gunmetal],[-.055,.272,chrome],[.003,.252,brushed],[.02,.228,gunmetal]]){
  k.piece(ring,mat,x,y,z+dz*scale,d*scale,d*scale,.346*scale)
 }
 if(scale>.86)for(let j=0;j<3;j++){
  const a=j*tau/3
  k.pole(brushed,x+Math.sin(a)*.121,y+Math.cos(a)*.121,z+.014,.009,.009,.009,half)
 }
}

// The polished pressings turn around the front corners. The convex
// section catches a line of window reflections while the centre is dark.
function pressing(points,section){
 const path=new T.CatmullRomCurve3(points.map(([x,y,z])=>new T.Vector3(x,y,z))),P=[],U=[],I=[]
 const steps=36,n=section.length
 for(let i=0;i<=steps;i++){
  const t=i/steps,p=path.getPoint(t),f=path.getTangent(t)
  const norm=new T.Vector3(-f.z,0,f.x).normalize(),b=norm.clone().cross(f).normalize()
  for(let j=0;j<n;j++){
   const [h,w]=section[j]
   const v=p.clone().addScaledVector(norm,w).addScaledVector(b,h)
   P.push(v.x,v.y,v.z);U.push(t,j/n)
   if(i){
    const a=(i-1)*n+j,c=(i-1)*n+(j+1)%n
    I.push(a,a+n,c,c,a+n,c+n)
   }
  }
 }
 const g=new T.BufferGeometry()
 g.setIndex(I)
 g.setAttribute('position',new T.Float32BufferAttribute(P,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
 g.computeVertexNormals()
 return g
}
const lip=[[0,0,0],[.546,.001,-.017],[.728,.002,-.038],[.857,.014,-.085],[.917,.019,-.151],[.933,.02,-.21],[.921,.014,-.28],[.881,.017,-.398]]
const bow=lip.slice(1).reverse().map(([x,y,z])=>[-x,y,z]).concat(lip)
const valance=pressing(bow,[[-.064,-.026],[-.071,-.003],[-.063,.022],[-.045,.029],[-.021,.026],[.019,.026],[.045,.031],[.064,.024],[.071,.003],[.064,-.026],[.042,-.038],[-.042,-.038]])
const insert=pressing(bow,[[-.021,.021],[-.018,.03],[.017,.03],[.021,.021]])
const stop=revolve([[.06,-.11],[.153,-.108],[.174,-.084],[.18,-.04],[.161,.025],[.144,.051],[.129,.059],[.087,.069],[0,.076]],24)
const flint=material(8,0x222325,.48,.45)
const brassPin=material(-5.3,0xe0b56c,.47,.863)
export function valances(k,mail){
 // Engine protection, axle casings, leaf springs and crossmember.
 for(let i of two){
  k.round(flint,i*.332,.306,.016,.071,.114,4.532)
  k.line(gunmetal,.378*i,.372,1.963,.46*i,.351,2.302,.061)
  for(let z of [axle.front,axle.rear]){
   k.piece(drum,gunmetal,.342*i,.421,z,.117,.671,.117,0,0,half)
   k.piece(drum,tyre,.516*i,.421,z,.217,.256,.217,0,0,half)
   for(let u of two)k.line(tyre,.414*i,.273,z+.348*u,.416*i,.356,z+.498*u,.046)
   for(let j=0;j<3;j++){
    const halfLength=.426-j*.062
    k.box(flint,.418*i,.263+.02*j,z,.103,.027,halfLength*2)
   }
  }
 }
 for(let dir of two){
  const z=dir<0?(mail?-2.418:-2.312):2.357
  k.within(0,.348,z,dir>0?0:Math.PI,()=>{
   put(k,valance,chrome);put(k,insert,gunmetal)
   k.round(gunmetal,0,.003,-.117,1.298,.079,.083)
   for(let i of two){
    k.piece(stop,brushed,.371*i,.034,-.009,.246,1.06,1)
    k.piece(stop,enamel,.371*i,.034,.015,.174,.813,.821)
    k.line(gunmetal,.913*i,.02,-.27,.65*i,.062,-.349,.039)
    for(let j of [.233,.563,.728]){
     k.piece(bolt,chrome,j*i,0,.039-.064*j*j,.026,.021,.026,half)
    }
    k.piece(drum,gunmetal,.883*i,.017,-.396,.072,.017,.127,half,.22*i)
   }
  })
 }
}
export function signalLights(k,i,on){
 const x=.811*i
 k.piece(shell,brushed,x,.963,1.577,.423,.486,.631)
 lantern(k,x,.962,1.593,.416,on,true)
 k.piece(drum,enamel,x,.927,1.532,.124,.026,.147)
 k.piece(drum,brassPin,x,.936,1.532,.119,.023,.137)
}

// The track of each blade lies on the same inclined plane as the
// windshield. The trim and pivot are proud of the outer glass by 9 mm.
const glassZ=y=>.739-Math.tan(.423)*(y-1.455)
const pitch=-.423
const felt=material(10,0x51382b,.4,.263)
const ivory=material(4,0xe6ce9e,.157,.132)
const red=material(11,0x821f15,.346,.22)
const lamp=light(0xffbf71,2.51)
export function wiper(k,i,body){
 const low=1.134,high=1.777
 for(let y of [low,high]){
  k.round(tyre,.338*i,y,glassZ(y),.687,.047,.061,pitch)
  k.line(chrome,.012*i,y,glassZ(y)+.032,.665*i,y,glassZ(y)+.032,.016)
 }
 k.rod(tyre,i*.654,low,.884,i*.654,high,.597,.032,.053)
 k.rod(brushed,i*.67,low,.913,i*.67,high,.616,.014,.027)
 const y=1.189,z=glassZ(y)
 k.piece(drum,enamel,.071*i,y,z+.022,.052,.043,.052,half+pitch)
 k.piece(bolt,brushed,.071*i,y+.009,z+.051,.024,.027,.024,half+pitch)
 k.rod(tyre,i*.117,1.19,.874,i*.626,1.246,.847,.016,.017)
 k.line(gunmetal,.071*i,y+.01,z+.047,.392*i,1.223,glassZ(1.223)+.031,.016)
 k.line(brushed,.392*i,1.223,glassZ(1.223)+.031,.616*i,1.252,.853,.009)
 k.line(brushed,.159*i,1.198,.886,.392*i,1.223,glassZ(1.223)+.031,.012)
 k.piece(bolt,chrome,i*.392,1.232,.884,.023,.016,.023,half+pitch)
 k.rod(body,i*.782,1.121,.839,i*.764,1.729,.551,.057,.066)
 k.rod(gunmetal,i*.731,1.119,.809,i*.707,1.778,.506,.064,.074)
 k.line(tyre,.713*i,1.151,.862,.713*i,1.743,.598,.028)
 k.line(chrome,.726*i,1.159,.831,.721*i,1.742,.569,.014)
 k.line(tyre,.728*i,1.747,.577,.722*i,1.747,-.243,.053)
 k.line(brushed,.733*i,1.722,.579,.731*i,1.722,-.217,.014)
 for(let y of [.446,.913])k.round(brushed,.781*i,y,.707,.032,.062,.073)
 k.rod(body,.762*i,.548,.86,.773*i,1.11,.83,.061,.047)
 k.rod(tyre,.768*i,.573,.813,.786*i,1.11,.796,.013,.014)
 k.line(brushed,.792*i,.421,.906,.795*i,.434,-.897,.013)
 k.line(enamel,.797*i,.449,.869,.797*i,.462,-.862,.02)
 // Caulk the top of the windshield with the last trace of the snow.
 for(let j=0;j<7;j++){
  const t=(j+.41)/7,h=.019+.017*Math.sin(j*.634+2*i)**2
  const d=.102+.041*Math.sin(j*1.47+i)**2
  k.ball(frost,i*(.036+.561*t),1.164+h*.07,.907,d,h,.072)
 }
}
export function cabDetails(k,mail,body,lit){
 // Headliner, light, stitched front seats, door hardware and instruments.
 k.round(felt,0,1.741,mail?.263:-.348,1.323,.041,mail?.706:1.791)
 k.round(enamel,0,1.704,.219,.193,.034,.127)
 k.round(lit?lamp:ivory,0,1.681,.219,.152,.025,.096)
 if(lit){
  k.lamp(-.099,1.596,.216,0xffb164,.681,1.086,.09)
  k.glow(0,1.673,.218,0xff9137,.48,.354)
 }
 for(const i of two){
  k.round(felt,i*.337,1.266,mail?-.022:-.21,.541,.44,.112,-.138)
  for(let j=-3;j<=3;j++){
   k.round(red,i*.338+.069*j,1.281,mail?.027:-.161,.065,.364,.038,-.134)
  }
  k.round(enamel,i*.687,1.074,.271,.031,.119,.726)
  k.line(brushed,i*.657,1.077,.119,i*.653,1.094,.237,.024)
  if(!mail){
   k.round(body,i*.693,1.387,-1.514,.131,.762,.298,-.528)
   k.round(enamel,i*.704,1.743,-.869,.064,.101,1.012,-.031)
   k.line(chrome,i*.737,1.743,-1.326,i*.737,1.718,-.353,.021)
   k.round(body,i*.776,.754,-.867,.061,.78,1.082)
   k.line(enamel,i*.816,.592,-.306,i*.816,1.084,-.311,.012)
   k.line(brushed,i*.827,1.008,-.944,i*.827,1.014,-.82,.027)
   k.box(tyre,i*.763,1,-1.626,.021,.176,.119)
   k.round(body,i*.682,1.119,-1.59,.171,.199,.42,-.242)
  }
 }
 k.round(felt,0,1.135,.572,1.148,.173,.241)
 for(let i=0;i<4;i++){
  k.piece(drum,chrome,.058+.127*i,1.197,.543,.123,.173,.115,half)
  k.piece(drum,enamel,.058+.127*i,1.19,.459,.104,.019,.105,half)
  k.rod(lit?lamp:ivory,.058+.127*i,1.19,.448,.041+.154*i,1.223,.448,.007,.009)
 }
 // A miniature metal star hangs from the rear-view mirror by its loop.
 k.line(gunmetal,0,1.659,.486,.013,1.517,.495,.004)
 for(let j=0;j<4;j++){
  const a=j*Math.PI/4
  k.box(brassPin,.013,1.494,.5,.009,j%2?.061:.079,.006,0,.402,a)
 }
 if(mail){
  // At the empty passenger seat a satchel full of stamped post.
  k.round(felt,-.39,1.165,.26,.446,.274,.212,0,.264)
  k.round(red,-.39,1.205,.34,.434,.156,.051,.14,.264)
  for(let j=0;j<6;j++){
   const y=1.279+.049*Math.cos(j*1.965)
   k.box(ivory,-.407+.033*Math.cos(j),y,.167+j*.024,.264,.146,.017,-.304+j*.067,.196,.12*Math.sin(j*9.87))
   k.box(red,-.311+.033*Math.cos(j),y+.05,.161+j*.024+.01*j,.036,.038,.012)
  }
  for(let i of two)k.box(brassPin,-.37+i*.147,1.181,.366-i*.041,.026,.041,.021,0,.261)
 }
}
