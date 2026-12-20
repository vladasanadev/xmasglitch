import * as T from 'three'
import {DRY} from './mirror.js'

// Capture the surrounding room directly from the real geometry, one face
// at a time. A complete previous cube stays bound until a new one is ready.
const half=new T.Vector3()
export function roomAt(g){
 const x=g.x,z=g.z
 if(z> -25){
  if(x< -11.878&&z>-12&&z<0)return [-18.6,2.011,-6,6.517,3.28,6,1]
  if(x>11.878&&z>-11&&z<1)return x<21.243?[16.551,1.831,-5,4.71,3.484,5.86,2]:[23.48,1.691,-5,2.5,3.34,5.78,3]
  if(x>11.878&&z>5&&z<17)return [18.617,1.847,11,6.517,3.371,6,4]
  return [0,2.57,z< -10?-15:z>11?14:1,11.9,20,z< -10?9:12,z< -10?5:z>11?6:7]
 }
 if(z> -73.98)return [0,g.y+2,Math.round(z/10)*10,10.5,14,15,11+Math.round(-z/10)]
 if(z> -211)return [0,10,Math.round(z/32)*32,21,21,31,21+Math.round(-z/32)]
 if(z> -273.44)return [0,9,z> -242?-229:-259,11,16,16,z> -242?31:32]
 if(z> -300.29)return [0,8.911,-287.4,10.83,19,13,33]
 return [0,9.08,-317.4,14,29,16,34]
}
export const specularGLSL=`
 uniform samplerCube uReflection;
 uniform vec3 uRoomMin,uRoomMax,uProbe;
 uniform float uProbeWeight;
 vec3 localSpecular(vec3 P,vec3 R,float roughness){
  // Project the outgoing ray against the local room at metre scale.
  vec3 o=clamp(P,uRoomMin+.01,uRoomMax-.01);
  vec3 d=mix(uRoomMin,uRoomMax,step(vec3(.0),R))-o;
  vec3 toWall=abs(d)/max(vec3(.0001),abs(R));
  float t=min(min(toWall.x,toWall.y),toWall.z);
  vec3 dir=normalize(o+R*t-uProbe);
  float wall=length(P-o);
  dir=mix(dir,R,smoothstep(.11,4.,wall)*.83);
  float lod=clamp((roughness*.82+roughness*roughness*.19)*6.17,.0,6.4);
  return textureLod(uReflection,dir,lod).rgb;
 }
`
const v3=()=>({value:new T.Vector3()})
export function reflectionUniforms(){
 return {uReflection:{value:null},uRoomMin:v3(),uRoomMax:v3(),uProbe:v3(),uProbeWeight:{value:0}}
}
export class Reflections{
 constructor(hdr,small){
  this.sides=[0,1].map(()=>{
   const size=small?64:128
   const c=new T.WebGLCubeRenderTarget(size,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,type:hdr?T.HalfFloatType:T.UnsignedByteType})
   c.texture.name='Local room reflection'
   return c
  })
  this.small=small
  this.pending=null;this.last=-1;this.cool=0;this.face=0;this.active=0
  this.cube=new T.CubeCamera(.131,364,this.sides[0])
  this.cube.layers.enable(DRY)
  this.cube.coordinateSystem=T.WebGLCoordinateSystem
  this.cube.updateCoordinateSystem()
  this.p=new T.Vector3()
 }
 draw(r,scene,city,g){
  const region=roomAt(g)
  const u=city.field.uniforms
  if(this.last===region[6]&&!this.pending){
   u.uProbeWeight.value=Math.min(1,u.uProbeWeight.value+.089)
   return
  }
  if(!this.pending||this.pending[6]!==region[6]){
   this.face=0;this.pending=region
   this.p.set(...region)
   this.cube.position.copy(this.p)
   this.cube.updateMatrixWorld(true)
  }
  const src=this.sides[1-this.active],cam=this.cube.children[this.face]
  const saved=r.getRenderTarget(),hidden=[],low=[]
  for(const m of scene.children){
   if(m.visible&&m!==city.root&&!m.isLight){
    m.visible=false;hidden.push(m)
   }
  }
  for(const c of city.cells){
   if(!c.root.visible)continue
   if(c.dynamic||Math.abs(c.x-this.p.x)>c.w+46||Math.abs(c.z-this.p.z)>c.d+46){
    c.root.visible=false;hidden.push(c.root)
    continue
   }
   for(const tree of c.foliage)if(tree.geometry!==tree.userData.needleLevels[0]){
    low.push([tree,tree.geometry])
    tree.geometry=tree.userData.needleLevels[0]
   }
  }
  const old=city.bulbs.uniforms.screenHeight.value
  const weight=u.uProbeWeight.value
  const mirror=city.floor.uniforms.uMirrorEnabled
  const was=mirror.value
  mirror.value=0;u.uProbeWeight.value=0
  city.bulbs.uniforms.screenHeight.value=src.height
  src.texture.generateMipmaps=this.face===5
  r.setRenderTarget(src,this.face)
  r.render(scene,cam)
  r.setRenderTarget(saved)
  mirror.value=was;u.uProbeWeight.value=weight
  city.bulbs.uniforms.screenHeight.value=old
  for(const m of hidden)m.visible=true
  for(const [m,geo] of low)m.geometry=geo
  this.face++
  if(this.face===6){
   const [x,y,z,a,b,c,id]=this.pending
   this.last=id;this.active=1-this.active
   this.pending=null
   u.uReflection.value=src.texture
   u.uProbe.value.copy(this.p)
   u.uRoomMin.value.set(x-a,Math.max(y-b,z>-25?.0:z< -212?6:g.y),z-c)
   u.uRoomMax.value.set(x+a,y+b,z+c)
   u.uProbeWeight.value=.617
  }
 }
}
