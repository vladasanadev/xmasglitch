import * as T from 'three';
import {PI,tau,vec,seed,texture} from './props.js';

export function buildDistrict(parent,h,g) {
  const {group,box,bar,ball,pole,plane,glow,ink,mapped,lamp,cable,sign,shadow,bake,tex}=h;
  const {sin,cos}=Math;
  const area=g.area, quay=area===0, rail=area===1, cabin=area===2, shore=area===3;
  const random=seed(924+area), range=(a,b)=>a+(b-a)*random();
  const fixed=group(parent), updates=[];
  const dark=0x141e22,iron=0x263236,copper=0x905537, snow=0x8da5ae;
  const bulb=ink(0xffc068,3.7),blue=ink(0x71d9ef,2.1),scarlet=ink(0xff3b14,2.6);
  const enamel=mapped('car',.93,.502,.01,.493,.478,true),paint=mapped('car',.9,.002,.005,.495,.49);
  const facade=mapped('tower',1.29),brick=mapped('slabs',.72,0,0,1,1,true);
  const cityFade=[], slide=[];
  // Haze catches the strip lights in the carriage and the lamps above
  // the stalls. The beam falls off on its sides and fades toward the floor.
  const rayMap=texture((ctx,w,h)=>{
    const arr=ctx.createImageData(w,h);
    const fixed=seed(126);
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){
      const f=j/h,q=(i/w-.5)/(.14+.69*f),k=(j*w+i)*4;
      const a=Math.max(0,1-q*q*3.85)**2;
      arr.data[k]=arr.data[k+1]=arr.data[k+2]=255;
      arr.data[k+3]=Math.min(255,255*a*(1-f)**1.7*(.82+fixed()*.16)*Math.min(1,f*57));
    }
    ctx.putImageData(arr,0,0);
  },128,256);
  const lightShaft=new T.MeshBasicMaterial({map:rayMap,color:0xffb15f,transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,opacity:.168,fog:false});
  function shaft(p,x,y,z,size,angle=0) {
    const n=group(p,x,y,z);
    n.rotation.z=angle;
    for(let i=0;i<3;i++){
      const part=plane(n,lightShaft,0,-size*.49,0,size*.81,size);
      part.rotation.y=i*PI/3;
    }
  }

  function festoon(p,a,b,dip,n,lanterns) {
    cable(p,dark,a,b,dip,.019,28);
    for(let i=1;i<n;i++){
      const u=i/n,v=a.clone().lerp(b,u);
      const x=v.x,z=v.z,y=v.y-dip*4*u*(1-u);
      if(lanterns&&i%lanterns===0){
        pole(p,dark,x,y-.29,z,.012,.59);lamp(p,x,y-.78,z,.76);
      }else{
        const r=range(.02,.041);
        pole(p,dark,x,y-.06,z,.012,.12);
        ball(p,i%7===1?scarlet:bulb,x,y-.134,z,r,r*1.38,r);
        if(i%5===2)glow(p,x,y-.13,z,0xffad43,.74,.74,.47);
      }
    }
  }
  function present(p,x,y,z,w,d,c){
    box(p,c,x,y+d/2,z,w,d,w*.84);
    box(p,0x976937,x,y+d/2,z,w*.13,d+.007,w*.86);
    box(p,0xb98b45,x,y+d/2,z,w*1.01,d+.01,w*.081);
    for(const s of [-1,1])ball(p,0x973c25,x+s*w*.107,y+d+.058,z,w*.137,.06,w*.074).rotation.z=s*.36;
  }
  function christmas(x,z,height) {
    const base=group(fixed,x,0,z);
    const scale=height/6;base.scale.setScalar(scale);
    const pine=group(parent,x,0,z);pine.scale.setScalar(scale);
    shadow(base,0,0,6,5);const trunk=new T.Mesh(new T.CylinderGeometry(.059,.217,5.71,11),ink(0x36231c));base.add(trunk);trunk.position.y=2.85;
    pole(base,0x1a2525,0,.33,0,1,.66);
    for(let i=0;i<3;i++) pole(base,copper,0,.1+i*.254,0,1.01,.024);
    const mat=new T.MeshStandardMaterial({map:tex.pine,alphaTest:.54,roughness:.94,side:T.DoubleSide,color:0xabc3bf});
    const smallMat=mat.clone();smallMat.color.set(0x627b73);
    for(let i=0;i<21;i++) {
      const t=i/21,y=.8+t*4.98,R=1.93*(1-t)**.82+.118;
      const count=Math.round(8+10*(1-t));
      for(let j=0;j<count;j++){
        const a=j*tau/count+i*2.4+random()*.16;
        const radius=R*range(.82,1.08), b=group(pine,0,y+random()*.12,0);
        b.rotation.y=a;
        const m=i%3===1?smallMat:mat;
        const twig=plane(b,m,radius*.52,.09,0,radius*1.17,radius*.54+.21);
        twig.rotation.order='ZXY';twig.rotation.z=range(-.27,.29)+t*.43;twig.rotation.x=range(-.87,.84);
        const cross=plane(b,m,radius*.49,.052,0,radius*1.09,radius*.57+.11);
        cross.rotation.order='ZXY';cross.rotation.z=twig.rotation.z;cross.rotation.x=1.49;
        if(j%2===0 && i%2===0){
          if(i<16){
            const shade=[0xac1810,0xce8c42,0xc29d59,0x802216][Math.floor(random()*4)];
            ball(pine,shade,Math.cos(a)*radius*.94,y-.132,-Math.sin(a)*radius*.94,.058+random()*.038);
          }
        }
      }
    }
    for(let i=0;i<385;i++){
      const t=i/385,a=t*tau*12.6, r=2.01*(1-t)**.84+.073;
      const x=Math.cos(a)*r,y=.79+t*4.86+Math.cos(a*3)*.062,z=Math.sin(a)*r;
      const m=i%9===2?scarlet:i%14===6?blue:bulb;
      ball(pine,m,x,y,z,range(.014,.038));
      if(i%13===2)glow(pine,x,y,z,0xffb646,.7,.7,.72);
    }
    for(let i=0;i<16;i++) {
      const a=i*2.4,r=range(1.09,1.89);
      present(pine,r*Math.sin(a),.01,r*Math.cos(a),range(.26,.58),range(.23,.64),[0x711e18,0x0f5042,0x5b2720][i%3]);
    }
    // In the ruined city the lights hang from a charred, forked skeleton.
    const bare=group(parent,x,0,z);
    bare.scale.setScalar(scale);
    const bark=0x261913, tags=ink(0xc3260f,.87);
    const rng=seed(674);
    function fork(start,angle,length,lift,r,level) {
      const middle=start.clone().add(vec(cos(angle-.23)*length*.45,lift*.48,sin(angle-.23)*length*.45));
      const end=middle.clone().add(vec(cos(angle+.14)*length*.55,lift*.52,sin(angle+.14)*length*.55));
      bar(bare,bark,start,middle,r);
      bar(bare,bark,middle,end,r*.7);
      if(level>0) {
        fork(middle,angle+.5+rng()*.6,length*.58,lift*.67+.18,r*.49,level-1);
        fork(end,angle-.56+rng()*.54,length*.54,lift*.64+.17,r*.57,level-1);
      } else if(rng()<.24) {
        const drop=.14+rng()*.54;
        bar(bare,iron,end,end.clone().add(vec(0,-drop,0)),.0048);
        const paper=box(bare,tags,end.x,end.y-drop-.121,end.z,.056,.252,.006);
        paper.rotation.y=angle;paper.rotation.z=.08+rng()*.11;
        ball(bare,scarlet,end.x,end.y-drop,end.z,.014);
      }
    }
    for(let j=0;j<25;j++) {
      const f=j/25,a=j*2.3999;
      fork(vec(0,.99+f*4.37,0),a,(.24+1.12*(1-f))*(.72+rng()*.46),rng()*.76-.2,.054-.03*f,2);
    }
    const twisted=[];
    for(let i=0;i<46;i++){
      const t=i/45,a=t*tau*3.7,r=1.92*(1-t)+.24;
      const pt=vec(cos(a)*r,1.08+t*4.36+sin(a)*.22,sin(a)*r);
      if(i)cable(bare,dark,twisted[i-1],pt,.126,.009,4);
      if(i%4===1)glow(bare,pt.x,pt.y,pt.z,0xf85923,.76,.69,.42);
      if(i%2===1)ball(bare,scarlet,pt.x,pt.y,pt.z,.023);
      twisted.push(pt);
    }
    bake(bare);


    const star=group(parent,x,height-.15,z);
    const starShape=new T.Shape();
    for(let i=0;i<10;i++){
      const a=PI/2+i*PI/5,r=i%2===0?.422:.17;
      starShape[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r);
    }
    starShape.closePath();
    const metal=new T.Mesh(new T.ExtrudeGeometry(starShape,{depth:.088,bevelSize:.022,bevelThickness:.03,bevelSegments:2}),ink(0xffda77,3));
    star.add(metal);
    const halo=glow(star,0,0,.12,0xffbd43,3.6,3.6,.94);
    glow(star,0,0,.1,0xffad55,5,.12,.61);
    for(let j=0;j<5;j++) {
      const a=j*tau/5;
      glow(pine,Math.cos(a)*1.2,1.2+.69*j,Math.sin(a)*1.2,0xff931e,3,3,.28);
    }
    bake(pine);
    updates.push((g,red)=>{
      star.rotation.y=.38*Math.sin(g.time*.85)+Math.atan2(g.player.x-x,g.player.z-z);
      pine.visible=red<.69;bare.visible=!pine.visible;
      halo.material.opacity=(.8+Math.cos(g.time*1.78)*.12)*(g.healed?1.52:1);
      metal.material=red>.6?scarlet:bulb;
      star.scale.setScalar(1+Math.sin(g.time*2.23)*.027+(g.ending?g.ending*.22:0));
    });
  }
  function city() {
    for(const side of [-1,1]){
      for(let n=0;n<9;n++){
        const w=range(5.1,10.6),height=range(12,43),z=-22+6*n;
        box(fixed,facade,side*range(21,32),height*.5-1,z,w,height,range(7.5,12));
      }
      for(let n=0;n<6;n++) {
        const z=-8.4+5.64*n;
        const shop=group(fixed,side*(14.8+random()*.65),0,z);
        shop.rotation.y=-side*PI/2;
        const facadeW=5.6;
        box(shop,brick,0,5,-2.7,facadeW,10,5.4);
        const variant=(n+(side<0?3:1))%4;
        const shopMat=mapped('shops',variant===3?1.8:1.43,.25*variant+.001,.004,.248,.992);
        if(!cityFade.includes(shopMat))cityFade.push(shopMat);
        plane(shop,shopMat,0,5.03,.005,facadeW,10.1);
        box(shop,facade,0,16.2,-2.96,5.6,12.43,5.6);
        for(const dir of [-1,1]){
          pole(shop,dark,dir*2.66,5.49,.16,.081,10.96);
          for(let i=0;i<5;i++)pole(shop,copper,dir*2.66,i*2+.32,.16,.092,.069);
        }
        box(shop,iron,0,6.31,.36,5.69,.13,.89);
        box(shop,snow,0,6.408,.36,5.65,.06,.87);
        const awn=box(shop,variant===3?0x671b15:dark,0,4.98,.59,5.65,.14,1.38);awn.rotation.x=.16;
        box(shop,snow,0,5.057,.59,5.6,.035,1.36).rotation.x=.16;
        if(variant!==2){
          box(shop,variant===1?blue:bulb,0,4.72,1.1,3.64,.043,.084);
          glow(shop,0,4.7,1.2,variant===1?0x4cdef8:0xff9b43,5.8,2.9,.51);
          lamp(shop,-2.11,4.15,.91,.84);lamp(shop,2.11,4.15,.91,.84);
        }
        for(let i=0;i<9;i++)box(shop,iron,-2.25+i*.57,7.84,.27,.022,2.72,.025);
        for(const y of [6.6,7.6,9.12])box(shop,iron,0,y,.27,5.2,.024,.026);
        if(n%2===0){
          const light=side<0?'#ff784c':'#9aeeeb';
          box(shop,dark,-side*2.2,6.26,1.58,.3,4.13,1.19);
          const blade=group(shop,-side*2.2,6.26,1.58);blade.rotation.y=side*PI/2;
          sign(blade,['南山宾馆','深夜食堂','海湾旅社','电子维修','深圳湾','港湾茶楼'][n+(side>0?1:0)],0,0,.164,1.14,3.99,light,'#141b20',2.75,true);
          glow(blade,0,0,.26,side<0?0xff4d2c:0x5dcbe5,2,5,.43);
        }
      }
    }
    for(let i=0;i<6;i++){
      const s=i<3?-1:1,x=s*(15.3+5.6*(i%3)),z=-12.9-(i%3)*1.3;
      const b=group(fixed,x,0,z);
      box(b,brick,0,4.7,-2.65,5.55,9.4,5.3);
      plane(b,mapped('shops',1.89,.25*((i+3)%4),0,.25,1),0,4.71,.012,5.53,9.43);
      box(b,facade,0,16.5,-3.39,5.51,14.3,6.8);
      box(b,dark,0,4.51,.54,5.67,.13,1.22);
      box(b,snow,0,4.62,.54,5.67,.063,1.2);
      const blade=group(b,-s*2.78,6.7,.63);
      box(blade,dark,0,0,0,1.28,5.55,.28);
      sign(blade,i===0?'深圳灣':'海上世界',0,0,.155,1.18,5.45,i===0?'#ff6540':'#85e6eb','#181a1b',3,true);
      glow(blade,0,0,.22,i===0?0xff401a:0x4baec4,3,6.5,.55);
      lamp(b,s*1.77,3.71,.97,1.21);
    }
    for(let i=-2;i<=2;i++) {
      box(fixed,facade,i*8.4,9,21.9,8.4,18,6);
      plane(fixed,mapped('shops',1.39,.25*((i+2)%4),0,.25,1),i*8.4,5,18.86,8.4,10).rotation.y=PI;
    }
  }
  function streetlight(x,z,turn=1) {
    const p=group(fixed,x,0,z);
    pole(p,dark,0,2.46,0,.064,4.92);
    pole(p,iron,0,.52,0,.15,1.03);
    for(const y of [.21,.94,3.96,4.74])pole(p,copper,0,y,0,.093,.06);
    bar(p,iron,vec(0,4.51,0),vec(turn*1.01,4.87,0),.05);
    box(p,dark,turn*.94,4.92,0,.81,.16,.34);
    box(p,bulb,turn*.94,4.81,0,.73,.06,.285);
    shaft(p,turn*.94,4.81,0,5.05,.085*turn);
    glow(p,turn*.94,4.69,0,0xffba63,4.6,4.2,.55);
    glow(p,turn*.94,4.74,.05,0xffc783,4,.086,.6);
    lamp(p,turn*.46,4,0,.83);
    shadow(p,0,0,1.38,1);
  }
  function waterfront(z,span) {
    for(let x=-span;x<span;x+=2.4) {
      const px=x+1.2;
      if(shore&&((x>8)||(random()>.51)))continue;
      box(fixed,brick,px,.15,z,2.39,.3,.58);
      box(fixed,snow,px,.314,z,2.39,.058,.58);
      box(fixed,dark,x,.67,z,.095,1.01,.095);
      for(const y of [.57,1.03])box(fixed,iron,px,y,z,2.42,.054,.053);
      box(fixed,snow,px,1.077,z,2.38,.024,.056);
      if(!shore)festoon(fixed,vec(x,1.09,z+.05),vec(x+2.4,1.09,z+.05),.38,7);
      else for(let j=0;j<4;j++){
        const t=range(-1,1);
        bar(fixed,dark,vec(px+t,.28,z),vec(px+t+.23,range(.7,1.48),z+.24),.021);
      }
    }
  }
  function shoreline() {
    waterfront(-11.14,16.8);
    for(const side of [-1,1]) {
      for(let j=0;j<10;j++) {
        const x=side*range(19,41), z=range(-38,23),ht=range(6,34);
        const b=group(fixed,x,-2,z);
        b.rotation.z=range(-.37,.37);
        box(b,facade,0,.5*ht,0,range(4,7),ht,6);
        for(let k=-2;k<=2;k++)pole(b,iron,k*.9,ht,1,.061,range(1.2,6.5));
      }
      for(let j=0;j<20;j++){
        const b=group(fixed,side*range(16.8,18),-.35,range(-10,14));
        b.rotation.set(random()*.51,random()*1.2,random()*.6);
        box(b,brick,0,0,0,range(.8,2.2),range(.9,2.45),range(.7,1.32));
      }
      const x=side*12.8;
      streetlight(x,3.5,-side);
      const a=vec(x,4.45,3.5),b=vec(side*15.8,2.6,-11.3);
      festoon(fixed,a,b,2.38,24,8);
      for(let k=0;k<3;k++)cable(fixed,dark,a,b,range(1.2,3.13),.031);
    }
    for(let j=0;j<8;j++){
      const x=-33+j*3.65,y=5.5-j*.47;
      box(fixed,brick,x,y,-23.3,3.6,.79,5).rotation.z=-.12;
      if(j%2===0)box(fixed,dark,x,y/2,-23.3,1.07,y,1.3);
      pole(fixed,iron,x,y+.9,-21,.043,1.3);
      if(j<7)festoon(fixed,vec(x,y+1.37,-21),vec(x+3.64,y+.89,-21),.96,8);
    }
    box(fixed,brick,0,.04,14.15,34,.14,.58);
    christmas(5.6,-6.5,5.51);
  }
  if(quay||rail)city();
  if(quay) {
    waterfront(-11.19,12);
    christmas(.8,-6.8,6.26);
    for(const side of [-1,1]){
      for(const z of [-8.6,2.5,11.8])streetlight(side*10.74,z,-side);
      for(let i=0;i<2;i++){
        const a=vec(side*10.74,4.68,[-8.6,2.5][i]),b=vec(side*10.74,4.68,[2.5,11.8][i]);
        festoon(fixed,a,b,1.04,23,6);
      }
      for(let i=-3;i<=4;i++) {
        const z=i*3;
        for(const dir of [-1,1])box(fixed,0x465455,side*(8.78+dir*.04),.007,z,.033,.012,2.94);
        box(fixed,0x938166,side*8.43,.01,z,.055,.014,1.31);
        for(let j=0;j<5;j++)ball(fixed,snow,side*range(12.93,14.33),.01,z+range(-.91,.96),range(.46,1.02),range(.022,.13),range(.4,1.4));
      }
    }
    for(let j=0;j<4;j++){
      const a=vec(-14,8.55+j*.47,1-j*.38),b=vec(14.6,9.6+j*.43,-5.4-j*.64);
      if(j===0)festoon(fixed,a,b,2.35,51,8);else cable(fixed,dark,a,b,1.5+j*.34,.022+.006*j);
    }
    festoon(fixed,vec(-14.3,6.81,11),vec(14.4,6.84,8.85),1.69,54,9);
  }
  if(shore)shoreline();
  if(!cabin){
    for(let i=0;i<98;i++) {
      const x=range(-12.5,12.5),z=range(-9,12);
      if(Math.abs(x)<6&&random()>.32)continue;
      const r=range(.024,.114);
      plane(fixed,i%4===0?0x763924:0x586463,x,.014,z,r,r*1.35).rotation.set(-PI/2,0,random()*tau);
    }
  }
  // Railway, emergency equipment and individual lights continue below.

  function train(p,x,z,broken=false) {
    const body=group(p,x,0,z);
    shaft(body,0,2.82,.323,3.96,.42);
    const windows=mapped('car',1.53,.003,.501,.49,.493),door=mapped('car',1.3,.503,.505,.493,.493);
    for(const side of [-1,1]){
      for(let i=0;i<(broken?1:4);i++){
        const dx=side*(3.82+i*5.28);
        if(broken&&side<0)continue;
        box(body,enamel,dx,1.41,-1.61,5.28,3.18,3.16);
        plane(body,i===1?door:windows,dx,1.53,.008,5.26,2.99);
        box(body,dark,dx,3.08,-1.39,5.29,.34,3.53);
        box(body,snow,dx,3.265,-1.4,5.3,.086,3.48);
        for(let q=0;q<4;q++)box(body,iron,dx,.13+.061*q,.019,5.27,.019,.021);
        for(const dir of [-1,1]) {
          box(body,iron,dx+dir*2.619,1.51,.02,.049,3.03,.092);
          if(i!==1)glow(body,dx+dir*1.32,1.97,.09,0xff820e,3.3,2.68,.37);
        }
      }
      box(body,dark,side*1.12,1.46,0,.12,2.95,.19);
      box(body,bulb,side*1.04,1.41,-.08,.04,2.67,.05);
      pole(body,copper,side*.94,1.38,-.42,.03,2.72);
      for(let j=0;j<3;j++)box(body,copper,side*.99,.37+j*.59,-.47,.128,.091,.28);
    }
    box(body,enamel,0,1.43,-2.19,2.5,2.87,.14);
    plane(body,mapped('car',2.35,.011,.557,.231,.425),0,1.63,-2.101,2.18,2.07);
    for(const d of [-1,1]){
      pole(body,copper,.81*d,1.47,-1.41,.026,2.94);
      box(body,enamel,.65*d,.367,-1.862,1.23,.68,.54);
    }
    box(body,bulb,0,2.663,-1.14,1.971,.081,.66);
    glow(body,0,2.54,-1.11,0xffab44,3.81,3,.94);
    box(body,enamel,0,.11,-1,2.4,.19,2.48);
    box(body,iron,0,.086,.41,2.5,.14,.47);
    box(body,bulb,0,.161,.57,2.41,.018,.047);
    box(body,iron,0,2.93,-.98,2.58,.58,2.79);
    sign(body,'09   彼岸  /  OTHER SHORE',0,2.97,.422,2.47,.404,'#ffc467','#151310',2.27);
    glow(body,0,1.76,.24,0xff8629,4.9,5,.93);
    glow(body,0,.28,.73,0xffae45,3.9,.77,.65);
    lamp(body,-1.52,2.78,.47,.64);lamp(body,1.52,2.78,.47,.64);
    return body;
  }
  function booth(x,z,phone) {
    const p=group(fixed,x,0,z), red=0x972018, black=0x161718;
    shadow(p,0,0,3.5,2.41);
    box(p,red,0,1.23,-.36,1.32,2.46,.29);
    plane(p,enamel,0,1.24,-.202,1.18,2.18);
    for(const s of [-1,1]){
      box(p,red,.64*s,1.24,.015,.071,2.48,.99);
      box(p,copper,.649*s,1.24,.512,.03,2.47,.031);
      box(p,scarlet,.596*s,1.21,.492,.032,2.4,.038);
    }
    box(p,red,0,.396,.15,1.23,.79,.73);
    plane(p,mapped('panels',.94,.44,.002,.05,.038),0,.408,.519,1.202,.718);
    box(p,iron,0,.059,.169,1.39,.113,.841);
    for(let k=0;k<4;k++)box(p,black,.261,.216+k*.054,.527,.416,.018,.021);
    box(p,black,0,.794,.15,1.27,.061,.76);
    box(p,red,0,2.4,.06,1.43,.32,1.19);
    box(p,snow,0,2.578,.06,1.489,.06,1.174);
    box(p,bulb,0,2.207,.19,1.15,.037,.62);
    sign(p,phone?'公用电话   PHONE':'售票   TICKETS',0,2.4,.666,1.293,.25,'#ffeabb','#6b170d',2.03);
    shaft(p,0,2.26,.59,2.48,.085);
    glow(p,0,2.25,.65,0xffab4e,2.75,2.27,.77);
    if(phone) {
      box(p,red,0,1.533,-.011,.94,.98,.37);
      plane(p,mapped('panels',1.72,.501,.001,.498,.998),0,1.533,.178,.94,.98);
      const phoneSet=group(p,-.298,1.562,.272);
      bar(phoneSet,black,vec(0,-.222,0),vec(0,.227,0),.055);
      for(const s of [-1,1])ball(phoneSet,black,0,.221*s,.044,.091,.083,.106);
      cable(p,black,vec(-.298,1.33,.256),vec(.025,1.1,.03),.27,.021);
      const ring=glow(p,0,1.53,.52,0xff4116,2.38,2.4,.82);
      updates.push(g=>{ring.material.opacity=g.answered?.16:.38+.39*Math.sin(g.time*9)**2;});
    }else{
      box(p,dark,0,1.56,.01,1.13,1.33,.43);
      plane(p,mapped('panels',1.68,0,.001,.499,.998),0,1.568,.232,1.131,1.171);
      glow(p,-.175,1.783,.274,0x45fbd8,1.019,.78,.34);
      const slip=box(p,ink(0xffe1a9,1.31),0,1.104,.396,.376,.014,.346);slip.rotation.x=.21;
      updates.push(g=>{slip.visible=!g.ticket;});
      lamp(p,-1.16,2.71,-.34,.86);
    }
  }
  if(rail){
    train(fixed,5,-4.48);booth(-4.6,-2.5,false);
    for(let i=0;i<3;i++)box(fixed,0xa78347,0,.012,-3.45+i*.11,29,.015,.036);
    for(let x=-14;x<14;x+=.37)box(fixed,0xaf8d56,x,.016,-3.91,.21,.018,.282);
    for(const x of [-12,-7.7,8.4,12]){
      box(fixed,enamel,x,2.82,-2.51,.48,5.64,.48);
      box(fixed,dark,x,5.54,1,.38,.54,12);
      box(fixed,0x633123,x,.39,-2.51,.64,.78,.65);
      for(const s of [-1,1])bar(fixed,iron,vec(x,4,-2.51),vec(x+s*1.74,5.49,-2.51),.094);
    }
    for(let i=0;i<8;i++){
      const z=-5.75+i*1.48;
      box(fixed,enamel,0,5.83,z,35,.12,1.45);
      box(fixed,iron,0,5.62,z,35,.34,.19);
      if(i%3===1)for(let x=-13;x<16;x+=5.5){
        box(fixed,dark,x,5.39,z,3.13,.19,.32);
        box(fixed,bulb,x,5.271,z,3,.044,.27);
        glow(fixed,x,5.08,z,0xffad52,5.2,1.74,.44);
      }
    }
    for(const x of [-2.4,2.4])pole(fixed,iron,x,5.04,-2.8,.031,1.11);
    box(fixed,dark,0,4.23,-2.8,6.2,1.07,.21);
    sign(fixed,'09   深圳湾    →    彼岸     23:59',0,4.23,-2.679,6.02,.93,'#ffbb5b','#122024',2.56);
    festoon(fixed,vec(-13,5.03,-2.5),vec(-3.2,4.94,-2.5),.73,24,6);
    festoon(fixed,vec(3.2,4.94,-2.5),vec(13,5.03,-2.5),.73,24,6);
  }
  if(shore){
    booth(-6.8,-1.5,true);
    const returnTrain=group(parent);
    train(returnTrain,14,-11.28,true);bake(returnTrain);
    updates.push(g=>{returnTrain.visible=g.healed;returnTrain.position.x=g.ending?Math.max(0,1-g.ending/3.71)**2*26:0;});
  }

  function carriage() {
    const regular=mapped('car',1,.51,.022,.483,.45,true);
    const seat=mapped('car',1.5,.61,.06,.24,.34,true);
    const drops=texture((ctx,W,H)=>{
      const r=seed(167);
      ctx.fillStyle='rgba(28,58,69,.12)';ctx.fillRect(0,0,W,H);
      for(let i=0;i<1600;i++) {
        const x=r()*W,y=r()*H,u=.39+r()**3*1.8;
        ctx.fillStyle='rgba(205,229,234,'+(.19+r()*.31)+')';
        ctx.beginPath();ctx.ellipse(x,y,u,u*1.27,0,0,tau);ctx.fill();
        ctx.fillStyle='rgba(6,16,20,.46)';
        ctx.beginPath();ctx.arc(x+.12,y-.49*u,u*.82,0,tau);ctx.fill();
        if(i%29===0){
          ctx.fillStyle='rgba(166,199,205,.16)';
          ctx.fillRect(x,y,1.21,r()*67);
        }
      }
      const outline=ctx.createLinearGradient(0,0,0,H);
      outline.addColorStop(0,'rgba(248,171,88,.27)');outline.addColorStop(.42,'rgba(252,184,110,0)');
      outline.addColorStop(.86,'rgba(250,192,135,0)');outline.addColorStop(1,'rgba(250,182,100,.17)');
      ctx.fillStyle=outline;ctx.fillRect(0,0,W,H);
    },768,512);
    const glass=new T.MeshBasicMaterial({map:drops,transparent:true,opacity:.81,side:T.DoubleSide,depthWrite:false});

    const ceiling=group(parent);
    box(ceiling,regular,0,3.22,0,16.3,.24,4.64);
    for(let j=-7;j<8;j++){
      box(ceiling,iron,j,3.06,0,.044,.092,4.69);
      if(j%2===0) {
        for(const z of [-1.4,1.4]){
          box(ceiling,iron,j,2.99,z,1.76,.142,.39);
          box(ceiling,bulb,j,2.897,z,1.58,.055,.23);
          glow(ceiling,j,2.81,z,0xff9e42,3.7,2.04,.51);
          if(j%4===0)shaft(ceiling,j,2.9,z,3.37,-.42);
        }
      }
    }
    bake(ceiling);
    const panels=[];
    for(const s of [-1,1]){
      const side=group(parent,0,0,s*2.32);
      if(s===1)side.rotation.y=PI;
      box(side,enamel,0,.457,0,16.31,.916,.185);
      box(side,regular,0,2.83,0,16.31,.638,.174);
      for(const y of [.08,.87,.94,2.53,2.64])box(side,copper,0,y,.131,16.31,.037,.035);
      for(let j=0;j<7;j++){
        const x=-7.18+j*2.39;
        box(side,enamel,x-1.18,1.68,0,.23,1.82,.223);
        if(j===5)continue;
        plane(side,glass,x,1.71,0,2.16,1.53);
        for(const d of [-1,1]){
          box(side,dark,x+d*1.051,1.71,.13,.088,1.59,.072);
          box(side,iron,x+d*.995,1.71,.14,.022,1.59,.084);
        }
        for(const y of [.988,2.47])box(side,dark,x,y,.13,2.1,.081,.065);
        box(side,copper,x,2.193,.102,2.14,.032,.024);
        if(j!==1||s===1)for(let i=-1;i<=1;i++){
          const px=x+i*.71;
          box(side,dark,px,.26,.409,.704,.52,.562);
          box(side,seat,px,.533,.425,.703,.185,.599);
          box(side,seat,px,.843,.203,.687,.66,.165).rotation.x=-.16;
          box(side,copper,px,.512,.73,.689,.015,.02);
          for(let k=0;k<3;k++)box(side,iron,px-.182*k+.18,.866,.289,.014,.524,.012).rotation.x=-.16;
        }
        if(j%2===0){
          pole(side,copper,x-1.07,1.453,.76,.03,2.92);
          bar(side,copper,vec(x-1.07,1.036,.12),vec(x-1.07,1.036,.76),.031);
        }
      }
      bar(side,copper,vec(-8.05,2.63,1.08),vec(8.05,2.63,1.08),.031);
      for(let i=0;i<20;i++){
        const x=-7.6+.8*i;
        box(side,dark,x,2.524,1.079,.06,.22,.035);
        for(const d of [-1,1])bar(side,0xb69e71,vec(x,2.43,1.08),vec(x+d*.105,2.244,1.08),.019);
        bar(side,0xb69e71,vec(x-.105,2.244,1.08),vec(x+.105,2.244,1.08),.02);
      }
      sign(side,'深圳湾  ────  南山  ────  彼岸',.049,2.791,.121,4.32,.293,'#efd6a3','#173137',1.64);
      const door=group(side,4.8,0,.262);
      for(let d of [-1,1]){
        box(door,iron,d*1.156,1.36,0,.122,2.71,.177);
        box(door,bulb,d*1.081,1.36,.101,.02,2.51,.038);
      }
      sign(door,'安全出口    EXIT',0,2.75,.105,2.14,.322,'#ffe5a2','#672412',1.57);
      if(s===-1){
        const gate=group(parent,4.8,0,-2.096);
        for(const d of [-1,1]){
          const leaf=group(gate,d*.542,0,0);
          box(leaf,enamel,0,1.274,0,1.075,2.54,.156);
          plane(leaf,mapped('car',1.39,d===1?.751:.626,.507,.122,.487),0,1.272,.085,1.079,2.545);
          box(leaf,copper,-d*.502,1.272,.111,.031,2.548,.038);
          bake(leaf);slide.push([leaf,d]);
        }
        box(side,ink(0xff8634,.94),4.8,1.23,.14,2.14,2.46,.078);
        const beam=glow(side,4.8,1.53,.65,0xff9b33,4.67,4.02,.62);
        const rig=group(side,-4.28,0,.173);
        box(rig,enamel,0,1.38,0,.77,2.76,.19);
        box(rig,0x922518,0,1.46,.118,.595,.966,.151);
        sign(rig,'紧急制动',0,1.803,.208,.55,.196,'#ffdfba','#8f250b',1.76);
        box(rig,dark,0,1.377,.212,.21,.562,.088);
        const lever=group(parent,-4.28,1.364,-1.823);
        box(lever,0xd7a74c,0,.132,0,.087,.429,.128);
        box(lever,ink(0xffab3a,1.26),0,.323,0,.499,.132,.143);
        const lit=glow(lever,0,.313,.091,0xff5b17,1.74,1.65,.61);
        updates.push((g,red,camera)=>{
          const open=T.MathUtils.smoothstep(g.braking,1.21,1.87);
          for(const [leaf,d] of slide)leaf.position.x=d*(.542+open*.954);
          gate.visible=side.visible;lever.visible=side.visible;
          beam.material.opacity=open*.89;lit.material.opacity=red*(g.stopped?.11:.65);
          lever.rotation.x=Math.min(1,g.braking*2.44)*2.77;
        });
        lamp(side,-6.15,2.23,.67,.57);lamp(side,2.13,2.26,.74,.57);
        present(side,.77,.64,.51,.37,.35,0x702622);
      } else {
        plane(side,mapped('car',1.28,.621,.51,.26,.484),4.8,1.29,.31,2.19,2.57);
      }
      bake(side);
      panels.push([side,s,'z',1.68]);
      const end=group(parent,s*8.04,0,0);end.rotation.y=-s*PI/2;
      box(end,enamel,0,1.538,0,4.56,3.076,.176);
      plane(end,mapped('car',1.14,.531,.51,.419,.483),0,1.419,.1,4.38,2.76);
      sign(end,'09   末班车',0,2.92,.13,1.76,.31);
      bake(end);panels.push([end,s,'x',7.42]);
      box(fixed,copper,0,.012,s*1.19,16,.022,.032);
    }
    for(const j of [-1,1]){
      const fields=group(parent);
      for(let i=0;i<14;i++) {
        const x=i*5.7-39;
        pole(fields,iron,x,1.87,j*6.5,.096,11);
        box(fields,iron,x,4.25,j*6.5,2.2,.12,.16);
        box(fields,i%3===1?bulb:blue,x,2.81,j*6.4,.08,.285,.08);
        if(i%3===1)glow(fields,x,2.82,j*6.35,0xffaa53,2.7,2.54,.46);
        if(i%3!==0)box(fields,facade,x,-1.95,j*15.4,5.6,range(3.2,6),4);
        box(fields,iron,x,.54,j*6.45,5.71,.12,.146);
        box(fields,iron,x,.89,j*6.45,5.71,.055,.077);
        if(i%3===2)box(fields,bulb,x,1.14,j*6.47,.175,.061,.086);
      }
      bake(fields);updates.push(g=>{fields.position.x=((g.ride*9.3)%17.1)-8.55;});
    }
    updates.unshift((g,red,camera)=>{
      for(const [wall,d,k,limit] of panels)wall.visible=camera.position[k]*d<limit;
      ceiling.visible=camera.position.y<3.09;
    });
  }
  if(cabin)carriage();
  bake(fixed);
  return (g,red,camera)=>{
    for(const material of cityFade)material.color.setRGB(1.38-red*.94,1.41-red*1.19,1.35-red*1.24);
    for(const fn of updates)fn(g,red,camera);
  };
}
