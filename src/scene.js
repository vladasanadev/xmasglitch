import {chapters} from './chapters.js';
import {artFile} from './assets.js';
import * as T from 'three';
import {makeMei} from './mei.js';
import {makeProps,vec,PI,tau,seed,texture} from './props.js';
import {horizon,wetGround,film} from './light.js';
import {buildDistrict} from './district.js';

const {sin,cos,exp,min,max,abs}=Math;
const {clamp,lerp,damp}=T.MathUtils;
const shortest=a=>Math.atan2(sin(a),cos(a));
const color=c=>new T.Color(c);
function craneAt(h,world,index) {
  const holder=h.group(world),paper=h.group(holder);
  const wings=[];
  const white=h.ink(0xffeed1,2.19), fold=h.ink(0xa6c5cc,1.21),red=h.ink(0xe42f13,1.27);
  const face=(p,m,a,b,c)=>{
    const geo=new T.BufferGeometry().setFromPoints([vec(...a),vec(...b),vec(...c)]);
    geo.computeVertexNormals();p.add(new T.Mesh(geo,m));
  };
  for(const s of [-1,1]) {
    const p=h.group(paper);
    face(p,white,[-.115,0,0],[.124,0,0],[-.038,.153,s*.306]);
    face(p,fold,[.124,0,0],[.018,-.047,s*.13],[-.038,.153,s*.306]);
    face(p,white,[.124,0,0],[.012,-.062,0],[.018,-.047,s*.13]);
    face(p,fold,[-.115,0,0],[.018,.098,0],[.124,0,0]);
    face(paper,s>0?white:fold,[-.016,-.04,s*.046],[-.212,.234,0],[-.109,.023,-s*.016]);
    face(paper,s>0?fold:white,[.01,-.044,s*.046],[.243,.17,0],[.105,.012,-s*.021]);
    wings.push([p,s]);
  }
  face(paper,white,[-.212,.234,0],[-.277,.185,.002],[-.198,.179,0]);
  face(paper,red,[-.28,.185,.003],[-.244,.211,.001],[-.237,.183,.002]);
  h.ball(paper,red,.016,.061,.014,.024,.026,.019);
  const light=h.glow(holder,0,0,0,0xffc372,1.74,1.74,.56);
  const glints=[];
  for(let j=0;j<12;j++)glints.push(h.ball(holder,j%3===1?fold:white,0,0,0,.007));
  const shade=h.shadow(holder,0,0,.87,.42);
  return (o,time)=>{
    holder.visible=!o.found&&o.id===index;
    const t=time+index*1.77;
    const y=o.y+sin(t*1.76)*.078;
    holder.position.set(o.x,y,o.z);
    shade.position.y=.011-y;
    paper.rotation.set(.044*sin(t),.89+sin(t*.64)*.39,.112*sin(t*1.38));
    paper.scale.setScalar(o.hover||o.near?1.18:.97);
    for(const [wing,d] of wings)wing.rotation.x=sin(t*2.8)*d*.24;
    light.material.opacity=.48+sin(2.34*t)*.08+(o.hover?.26:0);
    glints.forEach((n,j)=>{
      const a=j*2.4+t*.71,f=(j*.32+t*.37)%1;
      n.position.set(.287*cos(a),f*.83-.44,.31*sin(a));
      n.scale.setScalar((.004+sin(f*PI)*.007)*sin(f*PI));
    });
  };
}
function weather(h,world,mobile,reduced){
  const rand=seed(145),n=mobile?1180:2530;
  const pos=new Float32Array(n*3),seeded=new Float32Array(n);
  for(let k=0;k<n;k++){
    pos.set([(rand()-.5)*54,rand()*18,(rand()-.5)*54],3*k);seeded[k]=rand();
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(pos,3));
  geo.setAttribute('grain',new T.BufferAttribute(seeded,1));
  const data={clock:{value:0},red:{value:0},pixels:{value:1},inside:{value:0}};
  const snow=new T.Points(geo,new T.ShaderMaterial({
    uniforms:data,transparent:true,depthWrite:false,
    vertexShader:`
      attribute float grain;uniform float clock,pixels,inside;
      varying float alpha;
      void main(){
        vec3 p=position;
        p.y=mod(p.y-clock*(.145+.39*grain),18.);
        p.x+=sin(p.z+clock*.34+grain*5.)*.62+sin(clock*.053)*1.6;
        p.z+=sin(clock*.29+p.x*4.)*.27;
        vec4 view=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*view;
        gl_PointSize=clamp((.011+.019*grain)*pixels/(-view.z),.74,5.4);
        alpha=(.17+.59*grain)*smoothstep(.51,2.1,-view.z)*(1.-smoothstep(17.,32.,-view.z));
        if(inside>.5 && abs(p.z)<2.41)alpha=0.;
      }`,
    fragmentShader:`
      varying float alpha; uniform float red;
      void main(){
        float a=1.-smoothstep(.21,.5,length(gl_PointCoord-.5));
        gl_FragColor=vec4(mix(vec3(.83,.94,1.),vec3(1.,.51,.23),red),a*alpha);
      }`
  }));snow.frustumCulled=false;world.add(snow);
  const fog=texture((ctx,w,h)=>{
    for(let j=0;j<490;j++) {
      const x=rand()*w,y=rand()*h,r=8+rand()*81;
      const g=ctx.createRadialGradient(x,y,0,x,y,r);
      const f=.128*(Math.sin(PI*x/w)*Math.sin(PI*y/h))**2;
      g.addColorStop(0,'rgba(255,255,255,'+f+')');g.addColorStop(1,'rgba(255,255,255,0)');
      ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
    }
  },512,512);
  const cloud=new T.SpriteMaterial({map:fog,transparent:true,depthWrite:false,opacity:.29,fog:false});
  const layers=Array.from({length:26},(_,i)=>{
    const n=new T.Sprite(cloud);world.add(n);
    const a=i*2.4,r=10+rand()*9;
    n.position.set(sin(a)*r,rand()*2.72-.54,cos(a)*r);
    n.scale.set(rand()*14+12,rand()*3+2.1,1);
    const x=n.position.x,z=n.position.z;
    return {n,x,z};
  });
  const cold=color(0x488b9d),warm=color(0xc66c37);
  return (g,mix)=>{
    const time=g.time*(reduced?.13:1);
    data.clock.value=time;data.red.value=mix;data.pixels.value=innerHeight;data.inside.value=Number(g.area===2);
    cloud.color.copy(cold).lerp(warm,mix);
    cloud.opacity=g.area===2?.16:.365;
    layers.forEach(({n,x,z},i)=>{
      n.position.x=x+sin(time*.055+i)*4;
      n.position.z=z+cos(time*.041+i)*1.64;
    });
  };
}

export async function createScene(canvas) {
  const mobile=matchMedia('(pointer:coarse)').matches;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer=new T.WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:'high-performance'});
  const loader=new T.TextureLoader(), tex={};
  await Promise.all(['bay','ruin','pine','tower','shops','mei','car','slabs','panels'].map(async key=>{
    const t=await loader.loadAsync(artFile(key));t.colorSpace=T.SRGBColorSpace;
    t.anisotropy=key==='slabs'?8:4;
    if(key==='slabs')t.wrapS=t.wrapT=T.RepeatWrapping;
    tex[key]=t;
  }));
  const world=new T.Scene(),camera=new T.PerspectiveCamera(52,1,.052,200),h=makeProps(tex);
  const sky=horizon(tex),floor=wetGround(tex,mobile),post=film(renderer,mobile);
  world.add(sky,floor);
  world.fog=new T.FogExp2(0x174359,.029);
  const ambient=new T.HemisphereLight(0xb9e5ff,0x7f8f95,1.63);
  const rim=new T.DirectionalLight(0xffb16b,3.85),key=new T.DirectionalLight(0x83cbf8,2.18);
  rim.position.set(-6,4,-5);key.position.set(4,7,3);
  const light=new T.PointLight(0xff9245,31,10.6), bounce=new T.PointLight(0xffb167,6.2,4.5);
  world.add(ambient,rim,key,light,bounce);
  const mei=makeMei(tex.mei);world.add(mei.root);
  const feet=h.shadow(world,0,0,1.21,.85),longShadow=h.shadow(world,0,0,1.46,3.04);
  longShadow.material=longShadow.material.clone();longShadow.material.opacity=.52;
  const air=weather(h,world,mobile,reduced);
  const pickups=[0,1,2].map(i=>{
    const n=h.group(world);return {n,update:craneAt(h,n,i)};
  });
  const rings=[],shards=[];
  let game, yaw=0,turn=0,dist=4.65,dolly=4.65,pitch=.08,tilt=.08,red=0;
  let current,areas=[],time,ideal=new T.Vector3(),anchor=new T.Vector3();
  const caster=new T.Raycaster(),ground=new T.Plane(vec(0,1,0),0);
  const cold=color(0x10324b),rust=color(0x8a3f20),cool=color(0xb3daf4),warm=color(0xffb473);
  function resize(){
    const w=innerWidth,h=innerHeight,aspect=w/h;
    const ratio=Math.min(devicePixelRatio,mobile?1.55:1.65,Math.sqrt((mobile?1.18e6:2.32e6)/(w*h)));
    const x=Math.round(w*ratio),y=Math.round(h*ratio);
    renderer.setSize(x,y,false);post.size(x,y);
    camera.aspect=aspect;
    camera.fov=aspect<.88?Math.min(79,51.6+(1-aspect)*46):52;
    camera.updateProjectionMatrix();
  }
  function home(){turn=game?.area===2?.24:game?.area===1?-.08:0;tilt=game?.area===2?.068:.047;dolly=game?.area===2?3.94:4.65;}
  function reset(g) {
    game=g;home();yaw=turn;dist=dolly;pitch=tilt;red=Number(g.corrupt);
    for(const o of [...rings,...shards])o.n.removeFromParent();
    rings.length=shards.length=0;
    if(current)current.root.visible=false;
    if(!areas[g.area]){
      const root=h.group(world);
      const tick=buildDistrict(root,h,g);
      areas[g.area]={root,tick};
    }
    current=areas[g.area];current.root.visible=true;
    anchor.set(g.player.x,0,g.player.z);
    const u=floor.material.uniforms;
    u.room.value=g.area;
    u.edge.value.set(...[[-14.6,14.6,-11.6,19],[-15,15,-5,18],[-8.14,8.14,-2.46,2.46],[-17.4,17.4,-11.4,14.6]][g.area]);
    light.position.set(...[[.8,2.8,-5.6],[4.98,2.16,-3.6],[-2,2.56,-1.24],[-6.8,2,-.84]][g.area]);
    pocketCamera(g,0);
  }
  function pocketCamera(g,dt) {
    const p=g.player,inside=g.area===2;
    yaw+=shortest(turn-yaw)*(1-exp(-dt*13));
    pitch=damp(pitch,tilt,12,dt);dist=damp(dist,dolly,11,dt);
    anchor.lerp(ideal.set(p.x,0,p.z),dt?1-exp(-dt*15):1);
    const angle=yaw+(g.ending&&!reduced?.073*g.ending:0);
    const side=clamp(camera.aspect*.63,.19,.97)*min(1,dist/4);
    const d=dist*(g.ending?1+g.ending*.15:1);
    const x=sin(angle)*d+cos(angle)*side,z=cos(angle)*d-sin(angle)*side;
    const rise=Math.sin(pitch)*d;
    const roll=inside&&!reduced&&!g.stopped?sin(g.ride*3.61)*.0023:0;
    camera.position.set(anchor.x+x,max(.69,1.665+rise),anchor.z+z);
    if(!inside){
      const bound=g.area===3?18.6:13.65;
      camera.position.x=clamp(camera.position.x,-bound,bound);
      if(g.area===1)camera.position.z=Math.max(-4.19,camera.position.z);
      if(g.area!==3)camera.position.z=Math.min(17.9,camera.position.z);
      const maxClip=game.area===1?-.18:.51;
      for(const [ox,oz,r] of chapters[g.area].obstacles){
        const t=clamp(((ox-anchor.x)*x+(oz-anchor.z)*z)/(x*x+z*z),0,1);
        if(r>.65&&t>.05&&Math.hypot(anchor.x+t*x-ox,anchor.z+t*z-oz)<r*.9){
          const a=clamp(t-(r+maxClip)/d,.21,1);
          camera.position.x=lerp(anchor.x,camera.position.x,a);
          camera.position.z=lerp(anchor.z,camera.position.z,a);
          camera.position.y=1.59+rise*a;
        }
      }
    }
    const r=Math.hypot(camera.position.x-anchor.x,camera.position.z-anchor.z);
    // Keep Mei in the near third, with room to read the skyline above her.
    const lookY=1.659+clamp(r-1.75,0,1)*.04+(inside?-.19:0)+(g.ending?.61:0);
    camera.lookAt(anchor.x+cos(angle)*side*min(1,r/d),lookY,anchor.z-sin(angle)*side*min(1,r/d));
    camera.rotateZ(roll);
    camera.updateMatrixWorld(true);

    mei.root.visible=r>.78;
  }
  function getTarget(o) {
    const worldPos=vec(o.x,o.y,o.z);
    const local=worldPos.clone().applyMatrix4(camera.matrixWorldInverse);
    const pos=worldPos.project(camera);
    if(local.z>-.08 || pos.z>1) return {x:local.x>0?innerWidth+250:-300,y:0,w:1,h:1};
    const px=innerHeight*.5*camera.projectionMatrix.elements[5]/-local.z;
    const w=clamp(px*o.width,46,innerWidth*.34),ht=clamp(px*o.height,46,innerHeight*.56);
    return {x:(pos.x+1)*innerWidth*.5-w/2,y:(1-pos.y)*innerHeight*.5-ht/2,w,h:ht};
  }
  function unproject(x,y) {
    const uv=new T.Vector2(x*2/innerWidth-1,1-y*2/innerHeight);
    caster.setFromCamera(uv,camera);
    const p=caster.ray.intersectPlane(ground,new T.Vector3());
    if(!p||p.distanceTo(camera.position)>34)return caster.ray.at(28,new T.Vector3());
    return p;
  }
  const ringGeo=new T.RingGeometry(.94,1,48), speckGeo=new T.OctahedronGeometry(.016);
  function ripple(p) {
    if(!p||reduced)return;
    const n=new T.Mesh(ringGeo,new T.MeshBasicMaterial({color:0xffcb84,side:T.DoubleSide,transparent:true,depthWrite:false}));
    n.position.set(p.x,.025,p.z);n.rotation.x=-PI/2;world.add(n);
    rings.push({n,t:0});
  }
  function burst(o,big=false){
    if(reduced)return;
    for(let j=0;j<(big?57:16);j++) {
      const a=j*2.4;
      const n=new T.Mesh(speckGeo,h.ink(j%3===1?0xff9834:0xffdf99,3.33));
      n.position.set(o.x,o.y,o.z);world.add(n);
      shards.push({n,t:0,velocity:vec(sin(a),.24+Math.random()*2.07,cos(a)).multiplyScalar(Math.random()*(big?2.55:1.11))});
    }
  }
  function tickFX(dt) {
    for(let i=rings.length-1;i>=0;i--) {
      const r=rings[i];r.t+=dt*1.61;
      r.n.scale.setScalar(.08+.49*r.t);r.n.material.opacity=max(0,.82-r.t);
      if(r.t>=1){r.n.removeFromParent();r.n.material.dispose();rings.splice(i,1);}
    }
    for(let i=shards.length-1;i>=0;i--){
      const s=shards[i];s.t+=dt*.84;
      s.n.position.addScaledVector(s.velocity,dt);s.velocity.y-=dt*1.7;
      s.n.scale.setScalar(max(.001,(1-s.t)*1.8));
      if(s.t>1){s.n.removeFromParent();shards.splice(i,1);}
    }
  }
  function draw(g,dt) {
    time=g.time;
    const inside=g.area===2;
    red=damp(red,Number(g.corrupt),reduced?19:7.8,dt);
    pocketCamera(g,dt);
    world.fog.color.copy(cold).lerp(rust,red);
    world.fog.density=(inside?.022:.028)+red*.005;
    const skyU=sky.material.uniforms;skyU.mixing.value=red;
    skyU.offset.value=inside?g.ride*.0112:0;
    skyU.height.value=inside?-.037:0;
    const road=floor.material.uniforms;road.time.value=time;road.mixing.value=red;
    ambient.color.copy(cool).lerp(warm,red);ambient.intensity=inside?1.14:1.38;
    rim.color.set(inside?0xff9c3e:0xffb46c).lerp(warm,red);
    rim.intensity=(inside?4.9:4.1)+red*1.21;
    key.color.copy(cool).lerp(warm,red*.82);key.intensity=inside?1.28:1.74;
    const p=g.player;
    bounce.position.set(p.x-1.34,2.46,p.z-.83);
    bounce.intensity=inside?5.5+sin(g.ride*3.45):4.55;
    light.intensity=g.ending?35+g.ending*10:inside?10:g.area===0?10:18;
    mei.tick(p,time,dt);feet.position.set(p.x,.016,p.z);
    longShadow.position.set(p.x+.36,.012,p.z+.76);longShadow.rotation.z=.41;
    air(g,red);
    pickups.forEach(({n,update},i)=>{
      const o=g.gems[i];n.visible=g.area===0&&o.echo===g.corrupt&&!o.found;
      if(n.visible)update(o,time);
    });
    current.tick(g,red,camera);tickFX(dt);
    post.render(world,camera,g,red,reduced);
  }
  resize();
  return {
    resize,reset,draw,getTarget,unproject,ripple,burst,home,
    get yaw(){return yaw;},
    orbit(dx,dy){turn+=dx;tilt=clamp(tilt+dy,-.18,game.area===2?.33:.88);},
    zoom(v){dolly=clamp(dolly+v,2.03,game.area===2?5.51:8.9);},
    follow(o,dt) {
      const p=game.player;
      const rel=shortest(Math.atan2(p.x-o.x,p.z-o.z)-turn);
      if(abs(rel)>.54)turn+=rel*(1-exp(-dt*2.52));
    },
    step(p){if(game.area!==2&&!reduced&&Math.random()<.44)ripple(p);},
    screenRatio(x){return clamp(.5+(x-game.player.x)*.037,0,1);}
  };
}
