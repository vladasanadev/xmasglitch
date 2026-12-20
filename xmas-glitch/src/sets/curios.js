import * as T from 'three'
import {prop} from '../world/forms.js'
import {arc,dial} from '../world/clockwork.js'
import {two,half,tau,shapes,light,paint,material,choose,glass,cream,pearl,gold,copper,iron,walnut,oak,ebony,spruce,wine,white,chair,grille,steel,green,tar,navy,graphite,arctic,brass,signal,berry,filament,envelope} from './finishes.js'
const gauze=material(4,0xd4b185,.74,.066),cocoa=paint(0x3c190b,.18),shale=material(5,0x42655b,1.29,.79)
const malachite=material(5,0x477353,.89,.29),syrup=light(0xe28a3c,.496),mist=light(0xa1edf8,.671)
const tea=paint(0x230b06,.217),mint=paint(0x395933,.107),rum=paint(0x763218,.142),sherry=paint(0x44111b,.092)
const vellum=material(4,0xf9e8ab,.65,.19),ink=paint(0x21182a,.459),twine=paint(0x896b45,.681)
const leather=material(11,0xb5362f,.66,.447),satin=material(5,0xeeb493,.55,.482)
const folios=[navy,chair,walnut,spruce,wine,ink,green],liquor=[mint,spruce,rum,sherry,tea]
const lead=material(8,0xa38163,.73,.81),glaze=paint(0x092e2c,.041)
const lathe=(p,n=14)=>new T.LatheGeometry(p.map(([a,b])=>new T.Vector2(a,b-.5)),n)
const bottle=lathe([[0,.036],[.413,0],[.491,.013],[.5,.058],[.5,.616],[.456,.669],[.238,.732],[.182,.773],[.161,.937],[.211,.952],[.212,.994],[.176,1],[0,1]],11)
const fluted=lathe([[0,0],[.459,0],[.491,.039],[.494,.123],[.288,.161],[.25,.297],[.216,.33],[.231,.482],[.335,.569],[.39,.602],[.388,.654],[.221,.693],[.18,.831],[.484,.91],[.484,.984],[.4,1],[.0,1]])
const china=lathe([[0,.07],[.283,.06],[.323,.017],[.351,.017],[.406,.063],[.463,.613],[.466,.974],[.43,1],[.414,.926],[.39,.31],[0,.31]],20)

function spirit(k,x,y,z,size,style,r){
 const w=size*(.243+.118*r())
 k.piece(bottle,style,x,y+size*.5,z,w,size,w,0,r()*tau)
 k.pole(choose(r,[ebony,gold,leather]),x,y+size*.963,z,w*.431,.117*size,w*.431)
 if(r()>.12){
  k.pole(choose(r,[gauze,vellum,navy,leather]),x,y+size*.339,z,w*1.034,.29*size,w*1.034)
  if(r()>.72)k.pole(gold,x,y+.427*size,z,w*1.042,.027*size,w*1.042)
 }
}
function taper(k,x,y,z,h,w){
 k.piece(fluted,w?steel:lead,x,y+.086,z,.127,.172,.127)
 k.pole(gauze,x,y+.165+h*.5,z,.066,h,.066)
 k.pole(ink,x,y+.174+h,z,.007,.03,.007)
 k.ball(w?arctic:glass,x,y+h+.212,z,.024,.077,.024,0,0,-.136)
 k.glow(x,y+h+.211,z,w?0x7efbff:0xffae4f,.628,1.093)
}
function stack(k,r,x,y,z,h=.288){
 k.within(x,y,z,r()*.21-.104,()=>{
  for(let n=0;n<3;n++){
   k.within(0,n*h/3,0,r()*.15,()=>{
    k.box(vellum,0,h*.166,0,.387,h*.304,.322)
    for(let i of two)k.box(choose(r,folios),0,h*(.165+i*.139),0,.417,h*.043,.347)
    k.round(choose(r,folios),0,h*.149,.167,.415,h*.327,.067)
    for(const j of two)k.box(copper,j*.168,h*.149,.203,.016,h*.317,.018)
   })
  }
  k.contact(0,-.023,0,.657,.573,.81)
 })
}
function letters(k,r,x,y,z,count){
 k.within(x,y,z,r()*.37-.189,()=>{
  for(let j=0;j<count;j++){
   k.box(j%3?vellum:gauze,0,.026*j+.012,0,.279,.025,.18,0,r()*.096-.049)
  }
  const top=count*.026
  k.box(twine,0,top*.5,0,.012,top+.006,.193)
  k.box(twine,0,top*.5,0,.297,top+.005,.011)
  k.pole(berry,0,top+.005,0,.049,.019,.049)
  k.contact(0,-.022,0,.388,.297)
 })
}

function setting(k,r,x,y,z,yaw,s=1){
 k.within(x,y,z,yaw,()=>{
  prop(k,'plate',0,0,0,.026*s,0,{gain:1.65,grounded:true})
  prop(k,'cup',0,.011*s,0,.087*s,0,{gain:1.59})
  k.pole(tea,0,.087*s,.002,.111*s,.004,.109*s)
  k.ball(steel,-s*.022,.031*s,.082*s,.047,.008,.026)
  k.box(steel,-s*.083,.034*s,.083*s,.112,.006,.009,0,.18)
  k.contact(0,-.022,0,s*.354,s*.365)
 })
}
export function booth(k,r,w){
 const trim=w?steel:copper,cloth=w?shale:leather
 for(let i of two){
  k.piece(fluted,trim,0,.424,i*.398,.351,.793,.351)
  k.box(iron,0,.053,i*.398,1.04,.08,.169)
  k.round(ebony,i*1.067,.201,0,.526,.39,1.338)
  k.round(cloth,i*1.058,.441,0,.513,.167,1.325)
  k.round(w?grille:walnut,i*1.235,.781,0,.139,1.149,1.392,0,0,-.071*i)
  for(let j=-3;j<=3;j++){
   k.round(cloth,i*1.147,.894,j*.184,.141,.844,.186,0,0,-.081*i)
   k.ball(lead,i*1.079,.983,j*.184,.037,.042,.038)
  }
  k.box(trim,i*1.289,1.369,0,.172,.022,1.381)
  k.contact(i,.022,0,1.08,2.32)
 }
 k.round(ebony,0,.766,0,1.573,.102,1.381)
 k.round(trim,0,.813,0,1.561,.021,1.41)
 k.round(w?shale:oak,0,.847,0,1.554,.062,1.401)
 const h=.879
 k.box(w?navy:gauze,0,h+.002,.05,.373,.007,1.254)
 for(let i of two){
  k.box(lead,i*.157,h+.007,.05,.007,.003,1.24)
  setting(k,r,i*.473,h,i*.107,.711*r()+i*half,1.029)
 }
 prop(k,'teapot',-.014,h+.006,-.293,.209,r()*.71-1.637,{gain:1.635,grounded:true})
 taper(k,.098,h+.006,.522,.127,w)
 k.lamp(.092,h+.424,.523,w?0x57cadd:0xffa356,1.723,2.061,.31)
 if(r()>.51)envelope(k,-.362,h,.436,.66,-.24)
 else stack(k,r,.433,h,-.397,.144)
 k.contact(0,.028,0,3.71,2.26)
}
function espresso(k,r,x,y,z,w){
 k.within(x,y,z,.13,()=>{
  k.round(ebony,0,.053,0,.911,.094,.569)
  k.box(steel,0,.116,.112,.699,.049,.307)
  k.round(w?grille:spruce,0,.352,-.142,.848,.622,.276)
  k.round(lead,0,.629,-.032,.939,.241,.511)
  k.box(ebony,0,.741,0,.89,.026,.411)
  k.pole(gold,0,.642,.223,.163,.037,.163,half)
  k.pole(gauze,0,.642,.245,.142,.013,.142,half)
  k.rod(ebony,0,.636,.253,.048,.672,.253,.009)
  for(let i of two){
   k.piece(fluted,steel,i*.224,.479,.137,.129,.129,.129)
   k.line(ebony,i*.224,.458,.144,i*.352,.448,.284,.034)
   k.pole(ebony,i*.359,.644,.222,.077,.068,.077,half)
   k.pole(w?arctic:filament,i*.276,.652,.232,.037,.017,.037,half)
   for(let j=0;j<3;j++)k.piece(china,cream,i*(.087+j*.144),.802,.043,.129,.096,.129,Math.PI)
  }
  k.contact(0,-.024,0,1.43,.8)
 })
}
export function barTop(k,r,w){
 const y=1.197
 espresso(k,r,3.132,y,-.208,w)
 prop(k,'oil',-2.618,y,-.16,.657,-.317,{lux:4.153,grounded:true,glow:w?0x43e0ff:0xffbe59})
 k.glow(-2.618,y+.263,-.16,w?0x79c6ff:0xffa847,1.442,1.263)
 k.lamp(-2.583,y+.389,-.006,w?0x43bcff:0xffae57,4.369,3.599,.114)
 k.round(w?basaltGlaze:malachite,.074,y+.012,.099,2.247,.018,.772)
 prop(k,'teapot',-.822,y+.021,-.04,.237,.723,{gain:1.79,grounded:true})
 for(let x of [.2,.577,1.65,-3.423])setting(k,r,x,y+(Math.abs(x)<1?.021:.0),.327-r()*.28,r()*6)
 stack(k,r,1.983,y,-.221,.35)
 for(let j=0;j<5;j++)spirit(k,-1.938+.199*j,y,-.287+.233*(j%2),.27+r()*.213,choose(r,liquor),r)
 for(let i of two){
  for(let j=0;j<4;j++)k.line(copper,i*(.58+j*1.071),.167,.68,i*(.58+j*1.071),.167,.936,.045)
  k.line(gold,i*3.926,.167,.923,0,.167,.923,.066)
 }
}
const basaltGlaze=material(8,0x161629,.578,.671)

function backbar(k,f,r,w){
 // A sunburst cabinet built around the jukebox. All measurements are in
 // metres from the inside face of the east wall. The centre is kept open.
 const wood=w?graphite:walnut,metal=w?steel:copper,glint=w?mist:syrup
 k.box(w?grille:ebony,0,2.34,0,11.13,4.67,.111)
 for(let i of two){
  k.box(wood,3.268*i,.529,.354,4.414,1.028,.716)
  k.box(lead,3.268*i,1.074,.371,4.49,.079,.766)
  for(let j of [1.101,2.469,3.915,5.36]){
   k.box(wood,i*j,2.44,.253,.137,4.18,.47)
   k.pole(metal,i*j,2.82,.481,.123,3.332,.127)
   k.piece(fluted,metal,i*j,4.185,.476,.267,.431,.266)
   k.piece(fluted,metal,i*j,1.273,.476,.233,.316,.233)
  }
  for(let x of [1.777,3.187,4.639]){
   k.box(glaze,x*i,2.732,.075,1.33,3.10,.078)
   arc(k,metal,x*i,3.578,.322,.657,.066,.253,19)
   arc(k,glint,x*i,3.578,.335,.615,.017,.047,19)
   for(let j=-2;j<=2;j++)k.line(metal,x*i,3.486,.259,x*i+.592*Math.sin(j*.503),3.593+.592*Math.cos(j*.503),.26,.022)
   for(let j=0;j<4;j++){
    const y=1.115+j*.568
    k.box(wood,x*i,y-.022,.293,1.331,.071,.556)
    k.box(metal,x*i,y-.019,.564,1.327,.026,.028)
    k.box(glint,x*i,y+.041,.171,1.286,.077,.054)
    // Bottles in small families with gaps for missing stock.
    const s=.339+r()*.124,type=choose(r,liquor)
    for(let a=-3;a<4;a++)if(r()>.147)spirit(k,x*i+a*.164,y+.014,.291+r()*.158,s*(.842+r()*.185),r()>.317?type:choose(r,liquor),r)
   }
   k.lamp(x*i,3.629,.674,w?0x59b4e7:0xffb056,1.29,2.982)
   k.glow(x*i,3.904,.356,w?0x2fb2ff:0xffbf5e,.91,.741)
  }
 }
 k.box(shale,0,2.119,.117,2.083,4.251,.146)
 for(let x of [-1,.997])k.pole(metal,x,2.786,.353,.068,2.103,.068)
 for(const [j,x]of [1.027,.957,.629].entries())arc(k,j==1?glint:metal,0,3.045,.313,x,.061,.174,24)
 for(let j=-7;j<=7;j++){
  const a=j*.186
  k.line(metal,.63*Math.sin(a),3.045+.63*Math.cos(a),.342,.93*Math.sin(a),3.045+.93*Math.cos(a),.342,.021)
 }
 for(let j of [-1,1]){
  k.box(metal,0,2.893+j*.267,.292,2.03,.031,.044)
  k.box(wood,0,4.47+j*.14,.332,10.91,.102,.718)
 }
 k.label(w?arctic:filament,w?'~STATIC':'~CANDLE',0,2.917,.34,1.672,.256,0,.031)
 k.lamp(0,2.462,1.437,w?0x64dafb:0xffb568,5.91,4.916,.166)
 if(!w)for(let i of two){
  f.swag(Math.min(.0,i*5.17),4.388,.836,Math.max(.0,i*5.17),.492,.58)
  f.bow(i*5.066,4.224,.927,.564)
 }
 if(!w)f.bow(0,4.249,.885,.78)
}
function pastry(k,r,x,y,z,scale){
 const crust=[paint(0xcd8043,.497),paint(0xa45127,.472),paint(0xe4aa60,.67)]
 k.piece(fluted,copper,x,y+.089,z,.247,.169,.243)
 k.pole(white,x,y+.185,z,.5,.018,.503)
 for(let n=0;n<9;n++){
  const a=n*2.399,t=n>5?.096:.169,py=y+(n>5?.288:.232)
  k.ball(choose(r,crust),x+Math.cos(a)*t,py,z+Math.sin(a)*t,.14*scale,.082,.111*scale,0,a)
  if(n>5)k.ball(berry,x+Math.cos(a)*t,py+.04,z+Math.sin(a)*t,.036,.021,.036)
 }
}
export function pantry(k,r,i,x,y){
 if(i===0){
  prop(k,'plate',x+.3,y,.078,.033,0,{grounded:true})
  pastry(k,r,x-.363,y,.09,1)
  return
 }
 if(i===2&&r()>.381){
  for(let n=-3;n<=3;n++)k.piece(china,n%2?gauze:green,x+n*.208,y+.084,.152,.167,.168,.167,0,r()*tau)
  return
 }
 const glaze=choose(r,liquor),s=.289+r()*.138
 for(let n=-4;n<=4;n++)if(r()>.167){
  spirit(k,x+n*.201+r()*.033,y,.032+r()*.269,s*(.853+.233*r()),r()>.32?glaze:choose(r,liquor),r)
 }
}
export function library(k,r,x,y,j,w){
 if(j===1&&r()>.531){
  prop(k,'mantel',x,y,.117,.361,r()*.19-.1,{gain:1.658,grounded:true})
  return
 }
 const a=r()<.416
 if(a){
  prop(k,'books',x-.382,y,.174,.381,.061,{gain:1.487})
  stack(k,r,x+.431,y,.061,.338)
 }else{
  let left=x-.891
  for(let n=0;n<13;n++){
   const d=.095+r()*.091,h=.257+r()*.213
   if(left+d>x+.842)break
   const a=left+d*.5,z=.269+r()*.098
   k.box(choose(r,folios),a,y+h*.5,z-.204,d-.006,h,.411)
   for(let t of [.104,.866])k.box(r()>.321?copper:ebony,a,y+h*t,z+.005,d-.002,.013,.009)
   if(r()>.423)k.box(r()>.427?lead:vellum,a,y+h*.614,z+.007,d*.737,.029,.011)
   left+=d
  }
 }
}
function swan(k,x,y,z,w){
 const steel=w?iron:copper
 k.pole(steel,x,y+.028,z,.277,.057,.267)
 k.piece(fluted,steel,x,y+.222,z,.154,.318,.154)
 arc(k,steel,x,y+.381,z,.209,.024,.031,18)
 k.pole(steel,x,y+.314,z,.021,.468,.027)
 k.round(w?navy:green,x,y+.589,z,.461,.154,.239)
 k.round(w?arctic:glass,x,y+.512,z,.399,.049,.199)
 k.glow(x,y+.477,z,w?0x6bdaff:0xffae38,.922,.668)
 k.lamp(x,y+.462,z+.071,w?0x6bc8ff:0xffbd59,3.28,2.734)
 k.contact(x,y-.019,z,.511,.523)
}
export function workshop(k,r,y,w){
 prop(k,'watch',-.924,y-.11,.381,.276,.212,{rx:-half,gain:2.11})
 prop(k,'books',1.074,y,-.391,.293,-.075,{gain:1.413})
 prop(k,'radio',-1.849,y,.138,.326,.323,{gain:1.583,grounded:true})
 stack(k,r,1.989,y,.177,.269)
 for(let i of two)swan(k,i*1.148,y,-.012,w)
 for(let j=0;j<4;j++){
  const px=.732+r()*.763
  k.line(j%2?copper:iron,px,y+.012,.381,px+.125,y+.012,.658,.018)
  k.line(j%2?ebony:green,px+.062,y+.012,.519,px+.125,y+.012,.658,.048)
 }
 k.ring(copper,-1.267,y+.012,.473,.229,half)
 k.line(ebony,-1.384,y+.021,.472,-1.604,y+.023,.479,.034)
}
export function postal(k,r,y,w){
 for(let x of [-.89,-.61,1.481,2.312])letters(k,r,x,y,.348,Math.floor(4+r()*9))
 for(let x of [-.063,.387,.906])envelope(k,x,y,.133+r()*.229,.779,-.391+.893*r())
 prop(k,'rotary',-1.933,y,.07,.26,.51,{gain:1.417,grounded:true})
 swan(k,1.519,y,-.137,w)
 prop(k,'mantel',.149,y,-.411,.219,0,{gain:1.369,grounded:true})
 k.round(ebony,-.973,y+.018,-.279,.749,.02,.499)
 k.piece(fluted,copper,-.894,y+.12,-.241,.317,.207,.315)
 k.pole(ebony,-.892,y+.239,-.24,.427,.054,.43)
 k.pole(gold,-.891,y+.276,-.241,.453,.033,.452)
 k.pole(gauze,-.9,y+.149,.014,.15,.087,.15,half)
 k.line(ebony,-.901,y+.148,.061,-.943,y+.194,.061,.006)
 k.box(w?grille:spruce,-.902,y+.103,-.103,.269,.181,.19)
 for(let i of two)k.line(lead,-.899+i*.07,y+.161,-.111,-.898+i*.151,y+.242,-.201,.028)
}

export function casement(k,r,x,y,row,w){
 for(let n=-1;n<=1;n++){
  const a=x+n*.627,open=r()<.162,pull=open?.128+r()*.091:.0
  k.box(w?grille:oak,a,y+.291,-.03,.615,.451,.908)
  k.box(ebony,a,y+.294,.433+pull*.5,.582,.404,.063+pull)
  if(open&&r()<.76)for(let j=0;j<4;j++){
   k.box(j%3?vellum:gauze,a-.03+.082*r(),y+.407+.029*j,.534,.393,.034,.26,0,r()*.23)
  }
  k.box(w?iron:walnut,a,y+.282,.471+pull,.566,.362,.056)
  k.box(lead,a,y+.347,.504+pull,.266,.087,.013)
  k.box(gauze,a,y+.347,.514+pull,.216,.053,.011)
  k.box(ink,a+.024,y+.345,.521+pull,.093+r()*.051,.018,.006)
  for(let i of two)k.pole(lead,a+i*.077,y+.206,.534+pull,.023,.068,.023,half)
  k.line(gold,a-.082,y+.206,.568+pull,a+.082,y+.206,.568+pull,.018)
 }
}
export function longcase(k,w){
 if(w){
  k.round(graphite,0,1.761,0,1.214,3.519,.897)
  prop(k,'fuses',0,.58,.443,1.604,.023,{tint:0xc5d7ff})
  dial(k,0,2.712,.424,1.184,1)
  k.lamp(0,1.714,.817,0x23bcff,4.611,3.67,.18)
 }else{
  prop(k,'longcase',0,0,0,3.399,0,{gain:1.614,grounded:true,width:1.189,depth:.833})
  k.lamp(-.22,2.56,1.039,0xffa548,3.743,3.28,.022)
 }
}
function workshopWall(k,f,r,w){
 k.box(w?graphite:walnut,0,4.061,.034,10.74,1.497,.147)
 k.box(iron,0,3.385,.487,10.709,.111,.879)
 k.box(copper,0,4.817,.231,10.751,.079,.54)
 for(let i of two){
  for(let j=0;j<2;j++){
   const x=i*(1.804+2.13*j)
   k.box(w?grille:spruce,x,4.118,.131,1.936,1.232,.122)
   k.label(w?signal:gold,i>0?(j?'~MACAO':'~HONG KONG'):(j?'~SHENZHEN':'~GUANGZHOU'),x,3.678,.229,1.124,.136,0,.019)
   dial(k,x,4.219,.219,.813,w,true,false)
  }
  if(!w){
   f.swag(i<0?-5.07:1.072,3.422,1.04,i<0?-1.072:5.07,.218,.587)
   f.bow(i*4.248,3.196,1.182,.428)
  }
 }
 if(!w)f.wreath(0,4.095,.286,1.091)
 for(let i of two)k.lamp(i*2.437,3.974,1.844,w?0xf66b2b:0xffb469,7.153,5.626)
}
function canopy(k,f,r,w,role,side){
 const frame=w?steel:walnut,trim=w?graphite:lead
 for(let j=0;j<3;j++){
  let x=(j-1)*(role==='cafe'?3.056:2.531)
  k.box(frame,x,3.806,.111,role==='cafe'?3.12:2.618,.96,.243)
  k.box(ebony,x,3.803,.267,role==='cafe'?2.862:2.361,.771,.101)
  if(role==='post'){
   const text=side>0?['~NANSHAN','~FUTIAN','~LUOHU']:['~RETURNS','~PARCELS','~LETTERS']
   k.label(w?arctic:pearl,text[j],x,3.801,.326,1.872,.249,0,.025)
  }else if(role==='workshop'){
   for(let m=-1;m<=1;m++){
    const y=3.777+r()*.092
    k.ring(m%2?trim:gold,x+m*.637,y,.351,.519)
    k.pole(iron,x+m*.637,y,.356,.089,.062,.089,half)
    for(let a=0;a<6;a++)k.line(copper,x+m*.637,y,.351,x+m*.637+Math.cos(a*tau/6)*.248,y+Math.sin(a*tau/6)*.248,.358,.011)
   }
  }else{
   k.box(shale,x,3.814,.325,2.731,.662,.052)
   const menu=side>0?['~MILK TEA','~EGG TARTS','~PINEAPPLE BUN']:['~YUANYANG','~CHAR SIU RICE','~WONTON SOUP']
   k.label(w?arctic:gold,menu[j],x,3.811,.369,1.89,.273,0,.028)
  }
 }
 const span=role==='cafe'?9.483:8.173
 k.box(frame,0,3.314,.484,span,.121,1.017)
 k.box(trim,0,3.376,.496,span+.087,.021,1.026)
 k.box(frame,0,4.291,.264,span+.104,.153,.527)
 if(!w){
  for(let i of two)f.swag(i<0?-span*.492:0,3.375,1.074,i<0?0:span*.492,.284,.398)
  f.bow(0,3.293,1.136,.577)
 }
 for(let i of two){
  const x=i*span*.472
  k.pole(trim,x,3.802,.409,.062,.786,.073)
  prop(k,'sconce',x,3.573,.473,.69,0,{gain:1.46,lux:2.534,glow:w?0x85ddff:0xffc47d})
  k.lamp(x,3.899,1.269,w?0x96ddff:0xffae5c,5.236,4.109)
  k.glow(x,3.867,.814,w?0x65d7ff:0xffba59,1.426,.817)
 }
}
function postWall(k,f,r,w){
 // Both shutter positions expose the same shelves in the sorting room.
 for(let i of two){
  prop(k,'shelves',3.41*i,0,.489,3.164,0,{gain:1.876,grounded:true})
  k.box(w?grille:walnut,i*3.438,3.187,.462,2.273,.086,.956)
  prop(k,'case',3.659*i,3.224,.371,.752,.17*i,{gain:1.61,grounded:true})
  prop(k,'books',2.745*i,3.226,.503,.309,-.211,{gain:1.726})
  k.lamp(i*2.537,2.551,2.234,w?0x48c5ff:0xffac57,7.218,5.983)
 }
 k.box(ebony,0,3.142,.107,3.816,1.017,.136)
 k.box(w?iron:green,0,3.142,.185,3.684,.859,.086)
 k.label(w?signal:gold,'~UNCLAIMED',0,3.142,.26,2.94,.326)
 if(!w)f.swag(-2.18,4.087,.19,2.18,.477,.544)
}
export function rooms(city){
 const w=city.w
 for(const [role,x,z]of [['workshop',-19,-6],['post',19,-5],['cafe',19,11]]){
  city.cell(x,z,6.744,5.7,(k,f,r)=>{
   k.local(Math.sign(x)*25.551,.089,z,-Math.sign(x)*half)
   if(role==='cafe')backbar(k,f,r,w)
   if(role==='post')postWall(k,f,r,w)
   if(role==='workshop')workshopWall(k,f,r,w)
   for(const i of two){
    const len=role==='cafe'?9.33:8.07
    k.local(Math.sign(x)*(13.03+len*.5),.091,z+5.513*i,i>0?Math.PI:0)
    canopy(k,f,r,w,role,i)
   }
  },{range:12.821,shadow:false})
 }
}

const record=paint(0x100d1a,.237),groove=paint(0x292333,.124)
const onyx=material(11,0x23242d,.321,.38)
const radioTone=light(0xe97736,.966),acid=light(0x50cefd,1.135)
const shell=new T.CylinderGeometry(.5,.5,1,52)
export function wurlitzer(k,w){
 const trim=w?steel:gold,body=w?graphite:walnut
 const tube=w?acid:radioTone,line=w?arctic:filament
 k.contact(0,0,0,2.21,1.71)
 k.round(ebony,0,.124,0,1.462,.247,1.014)
 k.round(body,0,.883,0,1.394,1.536,.933)
 k.round(onyx,0,.683,.439,1.213,.901,.117)
 k.piece(shell,body,0,1.632,0,1.391,.917,1.391,half)
 k.piece(shell,ebony,0,1.641,.442,1.174,.073,1.171,half)
 for(let i of two){
  for(let n=0;n<3;n++)k.pole(n===1?tube:trim,i*(.557+.06*n),.93,.491,.062,1.461,.063)
  for(let j=0;j<3;j++)k.pole(trim,i*.613,.332+j*.671,.49,.217,.071,.217)
  for(let j=-3;j<=3;j++){
   const y=.637+j*.127
   const delta=.367-Math.abs(j)*.088
   k.line(trim,-delta*i,y-.302,.511,i*.478,y+delta*.441,.511,.013)
  }
  k.box(lead,i*.431,.624,.526,.044,.799,.04)
  for(let j=0;j<5;j++)k.pole(trim,i*(.079+j*.057),.639,.548,.025,.731-j*.086,.023)
  k.pole(trim,i*.437,1.139,.637,.087,.063,.087,half)
  k.pole(onyx,i*.437,1.139,.672,.075,.035,.075,half)
 }
 for(let n=0;n<3;n++)arc(k,n===1?tube:trim,0,1.641,.494,.556+.061*n,.058,.066,45)
 for(let j=0;j<27;j++){
  const a=tau*j/54
  k.box(trim,Math.cos(a)*.613,1.641+Math.sin(a)*.613,.529,.007,.141,.007,0,0,half+a)
 }
 k.round(ebony,0,1.136,.533,1.147,.193,.197)
 for(let i=-5;i<=5;i++){
  k.round(i===-1?line:gauze,i*.064,1.126,.644,.057,.074,.046,.367)
  k.box(onyx,i*.064,1.193,.636,.043,.017,.011)
 }
 k.box(trim,0,1.258,.577,1.154,.029,.123)
 k.box(trim,0,1.029,.573,1.167,.028,.128)
 k.label(trim,'~REPRISE',0,.835,.572,.362,.062,0,.014)
 k.piece(shell,trim,0,1.69,.531,.728,.033,.728,half)
 k.piece(shell,record,0,1.69,.553,.704,.031,.704,half)
 for(let i=0;i<13;i++)arc(k,i%4?groove:record,0,1.69,.569,.14+i*.016,.005,.006,44,0,tau)
 k.piece(shell,w?navy:berry,0,1.69,.574,.243,.022,.243,half)
 k.piece(shell,trim,0,1.69,.598,.053,.061,.053,half)
 k.pole(steel,.369,1.877,.581,.107,.086,.107,half)
 k.line(trim,.37,1.884,.613,.326,1.666,.618,.023)
 k.line(trim,.326,1.666,.618,.213,1.56,.617,.023)
 k.round(gauze,.203,1.551,.602,.067,.036,.048,0,0,.723)
 k.glow(0,2.237,.53,w?0x52ceff:0xffae57,.773,.616)
 k.lamp(-.173,1.801,.888,w?0x16c7ff:0xff9b32,2.73,2.797,.082)
}
