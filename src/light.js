import * as T from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';

const U=value=>({value});
export function horizon(tex) {
  const sky=new T.Mesh(new T.SphereGeometry(144,48,24),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,
    uniforms:{bay:U(tex.bay),ruin:U(tex.ruin),mixing:U(0),offset:U(0),height:U(0)},
    vertexShader:`
      varying vec3 ray;
      void main() {
        ray=position;
        gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*ray,1.);
        gl_Position.z=gl_Position.w*.999999;
      }`,
    fragmentShader:`
      varying vec3 ray;
      uniform sampler2D bay,ruin;
      uniform float mixing,offset,height;
      void main(){
        vec3 v=normalize(ray);
        float u=fract(.506+atan(v.x,-v.z)*.477465+offset);
        float y=asin(v.y)*1.53+.263+height;
        vec2 uv=vec2(u,clamp(y,.002,.998));
        vec3 a=texture2D(bay,uv).rgb,b=texture2D(ruin,uv).rgb;
        vec3 color=mix(a*vec3(.61,.71,.99),b*vec3(.83,.66,.61),mixing);
        vec3 light=mix(vec3(.047,.166,.25),vec3(.9,.24,.054),mixing);
        float haze=exp(-abs(y-.31)*12.);
        color+=light*(.18*haze+.025);
        float seam=smoothstep(.0,.032,min(u,1.-u));
        color=mix(mix(vec3(.012,.055,.083),vec3(.24,.051,.012),mixing),color,.49+.51*seam);
        color*=1.-smoothstep(.99,1.55,y)*.79;
        gl_FragColor=vec4(color,1.);
      }`
  }));
  sky.renderOrder=-500;sky.frustumCulled=false;
  return sky;
}

// The quay and the flooded edge share one planar reflection. Ripples in
// the bay and broken pools between paving slabs sample it differently.
export function wetGround(tex,coarse) {
  const floor=new Reflector(new T.PlaneGeometry(186,186),{
    clipBias:.002,textureWidth:coarse?416:768,textureHeight:coarse?352:480,multisample:0,
    shader:{
      uniforms:{...Reflector.ReflectorShader.uniforms,stone:U(null),time:U(0),mixing:U(0),edge:U(new T.Vector4()),room:U(0)},
      vertexShader:`
        uniform mat4 textureMatrix;
        varying vec4 mirror;
        varying vec3 point;
        void main(){
          mirror=textureMatrix*vec4(position,1.);
          point=(modelMatrix*vec4(position,1.)).xyz;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader:`
        uniform sampler2D stone,tDiffuse;
        varying vec4 mirror;
        varying vec3 point;
        uniform float time,mixing,room;
        uniform vec4 edge;
        float luma(vec3 c){return dot(c,vec3(.25,.57,.18));}
        void main(){
          vec2 p=point.xz;
          float dist=length(point-cameraPosition);
          vec3 base=texture2D(stone,p*.157).rgb;
          float pavement=step(edge.x,p.x)*step(p.x,edge.y)*step(edge.z,p.y)*step(p.y,edge.w);
          float wet=1.-pavement;
          vec2 u=mirror.xy/mirror.w;
          float glint=luma(base);
          float rain=texture2D(stone,p*vec2(.067,.055)+.13).g;
          float noise=texture2D(stone,p*vec2(.23,.81)+vec2(time*.016,0.)).b;
          float puddle=smoothstep(.016,.055,rain+.55*glint);
          float fresnel=pow(1.-clamp(cameraPosition.y/dist,0.,1.),2.);
          vec2 bump=vec2(dFdx(glint),dFdy(glint));
          u+=clamp(bump*vec2(.12,.48),-.016,.016)*pavement;
          u+=vec2(.01,.12)*(noise-.04)*wet;
          u+=vec2(.013,.23)*clamp(rain-.027,-.034,.06)*pavement;
          float spread=.002+min(.019,abs(glint)*.164)+wet*.006;
          vec3 reflection=vec3(0.);
          for(int i=-3;i<=3;i++){
            float f=float(i);
            reflection+=min(vec3(3.),texture2D(tDiffuse,clamp(u+vec2(sin(f*2.2)*.28,f)*spread,vec2(0.),vec2(1.))).rgb);
          }
          reflection/=7.;
          vec3 ambience=mix(vec3(.014,.047,.081),vec3(.24,.055,.011),mixing);
          vec3 col=base*mix(vec3(.65,.77,.79),vec3(1.21,.64,.35),mixing);
          col+=reflection*(.115+fresnel*.29+puddle*.255)*(1.-clamp(glint*1.1,0.,.68));
          col+=ambience*(.09+fresnel*.11);
          if(room==2.){
            vec2 tile=abs(fract(p*vec2(3.8,5.8))-.5);
            float stud=1.-smoothstep(.18,.24,length(tile));
            vec3 rubber=vec3(.018,.025,.028)+base*.27+glint*.17;
            float trim=step(.986,fract(p.x*.6));
            col=rubber*(1.+.19*stud)+reflection*(.12+.08*stud)+trim*vec3(.068,.05,.023);
          }
          col=mix(col,reflection*.76+ambience*.19+noise*.09,wet);
          col=mix(col,ambience,1.-exp(-dist*dist*.00035));
          gl_FragColor=vec4(col,1.);
        }`
    }
  });
  floor.material.uniforms.stone.value=tex.slabs;
  floor.rotation.x=-Math.PI/2;
  return floor;
}

export function film(renderer,coarse) {
  const scene=new T.Scene(), lens=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const hdr=renderer.extensions.has('EXT_color_buffer_float');
  const target=(samples=0)=>new T.WebGLRenderTarget(1,1,{type:hdr?T.HalfFloatType:T.UnsignedByteType,samples,depthBuffer:!samples?false:true});
  const field=target(coarse?0:2), a=target(), b=target();
  field.depthBuffer=true;
  const quad=new T.Mesh(new T.PlaneGeometry(2,2));quad.frustumCulled=false;scene.add(quad);
  const vertexShader='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
  const blur=new T.ShaderMaterial({depthTest:false,depthWrite:false,vertexShader,
    uniforms:{inputMap:U(null),dir:U(new T.Vector2()),threshold:U(0)},
    fragmentShader:`
    varying vec2 vUv;uniform sampler2D inputMap;uniform vec2 dir;uniform float threshold;
    void main(){
      vec3 col=vec3(0.);float sum=0.;
      for(int j=-6;j<=6;j++){
        float t=float(j),w=exp(-t*t*.085);
        vec3 tap=texture2D(inputMap,vUv+dir*t).rgb;
        col+=w*min(vec3(4.),max(tap-threshold,vec3(0.)));sum+=w;
      }
      gl_FragColor=vec4(col/sum,1.);
    }`});
  const grade=new T.ShaderMaterial({depthTest:false,depthWrite:false,vertexShader,
    uniforms:{raw:U(field.texture),bloom:U(b.texture),clock:U(0),cut:U(0),finale:U(0),red:U(0)},
    fragmentShader:`
      varying vec2 vUv;
      uniform sampler2D raw,bloom;
      uniform float clock,cut,finale,red;
      float hash(vec2 p) {return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
      void main(){
        vec2 uv=vUv, q=uv-.5;
        float grain=hash(gl_FragCoord.xy+floor(clock*18.))-.5;
        float tear=hash(vec2(floor(uv.y*77.),floor(clock*17.)));
        uv.x+=cut*step(.71,tear)*(tear-.805)*.29;
        vec2 split=q*(.0015*dot(q,q)+cut*.041);
        vec3 linear=texture2D(raw,uv).rgb;
        if(cut>.001){
          linear.r=texture2D(raw,uv+split).r;
          linear.b=texture2D(raw,uv-split).b;
        }
        vec3 halo=texture2D(bloom,uv).rgb;
        linear+=halo*.46;
        linear*=1.08-dot(q,q)*.55;
        linear+=vec3(.0019,.0035,.005)+finale*vec3(.52,.31,.14);
        // Soft roll-off for the snow, lanterns and the eclipse corona.
        vec3 c=(linear*(2.3*linear+.105))/(linear*(2.08*linear+.63)+.195);
        c=pow(max(vec3(0.),c),vec3(.45));
        c=mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,.92-red*.08);
        c=max(vec3(0.),c*1.045-.029);
        c+=grain*.026+cut*grain*.076;
        gl_FragColor=vec4(c,1.);
      }`});
  const pass=(mat,t)=>{quad.material=mat;renderer.setRenderTarget(t);renderer.render(scene,lens);};
  function size(w,h){
    field.setSize(w,h);
    a.setSize(Math.ceil(w/4),Math.ceil(h/4));b.setSize(a.width,a.height);
  }
  function render(world,camera,g,red,reduce){
    renderer.setRenderTarget(field);renderer.render(world,camera);
    const v=blur.uniforms;
    v.inputMap.value=field.texture;v.threshold.value=.33;v.dir.value.set(1.18/a.width,0);
    pass(blur,a);
    v.inputMap.value=a.texture;v.threshold.value=0;v.dir.value.set(0,1.18/a.height);
    pass(blur,b);
    const f=grade.uniforms;f.red.value=red;f.clock.value=g.time;f.cut.value=reduce?0:g.transition**2;
    f.finale.value=g.ending?Math.sin(Math.min(1,g.ending/4.15)*Math.PI)**6:0;
    pass(grade,null);
  }
  return {size,render};
}
