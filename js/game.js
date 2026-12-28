'use strict'
const find = selector => document.querySelector(selector)
const canvas = find('canvas')
const ctx = canvas.getContext('2d')
const panel = find('header')
const rates = [.28,.56,.85]
const stones = [[850,70],[1135,140],[1420,65],[1705,145],[1990,210]]
const game = window.__umbral = {
  started:false, playerX:0, playerY:0, layers:rates.length,
  goalTotal:stones.length, goalCollected:0, consoleErrors:0, start
}
const logError = console.error.bind(console)
console.error = (...args) => { game.consoleErrors++; logError(...args) }
window.addEventListener('error',()=>game.consoleErrors++)

let mode='title', speed=0, vy=0, grace=.1, buffer=0, time=0
const held = new Map()
const taken = new Set()
function start(){
  if(mode==='won' || mode==='playing') return
  mode='playing'
  game.started=true
  panel.hidden=true
  find('nav').hidden=find('output').hidden=false
  progress()
}
function progress(){
  game.goalCollected=taken.size
  find('output').textContent='◐　 Ink moons　'+taken.size+' / '+stones.length
}
function stop(state){
  held.clear()
  mode=state
  panel.hidden=false
  panel.className="finished"
  find('nav').hidden=true
  find('h1').textContent=state==='won'?'Dawn':'Still'
  find('small').textContent=state==='won'?'Five moons gathered':'Journey paused'
  find('header button').textContent=state==='won'?'Play again':'Resume'
}
function press(id,action){
  if(mode==='won') return location.reload()
  if(mode==='playing' && action==='pause') return stop('paused')
  start()
  held.set(id,action)
  if(action==='jump') buffer=.12
}
const keys={ArrowLeft:'left',ArrowRight:'right',Space:'jump',ArrowUp:'jump',KeyP:'pause',Escape:'pause'}
onkeydown=e=>{
  if(e.metaKey||e.ctrlKey||e.altKey||(!keys[e.code] && mode!=='title' && e.code!=='Enter')) return
  e.preventDefault()
  if(!e.repeat) press(e.code,keys[e.code])
}
onkeyup=e=>held.delete(e.code)
onpointerdown=e=>{
  e.target.setPointerCapture(e.pointerId)
  press(e.pointerId,e.target.id)
}
onpointerup=onpointercancel=e=>held.delete(e.pointerId)
onblur=()=>{if(mode==='playing') stop('paused')}
document.onvisibilitychange=()=>{if(document.hidden) window.onblur()}
oncontextmenu=e=>e.preventDefault()

function step(dt){
  if(mode!=='playing') return
  time+=dt
  const actions=[...held.values()]
  const target=280*(actions.includes('right')-actions.includes('left'))
  speed+=Math.max(-32,Math.min(32,target-speed))
  game.playerX=Math.max(-90,Math.min(2170,game.playerX+speed*dt))
  if(buffer>0 && grace>0){vy=740; buffer=grace=0}
  grace-=dt
  buffer-=dt
  vy-=1650*dt
  const x=game.playerX
  let floor=0
  for(const [cx,h] of stones){
    if(Math.abs(cx-x)<91 && game.playerY>=h) floor=Math.max(h,floor)
  }
  game.playerY+=vy*dt
  if(game.playerY<=floor){game.playerY=floor;vy=0;grace=.1}
  stones.forEach(([cx,h],i)=>{
    if(!taken.has(i) && Math.hypot(x-cx,game.playerY-h-14)<46){
      taken.add(i)
      progress()
      if(taken.size===stones.length) stop('won')
    }
  })
}

// Paint the grove once, in world coordinates.
let seed=741
function random(){seed=seed*16807%2147483647;return seed/2147483647}
function surface(w,h){
  const image=document.createElement('canvas')
  image.width=w
  image.height=h
  return image.getContext('2d')
}
function oval(c,x,y,w,h,angle=0){
  c.beginPath()
  c.ellipse(x,y,w,h,angle,0,Math.PI*2)
  c.fill()
}
function spray(c,x,y,size){
  c.save()
  c.translate(x,y)
  c.scale(size,size)
  c.rotate(random()*1.6-.8)
  for(let i=0;i<14;i++){
    c.rotate(random()*.28)
    const length=20+random()*74
    c.beginPath()
    c.moveTo(0,0)
    c.quadraticCurveTo(length*.6,-12,length,16)
    c.quadraticCurveTo(length*.52,-2,0,0)
    c.fill()
  }
  c.restore()
}
const grove=rates.map((rate,i)=>{
  const c=surface(4200,800)
  const ink=['#aaa','#555','#111'][i]
  c.fillStyle=ink
  for(let base=150+i*85;base<4200;base+=70+random()*100){
    for(let n=0;n<5;n++){
      c.save()
      c.translate(base+random()*60,640)
      c.rotate((random()-.5)*.46)
      const w=4+random()*(6+i*6)
      for(let y=0;y>-780;){
        const h=56+random()*94
        c.globalAlpha=.72+random()*.28
        for(let j=0;j<4;j++){
          c.globalAlpha=j===0?.87:.12
          c.beginPath()
          c.moveTo(-w/2-random()*3,y)
          c.quadraticCurveTo(-w*.32-random()*4,y-h/2,-w/2,y-h+2)
          c.lineTo(w/2+random()*3,y-h+1)
          c.quadraticCurveTo(w*.3,y-h/2,w/2+random()*3,y)
          c.fill()
        }
        c.globalAlpha=1
        oval(c,0,y-3,w*.74,2,.06)
        c.fillStyle='#ffffff55'
        oval(c,0,y-6,w*.56,1,.06)
        oval(c,-w*.28,y-h*.5,random()*2,h*.42)
        c.fillStyle=ink
        if(random()<.24 || y<-420) spray(c,0,y,.35+random())
        if(y===0) spray(c,0,y,-.8)
        y-=h
      }
      c.restore()
    }
    for(let j=0;j<42;j++) spray(c,base+random()*160,random()*200,random()+.55)
  }
  return c.canvas
})
const paper=surface(384,384)
for(let i=0;i<90000;i++){
  paper.fillStyle=random()<.5?'#0000000b':'#ffffff0c'
  paper.fillRect(random()*384,random()*384,random()*2,1)
}
const grain=ctx.createPattern(paper.canvas,'repeat')
let width
onresize=()=>{
  width=Math.max(320,800*innerWidth/innerHeight)
  const scale=Math.min(2,devicePixelRatio*innerWidth/width)
  canvas.width=width*scale
  canvas.height=800*scale
  ctx.setTransform(canvas.width/width,0,0,canvas.height/800,0,0)
}
window.onresize()
function render(){
  const x=game.playerX
  const origin=width*.265
  ctx.fillStyle='#fafafa'
  ctx.fillRect(0,0,width,800)
  grove.forEach((image,i)=>{
    ctx.drawImage(image,width*(.47+i*.046)+Math.max(0,95-width*.12)-150-i*85-x*rates[i],0)
  })
  const mist=ctx.createLinearGradient(0,200,0,680)
  mist.addColorStop(0,'#fafafa00')
  mist.addColorStop(.8,'#fafafae8')
  mist.addColorStop(1,'#fafafa')
  ctx.fillStyle=mist
  ctx.fillRect(0,0,width,800)
  ctx.save()
  ctx.translate(origin-x,640)
  ctx.fillStyle='#11111133'
  oval(ctx,x,1,45,2)
  seed=42
  for(let j=0;j<900;j++) oval(ctx,random()*2800,random()**4*35,random()*12,random()*1.4)
  stones.forEach(([cx,h],i)=>{
    ctx.fillStyle='#222'
    for(let j=0;j<60;j++) oval(ctx,cx+random()*142-71,-h+random()*9,random()*18,random()*4)
    if(taken.has(i)) return
    const y=-h-40+4*Math.sin(time*3+i)
    ctx.fillStyle='white'
    oval(ctx,cx,y,16,16)
    ctx.fillStyle='#111'
    oval(ctx,cx,y,13,13)
    ctx.fillStyle='white'
    oval(ctx,cx+4,y-2,10,11)
  })
  ctx.translate(x,-game.playerY)
  ctx.scale(speed<0?-1:1,1)
  ctx.fillStyle='#090909'
  const stride=vy? .6 : Math.sin(time*16)*speed/420
  for(const sign of [-1,1]) oval(ctx,sign*3,-7,2,8,sign*stride)
  oval(ctx,0,-20,7,13,.12)
  oval(ctx,2,-34,5,6)
  ctx.beginPath()
  ctx.moveTo(-14,-35)
  ctx.lineTo(2,-44)
  ctx.lineTo(17,-35)
  ctx.fill()
  oval(ctx,-12,-26,14,1.7,Math.sin(time*5)*.14)
  ctx.restore()
  for(let j=0;j<35;j++){
    const px=width*.39+(j*131+Math.sin(time+j)*32)%width
    oval(ctx,px,(j*73+time*26)%625,6,1.4,j+time)
  }
  ctx.fillStyle=grain
  ctx.fillRect(0,0,width,800)
}
let last=performance.now(), debt=0
function frame(now){
  debt+=Math.min(.1,(now-last)/1000)
  last=now
  while(debt>=1/120){step(1/120);debt-=1/120}
  render()
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
