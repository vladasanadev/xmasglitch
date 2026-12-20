import * as T from 'three'
import {smooth} from '../adventure/math.js'

// Additional shapes on the fitted head in its own frame. The inner brow
// already has a scanned control. Give the outer ridge, the muscles between
// the eyes and the two mouth corners different ranges of movement.
// Evaluate on the cage so that pores and normal changes stay registered
// as the face is subdivided.
export function expressionShapes(base,hero=false){
 const pos=base.attributes.position,smile=base.morphAttributes.position[3]
 const start=hero?1.6355:1.64,lip=hero?1.561:1.574
 const build=()=>new T.BufferAttribute(new Float32Array(pos.count*3),3)
 const raised=build(),pinch=build(),cheek=build()
 const falloff=(x,y)=>Math.exp(-x*x-y*y)
 for(let k=0;k<pos.count;k++){
  const x=pos.getX(k)+(hero?.0008:0),y=pos.getY(k),z=pos.getZ(k)
  const side=Math.sign(x),a=Math.abs(x)
  if(z<(hero?.031:.052))continue
  const front=smooth((z-(hero?.031:.052))/.038)
  const arch=front*falloff((a-.038)/.026,(y-start-.021)/.022)*smooth((y-start-.0045)/.008)
  const tension=front*falloff((a-.017)/.021,(y-start-.018)/.019)*smooth((y-start-.004)/.007)
  const crease=falloff((a-.007)/.0027,(y-start-.025)/.013)*front
  raised.setXYZ(k,.0005*side*arch,(.0051-.0014*side)*arch,-.00063*arch)
  pinch.setXYZ(k,-.00243*tension*Math.tanh(x*193),-.00336*tension,.00186*tension-.00134*crease)
  const dimple=falloff((a-.033)/.006,(y-lip-.004)/.011)*front
  const lift=front*falloff((a-.043)/.021,(y-start+.031)/.022)*smooth((start-y-.006)/.012)
  const smirk=Math.tanh(x*88)*.94
  cheek.setXYZ(k,smile.getX(k)*smirk+side*.002*lift,
    smile.getY(k)*smirk+.0045*lift,smile.getZ(k)*smirk+.0023*lift-.0032*dimple)
 }
 return [raised,pinch,cheek]
}
