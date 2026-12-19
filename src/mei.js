import * as T from 'three';

// A tailor's pattern for a volumetric, articulated model. Coordinates on
// the two costume elevations are expressed in 850 × 777 design units.
// Every ring has a height, centre, half width, depth and optional offset.
export function makeMei(map) {
  const u=1.82/745, scaleY=y=>(756-y)*u;
  const root=new T.Group();
  root.name='Mei';root.scale.x=.916;
  const jacket=new T.MeshStandardMaterial({map,roughness:.56,metalness:.09,side:T.DoubleSide});
  const fabric=jacket.clone();fabric.roughness=.91;fabric.color.setRGB(.89,.98,1.13);
  const face=jacket.clone();face.roughness=.88;face.metalness=0;
  const red=face.clone();red.color.setRGB(1.98,.75,.52);
  // Feather the two albedo projections over the side of each sleeve,
  // cheek and trouser leg. The texture seams stay soft in profile.
  for (const m of [jacket,fabric,face,red]) {
    m.onBeforeCompile=shader=>{
      shader.vertexShader='attribute vec3 alternate; varying vec3 otherUV;\n'+shader.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\n otherUV=alternate;');
      shader.fragmentShader='varying vec3 otherUV;\n'+shader.fragmentShader.replace('#include <map_fragment>', 'vec4 woven=mix(texture2D(map,vMapUv),texture2D(map,otherUV.xy),otherUV.z); diffuseColor.rgb*=woven.rgb;');
    };
  }
  const brass=new T.MeshStandardMaterial({color:0xb48858,roughness:.27,metalness:.62});
  const black=new T.MeshStandardMaterial({color:0x1a1416,roughness:.68});
  const led=new T.MeshBasicMaterial({color:new T.Color(3.6,1.22,.28)});
  const strands=[0x85321c,0x5f2414,0x451509,0x773017].map(color=>new T.MeshStandardMaterial({color,roughness:.57}));
  const math=T.MathUtils;
  function joint(parent,name,x,y,z=0) {
    const n=new T.Group();n.name=name;
    n.userData.origin=new T.Vector3(x*u,scaleY(y),z*u);
    n.position.copy(n.userData.origin);
    if(parent.userData.origin)n.position.sub(parent.userData.origin);
    parent.add(n);return n;
  }
  function mesh(parent,g,m,x,y,z) {
    const n=new T.Mesh(g,m);n.position.set(x*u,scaleY(y),z*u);
    n.position.sub(parent.userData.origin);parent.add(n);
    return n;
  }
  const box=(parent,m,x,y,z,w,h,d)=>mesh(parent,new T.BoxGeometry(w*u,h*u,d*u),m,x,y,z);
  // Split UVs along each side seam so the front and back of the outfit
  // remain different, even when viewed in profile.
  function tailor(parent,rows,mat,options={}) {
    const pos=[],uv=[],other=[],idx=[],res=36;
    const {part='',inset=.95}=options;
    for(let side=0;side<2;side++){
      const base=pos.length/3;
      for(let k=0;k<rows.length;k++) {
        const [y,c,w,d,z=0]=rows[k];
        for(let j=0;j<=res;j++){
          const a=(j/res-.5)*Math.PI, s=Math.sin(a),t=Math.cos(a);
          const sign=side?1:-1, x=c+w*s;
          const yShape=(part==='collar'||part==='mantle')&&!side? y+Math.max(0,148-y)*t*t : y;
          let pz=z+sign*d*t;
          if(part==='head'&&!side){
            pz-=Math.exp(-((x*x)/27+(y-101)**2/68))*7.5;
            pz-=Math.exp(-((x*x)/138+(y-114)**2/20))*3;
            pz+=Math.exp(-(((Math.abs(x)-13)**2)/42+(y-88)**2/35))*3;
          }
          if(part==='mantle')pz-=t*Math.abs(s)*4;
          if(part==='hair')pz+=Math.sin(s*22+y*.07)*1.5;
          pos.push(x*u,scaleY(yShape),pz*u);
          const ux=part==='hair'||part==='bun'?630+(c+w*s*.92):
            side ? 630+(c+w*s*inset) : 219-(c+w*s*inset);
          const sy=part==='hair'?Math.min(137,y):part==='sole'?Math.min(752,y):(part==='collar'||part==='mantle')?Math.max(y,134):y;
          uv.push(ux/850,1-sy/776.8);
          const opposite=side?219-(c+w*s*inset):630+(c+w*s*inset);
          other.push(opposite/850,1-sy/776.8,part==='hair'||part==='bun'?0:.5*math.smoothstep(Math.abs(s),.79,1));
          if(k&&j){
            const q=base+k*(res+1)+j, l=q-res-1;
            if(side)idx.push(l-1,q-1,l, q-1,q,l);
            else idx.push(l-1,l,q-1, q-1,l,q);
          }
        }
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('alternate',new T.Float32BufferAttribute(other,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setIndex(idx);g.computeVertexNormals();
    const nr=g.getAttribute('normal'),cols=res+1;
    for(let k=0;k<rows.length;k++)for(const j of [0,res]){
      const i=k*cols+j, other=i+rows.length*cols;
      const n=new T.Vector3().fromBufferAttribute(nr,i).add(new T.Vector3().fromBufferAttribute(nr,other)).normalize();
      nr.setXYZ(i,n.x,n.y,n.z);nr.setXYZ(other,n.x,n.y,n.z);
    }
    const skin=mesh(parent,g,mat,0,756,0);
    skin.name=part||'tailored layer';
    return skin;
  }
  const pelvis=joint(root,'pelvis',0,389), body=joint(pelvis,'torso',0,337);
  tailor(pelvis,[[304,0,51,36],[322,0,56,42],[349,0,65,47],[379,0,75,55,3],[401,0,78,54,3],[419,0,68,46],[432,0,42,34],[435,0,0,0]],fabric);
  tailor(body,[[133,0,32,31],[140,0,47,40],[147,0,68,52],[167,0,94,55],[197,0,100,61],[227,0,94,67,-3],[255,0,87,59],[285,0,86,62],[304,0,82,58],[315,0,63,48],[327,0,51,35]],jacket);
  // A cantilevered storm cape sits over the shoulder joints.
  tailor(body,[[129,0,35,37],[137,0,49,47],[146,0,71,55],[157,0,94,59],[174,0,120,64],[192,0,135,68],[205,0,144,69],[211,0,144,68],[213,0,134,62]],jacket,{part:'mantle',inset:.92});
  tailor(body,[[154,0,46,44],[134,0,49,44],[123,0,38,35],[132,0,31,31]],jacket,{part:'collar',inset:.85});
  box(body,black,0,196,68,30,9,4);
  box(body,led,0,196,70.5,21,3,1.5);
  const head=joint(body,'neck',0,130);
  const neck=mesh(body,new T.CylinderGeometry(.06,.078,.126,20),black,0,127,0);
  neck.rotation.x=.065;
  tailor(head,[[59,0,21,28],[99,0,22,21],[139,0,23,22]],face);
  tailor(head,[[33,0,2,2],[36,0,19,21],[43,0,27,31],[52,0,34,37],[65,0,37,42],[77,0,37,44],[83,0,37,44],[88,0,36,42],[94,0,34,42],[99,0,32,42],[102,0,31,42],[107,0,30,41],[112,0,28,41],[116,0,26,39],[122,0,22,31,-9],[128,0,14,19,-18],[131,0,6,12,-22],[132,0,0,0,-22]],face,{part:'head',inset:.97});
  head.position.y+=.027;
  head.position.z-=.013;
  head.scale.set(1.12,1.045,1.08);
  const locks=joint(head,'hair',0,52,18);
  tailor(locks,[[34,0,2,2,3],[37,0,19,21,4],[47,0,31,31,8],[58,0,37,36,12],[80,0,39,38,16],[105,0,38,28,31],[119,0,41,23,44],[133,0,46,18,51],[141,0,41,15,54],[145,0,33,6,55],[146,0,1,0,55]],red,{part:'hair'});
  tailor(locks,[[13,0,3,3,8],[15,0,10,12,8],[20,0,16,17,9],[26,0,20,20,10],[36,0,20,20,12],[43,0,17,18,12],[46,0,7,8,12]],red,{part:'bun'});
  for(let k=0;k<24;k++) {
    const s=(k/23-.5)*1.98, c=Math.sqrt(1-s*s), v=Math.sin(k*841);
    const path=[[s*12,33,25],[s*31+v*3,61,16+c*31],[s*39-v*2,87,26+c*28],[s*37+v*5,114,40+c*20],[s*43+v*7,141+v*10,54+c*11],[s*41+v*6,143+v*11,59+c*5]];
    const points=path.map(([x,y,z])=>new T.Vector3(x*u,-(y-52)*u,(z-18)*u));
    locks.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points),9,(.29+.17*c)*u,4),strands[k%4]));
  }
  for (const s of [-1,1]) {
    const ear=mesh(head,new T.SphereGeometry(1,12,8),new T.MeshStandardMaterial({color:0x965339}),s*32,94,-4);
    ear.scale.set(.014,.029,.014);
    mesh(head,new T.SphereGeometry(.004,8,6),brass,s*36,104,-5);
    box(body,brass,s*89,186,54,23,2.2,2).rotation.z=-s*.161;
    for (let k=0;k<4;k++) {
      const x=k*1.4;
      const line=[[s*(17+x),47,-28],[s*(31+x),71,-20],[s*(35+x),86,-14],[s*(33+x),107,-17],[s*(27+x),128,-24]];
      const curve=new T.CatmullRomCurve3(line.map(([a,b,c])=>vecLocal(a,b,c)));
      head.add(new T.Mesh(new T.TubeGeometry(curve,12,.00155,5),strands[k]));
    }
    function vecLocal(x,y,z){return new T.Vector3(x*u,(130-y)*u,z*u);}
  }
  const limbs=[];
  for(const s of [-1,1]) {
    const leg=joint(pelvis,'thigh',s*40,389), calf=joint(leg,'knee',s*57,550,-1);
    const foot=joint(calf,'ankle',s*64,698);
    const arm=joint(body,'shoulder',s*98,184), wrist=joint(arm,'elbow',s*132,304);
    const fit=(p,rows,m,opt)=>tailor(p,rows.map(([y,x,...r])=>[y,s*x,...r]),m,opt);
    fit(leg,[[370,36,33,39],[396,39,39,51],[422,42,41,51],[442,45,43,50],[463,46,44,47],[483,48,41,44],[501,51,33,39],[532,54,30,35,-2],[547,56,29,32,-4],[557,56,27,26,-4],[564,56,18,16]],fabric);
    fit(calf,[[532,55,20,19],[542,56,28,29,-3],[559,57,26,31,-2],[580,58,28,32,1],[609,60,28,30,2],[626,61,24,28,3],[634,61,26,28,2],[652,62,23,25,1],[681,63,19,22],[707,64,20,21],[722,64,13,17]],fabric);
    fit(foot,[[690,64,16,19],[704,64,20,25,-3],[721,65,21,36,-10],[729,67,25,50,-21],[738,68,27,56,-26],[747,68,27,55,-25],[755,68,27,56,-25],[756,68,1,0,-21]],jacket,{part:'sole',inset:.85});
    fit(arm,[[166,98,6,13],[181,103,23,37],[198,108,33,45],[221,114,37,48],[239,118,38,44],[250,118,35,41],[276,122,34,42],[295,127,36,43],[309,131,33,37],[323,132,24,26]],jacket,{inset:.89});
    fit(wrist,[[288,126,22,30],[300,128,31,35],[319,132,31,36],[333,137,34,38],[352,139,31,31],[367,141,22,24],[383,146,18,23],[389,146,16,17],[409,148,16,20,-3],[428,150,16,21,-6],[441,151,11,16,-7],[447,151,6,8,-7],[448,150,0,0,-7]],jacket,{inset:.84});
    box(body,brass,s*49,254,50,18,4,5).rotation.z=s*.07;
    box(leg,brass,s*54,459,46,10,3,4);
    limbs.push({leg,calf,foot,arm,wrist,s});
  }
  let walk=0;
  function tick(p,t,dt){
    root.position.set(p.x,0,p.z);
    const a=(p.facing||0)-root.rotation.y;
    root.rotation.y+=Math.atan2(Math.sin(a),Math.cos(a))*(dt?1-Math.exp(-15*dt):1);
    walk=math.damp(walk,p.moving?1:0,16,dt);
    const phase=p.gait, swing=Math.sin(phase)*walk, breath=Math.sin(t*1.65);
    pelvis.position.y=scaleY(389)+(.024+.019*Math.cos(phase*2))*walk;
    pelvis.rotation.y=-swing*.113;
    pelvis.rotation.z=Math.sin(phase+.6)*.026*walk;
    body.rotation.y=swing*.255+.02*Math.sin(t*.86);
    body.position.y=scaleY(337)-scaleY(389)+.004*breath;
    body.rotation.x=-.106*walk+.008*breath;
    head.rotation.x=.08*walk+.015*breath;
    head.rotation.y=-swing*.09+.13*Math.sin(t*.59);
    locks.rotation.x=-.05-.095*walk+Math.cos(2*phase)*walk*.045;
    locks.rotation.z=.027*Math.sin(t*1.36)-.058*swing;
    for(const {s,leg,calf,foot,arm,wrist} of limbs) {
      const drive=Math.sin(phase)*s, bend=Math.max(0,Math.cos(phase)*s);
      leg.rotation.z=-s*(.028+.07*walk);
      leg.rotation.x=(drive*.58+bend*.3)*walk+.04;
      calf.rotation.x=-.07-(.09+.94*bend)*walk;
      foot.rotation.x=-.02-leg.rotation.x-calf.rotation.x-.46*bend*walk;
      arm.rotation.z=-s*(.132+.022*walk);
      arm.rotation.x=-.095-swing*s*.54+.022*breath;
      wrist.rotation.x=.27+(.52+.2*s*drive)*walk;
    }
  }
  return {root,tick};
}
