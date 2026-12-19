import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export const PI=Math.PI, tau=2*PI;
export const vec=(x,y,z)=>new T.Vector3(x,y,z);
export function seed(start) {
  let x=start;
  return ()=>((x=(Math.imul(x,1664525)+1013904223)>>>0)/4294967296);
}
export function texture(draw,w=512,h=512){
  const el=document.createElement('canvas');el.width=w;el.height=h;
  draw(el.getContext('2d'),w,h);
  const tex=new T.CanvasTexture(el);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  return tex;
}

export function makeProps(tex) {
  const cube=new T.BoxGeometry(), flat=new T.PlaneGeometry();
  const globe=new T.SphereGeometry(1,12,9), pipe=new T.CylinderGeometry(1,1,1,10);
  const materials=new Map(),signs=new Map();
  const group=(parent,x=0,y=0,z=0)=>{
    const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g;
  };
  function ink(color,glow=0){
    if(color?.isMaterial)return color;
    const key=color+'|'+glow;
    if(!materials.has(key)){
      const m=glow?new T.MeshBasicMaterial({color,side:T.DoubleSide}):new T.MeshStandardMaterial({color,metalness:.23,roughness:.71,side:T.DoubleSide});
      if(glow)m.color.multiplyScalar(glow);
      materials.set(key,m);
    }
    return materials.get(key);
  }
  function mapped(key,intensity=1,u=0,v=0,w=1,h=1,shade=false){
    const id=[key,intensity,u,v,w,h,shade].join('/');
    if(!materials.has(id)){
      const map=tex[key].clone();map.offset.set(u,v);map.repeat.set(w,h);map.needsUpdate=true;
      const opt={map,side:T.DoubleSide};
      const m=shade?new T.MeshStandardMaterial({...opt,roughness:.68,metalness:.12}):new T.MeshBasicMaterial(opt);
      m.color.multiplyScalar(intensity);materials.set(id,m);
    }
    return materials.get(id);
  }
  function add(p,geometry,m,x,y,z,sx,sy,sz) {
    const b=new T.Mesh(geometry,ink(m));p.add(b);b.position.set(x,y,z);
    b.scale.set(sx,sy,sz);return b;
  }
  const box=(p,m,x,y,z,w,h,d)=>add(p,cube,m,x,y,z,w,h,d);
  const plane=(p,m,x,y,z,w,h)=>add(p,flat,m,x,y,z,w,h,1);
  const ball=(p,m,x,y,z,w,h=w,d=w)=>add(p,globe,m,x,y,z,w,h,d);
  const pole=(p,m,x,y,z,r,h)=>add(p,pipe,m,x,y,z,r,h,r);
  function bar(p,m,a,b,r) {
    const d=b.clone().sub(a),c=a.clone().lerp(b,.5);
    const n=pole(p,m,c.x,c.y,c.z,r,d.length());
    n.quaternion.setFromUnitVectors(vec(0,1,0),d.normalize());return n;
  }
  function cable(p,m,a,b,sag,r=.018,n=18){
    let prev=a;
    for(let i=1;i<=n;i++){
      const w=i/n,next=a.clone().lerp(b,w);
      next.y-=sag*4*w*(1-w);
      bar(p,m,prev,next,r);prev=next;
    }
  }
  function sign(p,string,x,y,z,w,h,fg='#ffe5aa',bg='#0c1e20',power=1.85,vertical=false) {
    const key=[string,w,h,fg,bg,power,vertical].join(',');
    if(!signs.has(key)) {
      const ratio=w/h, dx=ratio<1?Math.round(768*ratio):1024,dy=ratio<1?768:Math.round(1024/ratio);
      const map=texture((ctx,W,H)=>{
        ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
        const s=Math.min(W,H)*.055;
        ctx.strokeStyle=fg;ctx.lineWidth=s*.22;ctx.strokeRect(s,s,W-2*s,H-2*s);
        ctx.fillStyle=fg;ctx.textAlign='center';ctx.textBaseline='middle';
        ctx.shadowColor=fg;ctx.shadowBlur=s*.44;
        const count=Array.from(string).length;
        const size=vertical?Math.min(W*.74,H*.86/count):Math.min(H*.71,W*1.15/count);
        ctx.font='bold '+Math.round(size)+'px "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif';
        if(vertical)Array.from(string).forEach((c,i)=>ctx.fillText(c,W/2,H*(.077+.846*(i+.5)/count)));
        else ctx.fillText(string,W/2,H*.534,W*.91);
        ctx.globalAlpha=.08;ctx.fillStyle='#000';
        for(let j=0;j<H;j+=4)ctx.fillRect(0,j,W,1);
      },dx,dy);
      const m=new T.MeshBasicMaterial({map,side:T.DoubleSide});m.color.multiplyScalar(power);
      signs.set(key,m);
    }
    return plane(p,signs.get(key),x,y,z,w,h);
  }
  const halo=texture((c,w,h)=>{
    const g=c.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);
    for(const [x,a] of [[0,1],[.052,.78],[.16,.37],[.37,.122],[.64,.041],[1,0]])g.addColorStop(x,'rgba(255,255,255,'+a+')');
    c.fillStyle=g;c.fillRect(0,0,w,h);
  },128,128);
  function glow(p,x,y,z,color,w,h=w,alpha=.55) {
    const light=new T.Sprite(new T.SpriteMaterial({map:halo,color,opacity:alpha,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false}));
    p.add(light);light.position.set(x,y,z);light.scale.set(w,h,1);return light;
  }
  function lamp(p,x,y,z,size=1) {
    const n=group(p,x,y,z);n.scale.setScalar(size);
    const red=ink(0xff3d0e,2.11), rust=ink(0xd73713,1.29),gold=ink(0xffae43,1.26);
    ball(n,red,0,0,0,.285,.34,.285);
    for(let i=0;i<10;i++){
      const a=i*tau/10;const b=ball(n,rust,0,0,0,.29,.342,.009);b.rotation.y=a;
    }
    for(let d of [-1,1]) {
      pole(n,0x281514,0,d*.32,0,.141,.093);
      pole(n,gold,0,d*.295,0,.15,.022);
    }
    pole(n,rust,0,-.5,0,.026,.29);
    pole(n,gold,0,-.447,0,.045,.062);
    glow(n,0,0,.12,0xff4316,2.24,2.1,.69);
    return n;
  }
  const occlusion=texture((ctx,w,h)=>{
    const g=ctx.createRadialGradient(128,128,0,128,128,128);
    g.addColorStop(0,'#000');g.addColorStop(.42,'#000a');g.addColorStop(1,'#0000');
    ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
  },256,256);
  const shade=new T.MeshBasicMaterial({map:occlusion,transparent:true,depthWrite:false,opacity:.87});
  function shadow(p,x,z,w,d) {
    const n=plane(p,shade,x,.012,z,w,d);n.rotation.x=-PI/2;return n;
  }

  // Static parts share a draw call per finish. Dynamic rigs and glass
  // are deliberately kept separate so the game can move them individually.
  function bake(root) {
    root.updateWorldMatrix(true,true);
    const inverse=root.matrixWorld.clone().invert(), batches=new Map();
    root.traverse(m=>{
      if(!m.isMesh||m.isSprite||m.material.transparent)return;
      if(!batches.has(m.material))batches.set(m.material,[]);
      batches.get(m.material).push(m);
    });
    for(const [material,meshes] of batches) {
      if(meshes.length<2)continue;
      const geo=meshes.map(m=>{
        const g=m.geometry.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(inverse,m.matrixWorld));
        m.removeFromParent();return g;
      });
      const out=mergeGeometries(geo);
      const joined=new T.Mesh(out,material);root.add(joined);
      for(const g of geo)g.dispose();
    }
  }
  return {tex,group,ink,mapped,box,plane,ball,pole,bar,cable,sign,glow,lamp,shadow,bake,halo};
}
