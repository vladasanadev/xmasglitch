import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
export async function portrait(side=0,shaded=false){
 const model=await new GLTFLoader().loadAsync('/art/vesper.glb')
 const mesh=model.scene.getObjectByProperty('isSkinnedMesh',true)
 const render=new T.WebGLRenderer({antialias:true})
 const s=render.domElement
 render.setSize(768,768)
 s.style.cssText="position:fixed;inset:0;z-index:4000000;width:768px;height:768px"
 document.body.appendChild(s)
 const scene=new T.Scene(),node=new T.Mesh(mesh.geometry,shaded?new T.MeshNormalMaterial():new T.MeshBasicMaterial({map:mesh.material.map}))
 scene.add(node)
 const c=new T.OrthographicCamera(-.128,.128,.128,-.128,.02,3)
 c.position.set(Math.sin(side),1.647,Math.cos(side))
 c.lookAt(0,1.647,0)
 render.render(scene,c)
 return (a,b)=>{
  const p=new T.Vector2(a/384-1,1-b/384),ray=new T.Raycaster()
  ray.setFromCamera(p,c)
  const h=ray.intersectObject(node)[0]
  return h&&h.point.toArray().map(x=>+x.toFixed(5))
 }
}
