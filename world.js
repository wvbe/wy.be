const canvas = document.querySelector('canvas'), ctx = canvas.getContext('2d')
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
let w,h,x,y,tx,ty,scale
function resize(){
  w=innerWidth; h=innerHeight
  const ratio=Math.min(devicePixelRatio,2)
  canvas.width=w*ratio; canvas.height=h*ratio
  ctx.scale(ratio,ratio)
  scale=Math.max(2,Math.floor(Math.min(h/132,w/72)))
  x=tx=w/2; y=ty=h*.705
}
onresize=resize
resize()
const ink='#10231f', mint='#00df8c'
function box(x,y,w,h,color){
  ctx.fillStyle=color
  ctx.fillRect(Math.round(x),Math.round(y),w,h)
}
function polygon(color,...points){
  ctx.fillStyle=color
  ctx.beginPath()
  for(let i=0;i<points.length;i+=2) ctx.lineTo(points[i],points[i+1])
  ctx.fill()
}
function world(t){
  box(0,0,w,h,'#fafffc')
  const horizon=h*.41
  ctx.strokeStyle='#c1e6d9'
  ctx.beginPath()
  for(let i=-40;i<=40;i++){
    ctx.moveTo(w/2,horizon)
    ctx.lineTo(w/2+i*h*.23,h)
  }
  for(let i=1;i<=16;i++){
    const row=horizon+(h-horizon)*3/(i+2)
    ctx.moveTo(0,row); ctx.lineTo(w,row)
  }
  ctx.stroke()
  const fog=ctx.createLinearGradient(0,horizon,0,h*.95)
  fog.addColorStop(0,'#fafffc');fog.addColorStop(.21,'#fafffcfa');fog.addColorStop(1,'#fafffc00')
  box(0,horizon-1,w,h,fog)
  for(let i=1;i<76;i++){
    const u=(i*.618034)%1,v=(i*i*.117)% .8+.1
    if(Math.abs(u-.5)<.29 && v<.73)continue
    const a=u*w,b=v*h+6*Math.sin(i+t)
    box(a,b,3,3,'#60e4b7')
    if(i%5===0){box(a-4,b,11,3,'#60e4b7');box(a,b-4,3,11,'#60e4b7')}
  }
  for(const [u,v,size] of [[.135,.49,5],[.23,.18,2],[.86,.39,4],[.79,.65,2],[.925,.58,1],[.28,.72,1]]){
    const a=w*u,b=h*v+Math.sin(t+u*12)*9,r=Math.min(w,h)*size*.009
    polygon('#a0ffda',a-r,b,a,b-r*.5,a+r,b,a,b+r*.5)
    polygon('#38f2ad',a-r,b,a,b+r*.5,a,b+r*1.6,a-r,b+r*1.1)
    polygon('#00cf88',a,b+r*.5,a+r,b,a+r,b+r*1.1,a,b+r*1.6)
  }
  const glyphs=['1100011/1100011/1100011/1101011/1111111/1111111/0110110','110011/110011/110011/011110/001100/001100/001100','111110/110011/110011/111110/110011/110011/111110','111111/110000/110000/111110/110000/110000/111111','00/00/00/00/00/11/11']
  const s=Math.floor(Math.min(w/43,h/49))
  for(const shadow of [1,0]){
    let left=w/2-15.5*s
    for(const glyph of glyphs){
      const rows=glyph.split('/')
      rows.forEach((row,j)=>[...row].forEach((value,i)=>{
        if(value==='1')box(left+i*s,h*.24+j*s+shadow*s*.5,s,s,shadow?'#94fbd2':glyph===glyphs[4]?mint:ink)
      }))
      left+=(rows[0].length+1)*s
    }
  }
}
let outfit=0, facing=1, stride=0, last=0
function avatar(t,moving){
  const skin='#ffc696', shade='#df906c', hair='#a47b46', pants='#485264'
  const shirt=['#202734','#f7f1df','#3268e2'][outfit]
  const trim=['#394355','#c6bdab','#2049a8'][outfit]
  ctx.save()
  ctx.translate(Math.round(x),Math.round(y))
  ctx.scale(scale*facing,scale)
  box(-8,-1,16,2,'#163e3522');box(-6,-2,12,4,'#163e3518')
  const step=moving?Math.sin(stride):0
  for(const side of [-1,1]){
    const foot=Math.round(step*side*1.5),lift=Math.round(Math.max(0,side*Math.cos(stride))*2)*Number(moving)
    for(let i=0;i<10;i++){
      const a=side*2-2+Math.round(foot*i/10)
      box(a,-12+i-lift,4,2,ink);box(a+1,-12+i-lift,2,1,pants)
    }
    const a=side*2-2+foot
    box(a,-3-lift,4,3,ink);box(a,-2-lift,5,2,ink);box(a+1,-2-lift,3,1,'white')
  }
  ctx.translate(0,moving?-Math.round(Math.abs(step)):Number(Math.sin(t*2)>.8))
  box(-5,-22,10,11,ink);box(-4,-21,8,9,shirt);box(-4,-13,8,1,trim)
  for(const side of [-1,1]){
    const a=side*5-2
    box(a,-21,4,9,ink)
    box(a+1,-20,2,7,skin)
    box(a+1,-20,2,outfit===1?3:6,trim)
  }
  if(!outfit){
    box(-5,-23,10,2,trim)
    box(-2,-20,1,3,'white');box(2,-20,1,3,'white')
    box(-3,-15,6,2,trim)
  }else box(-1,-21,3,1,shade)
  box(-5,-30,10,8,ink);box(-3,-23,7,2,ink)
  box(-4,-29,8,6,hair);box(-3,-28,7,5,skin);box(-2,-23,5,1,shade)
  box(-4,-28,2,3,hair);box(-4,-25,1,2,skin)
  for(const a of [0,3])box(a,-26,1,t%5>4.86?1:2,ink)
  box(1,-23,2,1,'#a95847')
  if(outfit===1){
    box(-4,-32,8,4,ink);box(-3,-31,6,3,'#ff9348')
    box(-5,-30,10,3,ink);box(-4,-29,8,1,'#ef652f')
  }else{
    box(-4,-32,8,4,ink);box(-3,-31,6,2,outfit?'#f0cb78':'#303a47')
    box(outfit?-7:-2,-29,9,2,ink)
    box(1,-31,1,2,mint)
    if(outfit)box(-3,-28,6,1,hair)
  }
  ctx.restore()
}
const keys=new Set()
onkeydown=e=>{
  if(e.code==='Space' && e.target===document.body){e.preventDefault();if(!e.repeat)change()}
  keys.add(e.key.toLowerCase())
}
onkeyup=e=>keys.delete(e.key.toLowerCase())
onblur=()=>keys.clear()
function change(){outfit=(outfit+1)%3}
document.querySelector('button').onclick=change
if(matchMedia('(pointer:coarse)').matches)document.querySelector('footer span').textContent='Tap to move'
canvas.onpointerdown=e=>{tx=e.clientX;ty=e.clientY+scale*10}
function frame(now){
  const dt=Math.min(.05,(now-last)/1000),t=reduced?0:now/1000
  last=now
  const down=(a,b)=>Number(keys.has(a)||keys.has(b))
  const dx=down('d','arrowright')-down('a','arrowleft'),dy=down('s','arrowdown')-down('w','arrowup')
  if(dx||dy){tx=x+dx*50;ty=y+dy*50}
  tx=Math.max(scale*8,Math.min(w-scale*8,tx))
  ty=Math.max(h*.425+scale*32,Math.min(h-86,ty))
  const distance=Math.hypot(tx-x,ty-y),amount=Math.min(distance,dt*scale*40)
  if(distance){
    if(Math.abs(tx-x)>1)facing=Math.sign(tx-x)
    x+=(tx-x)*amount/distance;y+=(ty-y)*amount/distance
    stride+=amount/(scale*3)
  }
  if(dx||dy){tx=x;ty=y}
  world(t)
  avatar(t,amount>.01)
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
