import {BOTH,dist} from './math.js'
import {chimes} from './story.js'
import {HEIGHT,CROUCH,RADIUS,STEP} from './space.js'

// Search only when called. A point belongs to a floor and a reality.
// Projection onto the street alone would connect opposite sides of glass,
// treat a missing roof as pavement or ask Mei to walk on the river.
const GRID=.439
const turns=[[0,-1,1],[1,0,1],[-1,0,1],[0,1,1],[-1,1,Math.SQRT2],[1,1,Math.SQRT2],[1,-1,Math.SQRT2],[-1,-1,Math.SQRT2]]
const radius=RADIUS+.052
const slot=(x,z,w)=>((z+512)*1024+x+512)*2+w
class Queue {
 items=[]
 add(point){
  const a=this.items
  let n=a.length
  while(n){
   const i=(n-1)>>1
   if(a[i].priority<=point.priority)break
   a[n]=a[i];n=i
  }
  a[n]=point
 }
 next(){
  const a=this.items
  const first=a[0],last=a.pop()
  if(!a.length)return first
  let i=0
  for(;;){
   let k=i*2+1
   if(k>=a.length)break
   if(k+1<a.length&&a[k+1].priority<a[k].priority)k++
   if(a[k].priority>=last.priority)break
   a[i]=a[k];i=k
  }
  a[i]=last
  return first
 }
}

function foot(g,x,y,z,w,r=radius){
 const space=g.space
 const f=space.support(g,x,y+STEP,z,w,RADIUS)
 if(!f||f.top<y-STEP-.0005)return
 if(z< -44&&z> -73.49){
  // Leave room to turn at speed. Player collision forgives an overhang
  // by a boot but the guide should never rely on that forgiveness.
  for(const side of [-.571,.571])for(const front of [-.571,.571]){
   const ground=space.support(g,x+side,y+STEP,z+front,w,.017)
   if(!ground||ground.top<y-STEP-.0005)return
  }
 }
 let low=false
 const hit=space.block(g,x,f.top,z,HEIGHT,w,r)
 if(hit){
  if(hit.kind==='lowBeam')low=true
  else if(hit.top<=f.top+STEP+.001){
   if(space.block(g,x,f.top,z,HEIGHT,w,RADIUS))return
  }else return
 }
 return {y:f.top,low}
}
function destination(site){
 if(site.id.startsWith('stone'))return 2.438
 if(site.id==='left'||site.id==='right')return .558
 if(site.id==='launch')return .93
 if(site.id==='roofs'||site.id==='tower'||site.id==='choir')return 1.08
 return Math.min(site.radius*.775,1.88)
}
function canArrive(g,n,site,d){
 if(d>destination(site))return false
 if(site.id.startsWith('stone'))return true
 if(site.id==='safe'&&n.x<21.62)return false
 if(Math.abs(site.y-n.y-1)>1.835)return false
 const t=g.space.cast(g,n.x,n.y+1.38,n.z,site.x,site.y,site.z,.025,n.w)
 return (1-t)*d<Math.max(.86,site.radius*.358)
}
function trace(n){
 const path=[]
 for(;n;n=n.parent){
  const {x,y,z,w,low}=n
  path.push({x,y,z,w,low})
 }
 return path.reverse()
}

// The search has no effect on game time or movement. Its caller supplies
// an expansion budget each frame and can abandon it after a teleport.
export class Wayfinder{
 constructor(g,site){
  this.open=new Queue()
  this.seen=new Map()
  // The brass bells are present in both worlds. Only the score
  // specifies which version will sound the next correct note.
  this.site=site.id.startsWith('chime')?{...site,realm:chimes[Number(site.id.slice(-1))].world}:site
  this.start={x:g.x,y:g.y,z:g.z,w:g.world}
  this.scans=0;this.done=false;this.path=null
  this.offer(null,0,0,g.world,g.y,0,false)
 }
 offer(parent,i,j,w,y,cost,low){
  const id=slot(i,j,w),old=this.seen.get(id)
  if(old&&old.cost<=cost+.0001)return
  const x=this.start.x+i*GRID,z=this.start.z+j*GRID
  const d=Math.hypot(x-this.site.x,z-this.site.z)
  const priority=cost+d*1.18+.056*Math.abs(y-this.site.y+1)
  const n={id,parent,i,j,x,y,z,d,w,cost,low,priority}
  this.seen.set(id,n);this.open.add(n)
 }
 advance(g,budget=84){
  if(this.done)return this.path
  const site=this.site
  for(let k=0;k<budget;k++){
   const node=this.open.next()
   if(!node||this.scans>24000){this.done=true;return null}
   if(this.seen.get(node.id)!==node)continue
   this.scans++
   const {i,j,x,y,z,w,low,cost,d}=node
   if((site.realm===BOTH||site.realm===w)&&canArrive(g,node,site,d)){
    this.path=trace(node);this.done=true;return this.path
   }
   // A shift needs space for the actor and a real landing. Avoid extra
   // switches unless they shorten a detour or the goal requires one.
   const rev=1-w
   if(!g.ending&&!low&&!this.seen.has(slot(i,j,rev))&&!g.space.block(g,x,y,z,HEIGHT,rev,radius)){
    const alt=foot(g,x,y,z,rev)
    if(alt&&!alt.low)this.offer(node,i,j,rev,alt.y,cost+3.34,false)
   }
   for(const [di,dj,stride]of turns){
    const next=cost+stride*GRID
    const a=i+di,b=j+dj
    const known=this.seen.get(slot(a,b,w))
    if(known&&known.cost<=next+.0001)continue
    const u=x+di*GRID,v=z+dj*GRID
    if(Math.abs(u)>37||v>43||v< -338||Math.abs(a)>390||Math.abs(b)>390)continue
    // Half steps catch ledges, diagonal corners and the narrow treads of
    // the east stair. A small berth keeps a trailing shoulder off a wall.
    const half=foot(g,(x+u)*.5,y,(z+v)*.5,w,cost<.625?RADIUS:radius)
    if(!half)continue
    const floor=foot(g,u,half.y,v,w)
    if(!floor)continue
    const lower=floor.low||half.low
    if(lower&&g.space.block(g,u,floor.y,v,CROUCH,w,radius))continue
    const corner=node.parent&&(i-node.parent.i!==di||j-node.parent.j!==dj)?.079:0
    this.offer(node,a,b,w,floor.y,next+corner+(lower?.093:0),lower)
   }
  }
  return null
 }
}

// A shortcut is legal only if a grounded player could walk it. In
// particular a diagonal past a post or through a window is never an offer.
export function clearLeg(g,a,b){
 const count=Math.max(1,Math.ceil(dist(a,b)/.178))
 let y=a.y
 for(let k=1;k<=count;k++){
  const x=a.x+(b.x-a.x)*k/count,z=a.z+(b.z-a.z)*k/count
  const stand=foot(g,x,y,z,g.world,k<2?RADIUS:radius-.012)
  if(!stand)return false
  y=stand.y
 }
 return Math.abs(b.y-y)<.22
}

export class FlightPlan{
 reset(){
  this.path=null;this.solver=null;this.nextTry=0;this.key=''
 }
 request(g,site){
  this.key=site.id+'/'+g.world+'/'+Number(!!g.flags.gate)
  this.solver=new Wayfinder(g,site)
  this.path=null;this.nextTry=g.age+.58
 }
 update(g,site){
  if(!site||site.id==='arrival'||g.z< -74&&g.z> -205&&!g.aboard||g.ride>0&&g.aboard){
   this.reset();return null
  }
  if(this.key!==site.id+'/'+g.world+'/'+Number(!!g.flags.gate)||!this.path&&g.age>=this.nextTry&&!this.solver){
   this.request(g,site)
  }
  if(this.solver){
   this.path=this.solver.advance(g)
   if(this.solver.done){
    this.solver=null
    this.nextTry=g.age+.68
   }
   if(!this.path)return null
  }
  if(!this.path)return null
  const points=this.path
  let near=0,d=Infinity,last=points.length-1
  for(let i=0;i<points.length;i++){
   const p=points[i]
   if(p.w!==g.world){last=i-1;break}
   const delta=dist(g,p)
   if(delta<d&&Math.abs(g.y-p.y)<1.4){d=delta;near=i}
  }
  if(g.ground&&(d>1.138&&near<last||d>2.25&&near===last)){
   this.request(g,site);return null
  }
  const range=g.speed>4.6?4.377:3.276
  let lead=near
  let crawl=false
  for(let i=near+1;i<=last;i++){
   const goal=points[i]
   if(dist(g,goal)>range)break
   if(!clearLeg(g,g,goal))break
   lead=i
   crawl=crawl||goal.low
  }
  if(lead===near&&near<last&&d<.631)lead++
  const p=points[lead],end=lead===last,shift=end&&last<points.length-1
  const after=points[Math.min(lead+2,last)]
  const heading=end?Math.atan2(site.x-p.x,site.z-p.z):Math.atan2(after.x-p.x,after.z-p.z)
  let left=dist(g,p)
  for(let i=lead+1;i<points.length;i++)left+=dist(points[i-1],points[i])
  return {x:p.x,y:p.y,z:p.z,heading,shift,end,low:p.low||crawl,realm:shift?1-g.world:g.world,distance:left}
 }
}
