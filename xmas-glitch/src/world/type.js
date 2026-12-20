import * as T from 'three'
import letters from './signs.json' with {type:'json'}
import victorian from './victorian.json' with {type:'json'}
const words=new Map()
// Lettering is cast from the actual font outlines. It has sides, a back,
// perspective-correct holes and its own reflection. Dimensions are in metres.
export function lettering(label){
 if(words.has(label))return words.get(label)
 const gilded=label.startsWith('~'),lettersOf=gilded?victorian:letters
 const shapes=[]
 let x=0
 for(const letter of label.slice(gilded?1:0).toUpperCase()){
  const [width,path]=lettersOf[letter]||lettersOf[' ']
  if(path.length){
   const glyph=new T.ShapePath()
   for(const [cmd,a,b,c,d,e,f]of path){
    if(cmd==='M')glyph.moveTo(x+a,b)
    if(cmd==='L')glyph.lineTo(x+a,b)
    if(cmd==='Q')glyph.quadraticCurveTo(x+a,b,x+c,d)
    if(cmd==='C')glyph.bezierCurveTo(x+a,b,x+c,d,x+e,f)
    if(cmd==='Z')glyph.currentPath.closePath()
   }
   shapes.push(...glyph.toShapes(false))
  }
  x+=width+(gilded?117:65)
 }
 const geo=new T.ExtrudeGeometry(shapes,{depth:gilded?49:16,bevelEnabled:gilded,bevelSegments:1,bevelSize:3.4,bevelThickness:8,curveSegments:gilded?4:3})
 geo.computeBoundingBox()
 const size=geo.boundingBox.getSize(new T.Vector3())
 geo.center().scale(1/size.x,1/size.y,1/size.z)
 geo.name='Cast type · '+label
 words.set(label,geo)
 return geo
}
