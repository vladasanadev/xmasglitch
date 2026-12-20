import * as T from 'three'
import {smooth} from '../adventure/math.js'

// The afterimage is the same articulated person caught on the departing
// frame. Only the evaporating edges of that imprint should catch the light.
export function echoMaterial(){
 return new T.ShaderMaterial({
  name:'Retained moment',
  transparent:true,premultipliedAlpha:true,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:{t:{value:0},presence:{value:0},tone:{value:new T.Color()},hero:{value:new T.Vector3()}},
  vertexShader:`
   #include <common>
   #include <skinning_pars_vertex>
   varying vec3 N,P;
   void main(){
    #include <beginnormal_vertex>
    #include <skinbase_vertex>
    #include <skinnormal_vertex>
    #include <begin_vertex>
    #include <skinning_vertex>
    vec4 world=modelMatrix*vec4(transformed,1.);
    N=normalize(mat3(modelMatrix)*objectNormal);
    P=world.xyz;
    gl_Position=projectionMatrix*viewMatrix*world;
   }`,
  fragmentShader:`
   uniform float t,presence;
   uniform vec3 tone,hero;
   varying vec3 N,P;
   void main(){
    vec3 ray=P-cameraPosition;
    vec3 dir=normalize(ray);
    float grazing=1.-abs(dot(dir,normalize(N)));
    vec3 across=hero-cameraPosition;
    float overlap=length(cross(dir,across));
    float pillar=abs(cross(normalize(vec3(dir.x,.0001,dir.z)),vec3(across.x,.0,across.z)).y);
    float space=min(overlap,pillar+.037);
    float safe=mix(.076,1.,smoothstep(.24,.621,space));
    float flow=.5+.5*sin(7.2*P.y-3.6*t+2.*P.z+sin(P.x*13.+t*1.82));
    float thread=abs(fract((P.y+.031*P.x)*65.-t*2.72)-.5);
    float scan=(1.-smoothstep(.05,.137+fwidth(P.y)*47.,thread))*.187;
    float strength=presence*safe*(.116+.884*smoothstep(.508,.971,grazing))*(.328+scan+.367*flow);
    gl_FragColor=vec4(tone*strength,0.);
   }`
 })
}

export function holdMoment(ghost,hero){
 const u=ghost.body.getObjectByProperty('isSkinnedMesh',true).material.uniforms
 const pairs=[]
 ghost.body.traverse(m=>{
  if(!m.isBone)return
  const source=hero.body.getObjectByName(m.name)
  if(source)pairs.push([m,source])
 })
 let prior=null
 return g=>{
  const e=g.echo
  ghost.root.visible=false
  if(e&&e!==prior){
   // A pause, a leap or a slide each leave a unique time-stamped double.
   for(const [dst,src] of pairs){
    dst.position.copy(src.position)
    dst.quaternion.copy(src.quaternion)
   }
   ghost.body.position.copy(hero.body.position)
   ghost.root.position.set(e.x,e.y,e.z)
   ghost.root.rotation.y=e.heading
   u.tone.value.set(e.world?0x7ad9ff:0xffbf77)
  }
  prior=e
  if(!e)return
  const separation=Math.hypot(g.x-e.x,g.y-e.y,g.z-e.z)
  u.t.value=g.age
  u.hero.value.set(g.x,g.y+.932,g.z)
  u.presence.value=smooth((separation-.244)/.737)*smooth(e.life/.82)*(e.held?1.12:.644)
  ghost.root.visible=u.presence.value>.001
 }
}
