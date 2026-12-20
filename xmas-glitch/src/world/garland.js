// Each string is supported by two cornices. Coordinates follow the actual
// cable segments, including between two lamp sockets.
export const spans=[-19,-11.8,1.4,5,17,22].map((z,j)=>{
 const y=6.36+(j%3)*1.17+(j===3?2.476:0)
 const skew=[2.137,-1.403,-2.716,3.116,.428,2.402][j]
 const ly=y+(j===2?.414:0),ry=y+[.1,.967,-.247,.482,.73,.017][j]
 const a=z-.5*skew,b=z+.5*skew,drop=[1.567,1.932,1.427,2.288,1.536,1.928][j]
 const spacing=j===2?.244:.351,n=Math.ceil(Math.hypot(24,ry-ly,skew)/spacing)
 return {a,b,skew,ly,ry,drop,spacing,n}
})
export function wire(j,x){
 const {a,skew,ly,ry,drop,n}=spans[j]
 const t=x/24+.5,i=Math.floor(t*n),f=t*n-i
 const sag=(1-f)*Math.sin(i*Math.PI/n)+f*Math.sin((i+1)*Math.PI/n)
 return [x,ly+t*(ry-ly)-drop*sag+.016,a+skew*t]
}
