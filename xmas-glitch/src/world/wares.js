import * as T from 'three'
import {Kit,half,material,paint,light,timber,gold,iron,copper,glass} from './kit.js'
import {prop} from './forms.js'

const tau=2*Math.PI,both=[-1,1]
const chestnut=material(3,0x7e4631,.73,.573),ebony=material(3,0x291e1e,.46,.331)
const fir=material(3,0x155040,.51,.426),cordovan=material(3,0x88251f,.86,.467)
const vellum=material(4,0xffefca,.31,.249),dark=paint(0x170e0e,.269)
const oxblood=material(8,0x82151d,.37,.793),enamel=material(8,0x164644,.44,.68)
const gunmetal=material(8,0x424651,.75,.638)
const warm=light(0xffab52,1.51),dialLight=light(0xf8daa6,.39)
const silk=material(8,0xffc56d,.373,.775),red=paint(0xa7081a,.231)
const pearl=paint(0xffdc95,.328),ruby=paint(0x920b23,.164),chocolate=paint(0x3f1712,.211)
const crust=material(3,0xefad58,.32,.12),dough=material(6,0xd5803a,.19,.13)
const bread=material(4,0xfbb951,.24,.197),cream=material(4,0xffe7c3,.15,.37)
const pick=(r,list)=>list[Math.floor(r()*list.length)]
const cylinder=new T.CylinderGeometry(.5,.5,1,28)
const globe=new T.SphereGeometry(.5,16,10)
const rim=new T.TorusGeometry(.494,.006,5,40)
// Profiles are drawn in the vertical meridian from the foot upward.
// All the glaze, rolled lips and catches still read from the side.
function lathe(points,n=18){
 return new T.LatheGeometry(points.map(([d,y])=>new T.Vector2(.5*d,y)),n)
}
const jar=lathe([[0,0],[.81,0],[.96,.041],[1,.077],[1,.656],[.98,.726],[.81,.793],[.83,.85],[.88,.867],[.88,.912],[.76,.934],[.741,.97],[0,.97]])
const cap=lathe([[0,0],[.87,0],[1,.171],[.987,.817],[.96,1],[.877,.984],[.85,.806],[0,.81]])
const stand=lathe([[0,0],[.97,0],[1,.04],[.92,.124],[.565,.174],[.32,.246],[.28,.41],[.42,.49],[.365,.607],[.257,.617],[.243,.803],[.68,1],[0,1]])
const bowl=lathe([[0,0],[.21,.025],[.541,.214],[.714,.378],[.997,.895],[1,.977],[.982,1],[.883,.816],[.61,.353],[.25,.112],[0,.081]],30)
const top=lathe([[.001,0],[.08,.037],[.112,.126],[.696,.429],[.953,.559],[1,.65],[.96,.691],[.667,.773],[.158,.811],[.162,1],[0,1]])
const tart=lathe([[0,0],[.83,0],[.869,.173],[.974,.926],[1,.981],[.924,1],[.883,.847],[0,.79]],16)
const bun=lathe([[0,0],[.74,0],[.94,.114],[1,.309],[.972,.531],[.804,.796],[.63,.938],[.19,1],[0,1]],14)
function turning(k,g,m,x,y,z,w,h,d=w){
 k.piece(g,m,x,y,z,w,h,d)
}
function roundel(k,mat,x,y,z,d,depth){
 k.piece(cylinder,mat,x,y,z,d,depth,d,half)
}
function plinth(k,x,y,z,w,h,d,finish=chestnut){
 k.contact(x,y-.025,z,w*1.48,d*1.66)
 k.round(ebony,x,y+.014,z,w,.028,d)
 k.round(finish,x,y+.494*h,z,w-.038,h-.019,d-.027)
 k.round(silk,x,y+h-.023,z,w-.016,.009,d-.012)
 k.round(finish,x,y+h-.009,z,w,.018,d)
}
function tablet(k,text,x,y,z,w,yaw=0){
 k.within(x,y,z,yaw,()=>{
  for(const s of both)k.rod(silk,s*w*.357,0,0,s*w*.357,.113,-.019,.007)
  k.round(silk,0,.077,0,w,.115,.013,-.201)
  k.round(fir,0,.078,.006,w-.018,.096,.014,-.201)
  k.label(vellum,'~'+text,0,.081,.019,w-.069,.039,0,.004)
 })
}
function hanging(k,tint,x,y,z){
 k.pole(ebony,x,(2.658+y)/2,z,.009,2.658-y,.009)
 k.pole(silk,x,y+.014,z,.051,.061,.051)
 k.piece(bowl,tint,x,y-.038,z,.187,.094,.187,Math.PI)
 k.piece(bowl,warm,x,y-.042,z,.171,.085,.171,Math.PI)
 k.piece(globe,glass,x,y-.13,z,.073,.111,.073)
 k.glow(x,y-.15,z,0xffae54,.528,.518)
}
function casework(k,kind,r){
 for(let j=-6;j<=6;j++){
  k.box(j%5?chestnut:timber,j*.242,1.733,-.442,.239,1.751,.049)
  k.box(ebony,j*.242+.113,1.733,-.413,.009,1.733,.014)
 }
 for(const side of both){
  k.rod(gold,side*1.629,1.692,.61,side*1.125,2.71,.61,.028)
  k.pole(silk,side*1.562,1.125,.557,.228,.024,.219)
  k.pole(gold,side*1.562,2.47,.557,.229,.027,.218)
  k.box(copper,side*1.56,1.821,.635,.029,1.269,.018)
  k.box(ebony,1.479*side,1.762,-.314,.093,1.869,.244)
  k.box(ebony,1.47*side,1.329,-.153,.084,.901,.488)
 }
 for(const y of [1.512,2.112]){
  k.box(chestnut,0,y-.052,-.199,2.891,.091,.492)
  k.box(silk,0,y-.029,.052,2.906,.009,.013)
  k.box(timber,0,y-.078,.058,2.898,.024,.018)
  for(const p of [-1.324,-.514,.514,1.324]){
   k.box(gunmetal,p,y-.184,-.383,.027,.234,.042)
   k.rod(iron,p,y-.274,-.377,p,y-.089,-.014,.016)
   k.ball(silk,p,y-.139,-.191,.04,.04,.04)
  }
 }
 for(const s of both){
  hanging(k,kind===1?oxblood:enamel,s*1.161,s>0?2.367:2.487,.281)
  k.box(silk,1.542*s,.821,.851,.085,.084,.022,0,0,.7854)
 }
 for(let i=-7;i<=7;i++){
  k.ball(gold,i*.219,.824,.854,.017,.019,.011)
  k.box(ebony,i*.207,.82,.677,.017,.093,.089)
 }
 for(const x of [-1.201,.042,1.19]){
  const y=2.622+r()*.038
  k.pole(iron,x,2.676,.052,.011,.177,.011)
  k.ball(warm,x,y,.052,.047,.079,.047)
  k.glow(x,y,.077,0xfeb45e,.416,.471)
 }
}
function wallWatch(k,x,y,z,d,mat,a,b){
 roundel(k,mat,x,y,z,d,.151*d)
 k.ring(silk,x,y,z+d*.071,d)
 roundel(k,dialLight,x,y,z+.081*d,.869*d,.018*d)
 k.piece(rim,gold,x,y,z+.103*d,.615*d,.615*d,.615*d)
 for(let i=0;i<12;i++){
  const t=i*tau/12
  k.box(ebony,x+Math.sin(t)*.365*d,y+Math.cos(t)*.365*d,z+d*.103,.021*d,.08*d,.012*d,0,0,-t)
 }
 for(const [t,l,w] of [[a,.406,.016],[b,.315,.035]]){
  const u=Math.sin(t)*d,v=Math.cos(t)*d
  k.rod(dark,x-.08*u,y-.08*v,z+.112*d,x+u*l,y+v*l,z+.112*d,w*d,.017*d)
 }
 k.ball(gold,x,y,z+.129*d,.069*d,.069*d,.043*d)
}
function clockTrade(k,r){
 for(let i=-3;i<=3;i++){
  const d=.309+r()*.063,x=.405*i
  k.rod(ebony,x,2.353,-.43,x,2.356,-.313,d*.49,d*.49)
  wallWatch(k,x,2.355,-.298,d,i%3?ebony:cordovan,r()*5.31,r()*5.182)
 }
 for(let i=-2;i<=2;i++){
  if(i%2){
   prop(k,'mantel',.565*i,1.518,-.186,.277,.058*i,{grounded:true,gain:1.397})
   continue
  }
  for(let j=-1;j<2;j++){
   const x=i*.547+j*.133,d=.139+r()*.135
   k.round(j===0?fir:cordovan,x,1.515+d/2,-.214,.122,d,.246,0,r()*.13)
   k.box(silk,x,1.513+d*.81,-.082,.121,.012,.007)
   k.box(ebony,x,1.512+d*.474,-.081,.086,.059,.009)
   k.ball(gold,x,1.514+d*.474,-.067,.027,.025,.029)
  }
  k.pole(gold,i*.546,2.039,-.174,.019,.103,.019)
  k.ring(copper,i*.546,1.941,-.174,.076)
 }
 const names=['STAR','WING','MOON']
 for(let i=-1;i<=1;i++){
  const h=i===0?.196:.1
  k.within(i*.89,.884,.233,-.205*i,()=>{
   const mat=[cordovan,fir,chestnut][i+1]
   plinth(k,0,0,0,.824,h,.593,mat)
   if(!i){
    plinth(k,0,h,-.033,.648,.074,.295,ebony)
    wallWatch(k,0,h+.394,-.029,.563,ebony,-.104,-.0087)
    // The turning on the dial and the maker's engraving are separate from
    // the face of the clock. Read them by leaning past the counter.
    for(const d of [.476,.463,.438,.324,.311,.148,.073])
     k.piece(rim,d>.373?gold:chestnut,0,h+.394,.027,d,d,d)
    for(let j=0;j<60;j++){
     const t=tau*j/60,X=Math.sin(t),Y=Math.cos(t)
     if(j%5)k.box(chestnut,X*.211,h+.394+Y*.211,.03,.0028,.013,.006,0,0,-t)
     else k.box(gold,X*.155,h+.394+Y*.155,.031,.013,.013,.006,0,0,.78-t)
    }
    k.label(ebony,'~MERIDIAN',0,h+.295,.032,.156,.021,0,.004)
    k.rod(oxblood,0,h+.395,.045,.162,h+.334,.045,.004)
    k.ball(gold,0,h+.398,.048,.026,.024,.016)
    k.pole(silk,0,h+.714,-.042,.074,.104,.068)
    k.ring(gold,0,h+.796,-.04,.143)
    for(const side of both){
     turning(k,stand,silk,side*.277,h+.069,-.039,.094,.24)
     k.pole(silk,side*.273,h+.487,-.03,.032,.396,.033)
     k.ball(ebony,side*.274,h+.71,-.03,.098,.087,.09)
     k.ball(gold,side*.274,h+.749,-.03,.055,.057,.047)
    }
   }else prop(k,'mantel',0,h+.003,.008,.33,0,{gain:i<0?1.51:1.971,tint:i<0?0xffccb1:0xadeffe,grounded:true})
   tablet(k,names[i+1],0,h,.278,.315)
  })
 }
 for(let i=-4;i<=4;i++){
  if(!i||Math.abs(i)===3)continue
  const d=.081+.07*r()
  const x=i*.327
  k.within(x,.884,.651,.143*Math.sin(i),()=>{
   k.round(ebony,0,.021,0,.224,.041,.186)
   k.round(oxblood,0,.045,0,.201,.016,.163)
   k.round(ebony,0,.081,-.057,.224,.139,.029,-.309)
   prop(k,'watch',0,.047,.017,d,0,{rx:-.37,gain:2.18})
  })
 }
 for(const side of both){
  k.box(silk,side*.89,1.349,-.218,.031,.431,.03)
  k.ring(silk,side*.89,1.326,-.197,.216)
  k.ring(gold,side*.89,1.297,-.191,.168)
 }
}
function preserves(k,x,y,z,h,c,r){
 const w=h*(.609+r()*.262)
 turning(k,jar,c,x,y,z,w,h)
 turning(k,cylinder,r()>.5?vellum:bread,x,y+h*.371,z,w*1.027,h*.349)
 turning(k,cap,silk,x,y+h*.879,z,w*.94,.124*h)
 for(const f of [.21,.519])k.pole(ebony,x,y+h*f,z,w*1.061,.011*h,w*1.061)
 k.round(oxblood,x,y+h*.364,z+w*.497,w*.511,h*.138,.013)
 for(let j=-1;j<=1;j++)k.box(silk,x+w*.14*j,y+h*.361,z+w*.537,w*.07,h*.072,.011)
}
function pastries(k,r){
 for(let level of [0,1]){
  const count=level?11:14
  for(let i=0;i<count;i++){
   const x=(i-(count-1)*.5)*(level?.247:.191)
   if(i===3&&!level){
    prop(k,'teapot',x-.047,1.517,-.171,.191,1.771,{gain:1.413,grounded:true})
   }else if(i!==2||level){
    preserves(k,x,level?2.116:1.518,r()*.067-.172,level?.226+.079*r():.166+.074*r(),pick(r,[enamel,oxblood,ruby,chocolate]),r)
   }
  }
 }
 for(let i=-1;i<=1;i++){
  k.within(.713*i-.293,.884,.255,i*-.053,()=>{
   plinth(k,0,0,0,.686,.071,.571)
   k.box(cream,0,.071,0,.641,.005,.497)
   for(let s of both){
    k.box(chestnut,.326*s,.107,0,.026,.104,.546)
    k.box(chestnut,0,.107,.26*s,.677,.108,.019)
    k.box(copper,0,.151,.26*s,.681,.014,.025)
   }
   for(let a=-1;a<=1;a++)for(let j=0;j<4;j++){
    if(a===1&&j===2&&i!==0)continue
    const d=.126+.023*r(),x=(j-1.5)*.159+r()*.014,z=a*.158+(r()-.5)*.019
    k.contact(x,.049,z,d*1.27,d*1.55,.813)
    if(i===-1){
     turning(k,tart,crust,x,.073,z,d,.059)
     turning(k,bun,cream,x,.118,z,d*.891,.027)
     for(let n=0;n<=4;n++){
      const t=n*tau/5+.17*a
      const u=x+Math.sin(t)*d*.237,v=z+Math.cos(t)*d*.237
      k.piece(globe,n%3===0?oxblood:red,u,.147+.006*r(),v,.044,.051,.041,.147,0,t)
     }
     k.ball(cream,x,.158,z,.046,.055,.045)
    }else if(!i){
     const h=.079+.027*r()
     turning(k,bun,dough,x,.074,z,d,h,d*.939)
     turning(k,bun,j%3?chocolate:pearl,x,h*.759+.074,z,d*.861,h*.323,d*.842)
     for(let c=-1;c<2;c++)k.ball(j%3?bread:chocolate,x+c*d*.218,.073+h*1.082,z+r()*.018,.019,.009,.024,0,c*.51)
    }else{
     const t=.269*r()-.166
     for(let c=-2;c<=2;c++){
      const f=1-Math.abs(c)*.163
      k.piece(globe,c%2?crust:bread,x+c*.025,.116,z-.013*c*c,d*.317,d*.736*f,d*.82*f,0,.258*c+t,.138*c)
     }
    }
   }
   tablet(k,['BERRY','COCOA','HONEY'][i+1],0,.003,.399,.339,.052*r())
  })
 }
 // A cast iron balance. A few buns sit in the removable brass dish.
 k.within(1.031,.883,.236,-.276,()=>{
  plinth(k,0,0,0,.529,.114,.429,fir)
  turning(k,stand,enamel,0,.109,-.014,.409,.408)
  k.pole(silk,0,.503,0,.221,.047,.221)
  turning(k,bowl,copper,0,.525,0,.713,.176)
  k.piece(rim,silk,0,.701,0,.72,.72,.72,half)
  for(let i=0;i<7;i++){
   const x=Math.sin(i)*.18,z=Math.cos(i)*.18
   turning(k,bun,i%3?dough:bread,x,.621,z,.161,.131)
  }
  for(let i of [-1,1])turning(k,bun,crust,i*.077,.696,.027,.16,.126)
  wallWatch(k,0,.303,.169,.361,enamel,-.883,.271)
  k.label(ebony,'KG',0,.232,.208,.052,.024,0,.004)
  k.piece(rim,silk,0,.299,.21,.293,.293,.293)
  for(let i=0;i<9;i++){
   const t=tau*(i-4)/11
   k.box(oxblood,Math.sin(t)*.097,.303+Math.cos(t)*.097,.209,.006,.014,.006,0,0,-t)
  }
  for(const x of [-.21,.21]){
   k.round(copper,x,.069,.217,.046,.061,.015)
   k.ball(gold,x,.071,.229,.017,.017,.023)
  }
 })
 for(let j=0;j<3;j++){
  const w=.101-j*.018,x=1.204-(.136*j),h=.118-.012*j
  turning(k,stand,gunmetal,x,.886,.614,w,h)
  k.pole(copper,x,.886+h,.614,w*.446,.026,w*.446)
 }
 prop(k,'oil',-1.312,.884,.663,.367,.12,{gain:1.671,grounded:true,lux:1.893})
 k.glow(-1.312,1.07,.657,0xffad41,.553,.985)
}
function locomotive(k,x,y,z){
 k.within(x,y,z,0,()=>{
  k.box(ebony,0,.113,0,1.021,.087,.307)
  k.box(oxblood,0,.165,0,1.176,.061,.367)
  k.box(silk,0,.188,.186,1.159,.017,.012)
  k.piece(cylinder,enamel,-.128,.344,0,.29,.607,.29,0,0,half)
  for(let i=-1;i<=1;i++)k.piece(cylinder,i===-1?silk:copper,-.14+i*.269,.344,0,.309,.026,.309,0,0,half)
  k.piece(cylinder,gunmetal,-.467,.346,0,.27,.066,.271,0,0,half)
  k.piece(cylinder,glass,-.51,.368,0,.066,.046,.066,0,0,half)
  k.glow(-.557,.361,0,0xffaa63,.247,.691)
  k.pole(ebony,-.279,.537,0,.114,.164,.114)
  k.piece(bowl,oxblood,-.279,.579,0,.205,.096,.205)
  k.pole(silk,-.279,.668,0,.212,.023,.213)
  k.pole(copper,-.017,.514,0,.14,.073,.139)
  k.piece(globe,silk,-.017,.546,0,.148,.096,.143)
  k.round(cordovan,.357,.274,0,.379,.172,.349)
  for(const s of both)for(const a of both)k.pole(silk,.357+s*.151,.474,a*.135,.033,.24,.034)
  k.round(enamel,.351,.613,0,.478,.061,.424)
  k.box(copper,.351,.657,0,.347,.026,.328)
  k.label(vellum,'404',.352,.28,.182,.182,.083,0,.014)
  for(const side of both){
   for(let j=0;j<4;j++){
    const x=-.407+j*.266,d=j===0?.143:.224
    roundel(k,ebony,x,d*.5,.17*side,d,.059)
    k.ring(silk,x,d*.5,.201*side,d*.91)
    roundel(k,oxblood,x,d*.5,.204*side,d*.74,.009)
    roundel(k,gold,x,d*.5,.219*side,d*.28,.021)
   }
   k.rod(iron,-.14,.084,.236*side,.39,.084,.236*side,.022)
  }
 })
}
function toyshop(k,r){
 for(let j=-4;j<=4;j++){
  const x=j*.303
  k.pole(ebony,x,1.541,-.116,.141,.014,.141)
  k.pole(copper,x,1.551,-.116,.105,.012,.105)
  turning(k,top,pick(r,[oxblood,enamel,copper]),x,1.522,-.116,.209,.244)
  k.pole(gold,x,1.705,-.117,.027,.142,.027)
  k.ring(silk,x,1.803,-.11,.062)
  k.box(silk,x,1.922,-.411,.018,.339,.013)
  k.rod(copper,x,1.812,-.398,x,1.819,-.103,.011)
  k.pole(silk,x,1.831,-.101,.013,.033,.013)
  const w=.167+r()*.057
  k.round(j%2?cordovan:fir,x,2.118+w*.5,-.173,w,w,w)
  k.box(silk,x,2.119+w*.5,-.173,.018,w+.004,w+.009)
  k.box(copper,x,2.119+w*.5,-.173,w+.006,.022,w+.005)
 }
 plinth(k,.031,.884,.274,2.869,.124,.591)
 for(let i=-11;i<=11;i++)k.box(chestnut,i*.119,1.017,.318,.041,.032,.441)
 for(const s of both)k.box(iron,0,1.039,.318+s*.171,2.747,.029,.028)
 locomotive(k,-.741,1.054,.318)
 for(let i=0;i<2;i++){
  const x=.264+i*.752
  k.box(ebony,x,1.154,.318,.736,.051,.307)
  k.round(i?fir:oxblood,x,1.293,.318,.694,.253,.337)
  for(const d of both){
   roundel(k,gunmetal,x+.236*d,1.131,.503,.15,.059)
   k.ring(silk,x+.236*d,1.131,.538,.129)
   roundel(k,copper,x+.236*d,1.131,.549,.058,.017)
  }
  for(const h of [1.195,1.41])k.box(copper,x,h,.318,.698,.016,.344)
  if(i){
   for(let j=-2;j<=2;j++)k.round(warm,x+j*.127,1.318,.48,.092,.113,.026)
   k.round(gunmetal,x,1.452,.317,.737,.067,.384)
  }else{
   for(let j=0;j<5;j++)k.piece(globe,ebony,x+(j-2)*.123,1.431,.322,.143,.191,.227)
   k.label(vellum,'~NIGHT',x,1.301,.489,.521,.086,0,.012)
  }
 }
 tablet(k,'EXPRESS',-.173,.884,.698,.481,.023)
}
// Fine stock is grouped separately so it can be culled well before the
// shop's roof, real lamps or cast exterior lettering leave the player.
export function wares(shell,r,kind){
 const k=new Kit(shell.parent,shell.mat,shell.field,shell.glints,false)
 k.inShop=true
 k.position.copy(shell.position)
 k.heading.copy(shell.heading)
 casework(k,kind,r)
 const fill=[pastries,toyshop,clockTrade][kind]
 fill(k,r)
 k.flush()
}
