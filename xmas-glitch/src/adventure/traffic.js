// The parking positions are also the painting coordinates of the tyre
// impressions. Offset at the wheel axle is measured along local +Z.
export const cars=[
 [-4.596,8.129,.241,true,true,false],
 [4.739,-2.051,Math.PI-.074,false,false,false],
 [-4.438,-18.518,-.142,false,false,true]
]
export function toCar(x,z,index){
 const [cx,cz,a]=cars[index],u=x-cx,v=z-cz
 return [u*Math.cos(a)-v*Math.sin(a),u*Math.sin(a)+v*Math.cos(a)]
}
export function onStreet(x,z,index){
 const [cx,cz,a]=cars[index]
 return [cx+x*Math.cos(a)+z*Math.sin(a),cz-x*Math.sin(a)+z*Math.cos(a)]
}
export const axle={width:.784,front:1.51,rear:-1.494,relay:.872,pods:1.557}
