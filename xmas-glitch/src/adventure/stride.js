// One complete animation cycle, measured as metres on the ground.
// The offset is the contact pose of LeftFoot in its source clip.
const walk={length:1.39,phase:.105,reach:.287,width:.132}
const jog={length:2.078,phase:.073,reach:.238,width:.122}
const run={length:3.238,phase:.176,reach:-.021,width:.079}
export const gaitAt=speed=>speed<1.97?walk:speed<4.51?jog:run

export function footfall(body,sign,land=false){
 const {reach,width}=gaitAt(body.speed)
 const yaw=body.heading,ca=Math.cos(yaw),sa=Math.sin(yaw)
 const x=sign*(land?.136:width)
 const z=land?.043+sign*.087:reach
 return {x:body.x+x*ca+z*sa,z:body.z-x*sa+z*ca,y:body.y,yaw:yaw+sign*.091,
  side:sign,speed:body.speed,kind:body.floor?.kind}
}

export function stride(body,meters){
 const prev=body.gait
 const gait=gaitAt(body.speed)
 const next=prev+meters/gait.length
 body.gait=next%1
 if(Math.floor(2*prev)===Math.floor(next*2))return null
 const sign=next>=1?1:-1
 const shoe=footfall(body,sign)
 const overshoot=(next-(sign===1?1:.5))*gait.length
 shoe.x-=overshoot*Math.sin(body.heading)
 shoe.z-=overshoot*Math.cos(body.heading)
 return shoe
}
