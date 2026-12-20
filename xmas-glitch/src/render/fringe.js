import * as T from 'three'

// Transparent strands have coverage but leave the depth of the light
// behind them. In a close-up that used to send a copper hair through the
// 10 m defocus kernel. Take that layer out of the exposure, remove hidden
// fibres against the real depth, then put them back in linear light. The
// shadow cameras continue to see exactly the same underlying locks.
export const focusLayer=14
export class Fringe{
 constructor(type){
  this.strands=[]
  this.map={value:null}
  this.enabled={value:0}
  this.target=new T.WebGLRenderTarget(1,1,{type,depthBuffer:false})
  this.savedColor=new T.Color()
  this.target.texture.name='Focused translucency'
 }
 attach(scene){
  scene.traverse(object=>{
   if(object.material?.userData?.weatherDepth)this.depth=object.material.userData.weatherDepth
   if(object.isLight)object.layers.enable(focusLayer)
   const shader=object.material?.userData?.strandDepth
   if(shader){
    object.layers.enable(focusLayer)
    this.strands.push({object,shader,mask:object.layers.mask})
   }
  })
 }
 separate(){
  for(const {object} of this.strands)object.layers.set(focusLayer)
 }
 restore(){
  for(const {object,mask} of this.strands)object.layers.mask=mask
 }
 composite(r,scene,camera,input,active){
  this.enabled.value=0
  this.map.value=null
  if(!active)return
  const {width,height,depthTexture}=input
  const mask=camera.layers.mask,alpha=r.getClearAlpha(),update=r.shadowMap.needsUpdate
  r.getClearColor(this.savedColor)
  const target=this.target
  target.setSize(width,height)
  try{
   for(const {shader} of this.strands){
    shader.opaque.value=depthTexture
    shader.layer.value=1
   }
   if(this.depth)this.depth.value=depthTexture
   camera.layers.set(focusLayer)
   r.shadowMap.needsUpdate=false
   r.setClearColor(0,0)
   r.setRenderTarget(target)
   r.render(scene,camera)
   this.map.value=target.texture
   this.enabled.value=1
  }finally{
   r.setClearColor(this.savedColor,alpha)
   r.shadowMap.needsUpdate=update
   camera.layers.mask=mask
   if(this.depth)this.depth.value=null
   for(const {shader} of this.strands){
    shader.opaque.value=null
    shader.layer.value=0
   }
  }
 }
}
