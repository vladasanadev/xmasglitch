// Cover snow is independent of the world renderer. No scene or shadow passes
// run behind the artwork, and the cover stops completely as the game opens.
const el=document.getElementById('cover'),canvas=document.getElementById('flurry')
const ctx=canvas.getContext('2d'),motion=matchMedia('(prefers-reduced-motion: reduce)')
let at=0,id=0,w=0,h=0,items=[]
function resize(){
 const scale=Math.min(devicePixelRatio,1.5)
 w=innerWidth;h=innerHeight
 canvas.width=w*scale;canvas.height=h*scale;ctx.setTransform(scale,0,0,scale,0,0)
 items=Array.from({length:Math.min(230,Math.ceil(w*h/6800))},()=>({
  x:Math.random()*w,y:Math.random()*h,d:Math.random()**2,f:Math.random()*6.28
 }))
}
function draw(now){
 id=0
 const dt=Math.min(.05,(now-at)*.001)
 at=now;ctx.clearRect(0,0,w,h)
 if(el.hidden||document.hidden||motion.matches||document.body.classList.contains('reduced'))return
 const hot=document.body.dataset.world==='1'
 for(const p of items){
  p.f+=dt*(.35+.46*p.d)
  p.y=(p.y+dt*(hot?-1:1)*(8+p.d*25)+h)%h
  p.x=(p.x+dt*(4+6*p.d+Math.cos(p.f)*9)+w)%w
  ctx.globalAlpha=(.13+.15*Math.sin(p.f)**2)*(1.1-p.d*.54)
  ctx.fillStyle=hot?'#ff8c49':'#d8f7ff'
  ctx.beginPath();ctx.arc(p.x,p.y,.44+p.d*p.d*1.8,0,Math.PI*2);ctx.fill()
 }
 id=requestAnimationFrame(draw)
}
function wake(){if(!id)id=requestAnimationFrame(draw)}
resize();wake()
addEventListener('resize',resize);document.addEventListener('visibilitychange',wake)
motion.addEventListener('change',wake)
new MutationObserver(wake).observe(el,{attributes:true,attributeFilter:['hidden']})
new MutationObserver(wake).observe(document.body,{attributes:true,attributeFilter:['class']})
