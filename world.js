const canvas = document.querySelector('canvas'), ctx = canvas.getContext('2d')
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
let w,h,x,y,tx,ty,scale,camX=0,camY=0,panTime=0
function resize(){
  const firstView=x===undefined || (x===w/2 && y===h*.81 && x===tx && y===ty)
  w=innerWidth; h=innerHeight
  const ratio=Math.min(devicePixelRatio,2)
  canvas.width=w*ratio; canvas.height=h*ratio
  ctx.scale(ratio,ratio)
  scale=Math.max(2,Math.floor(Math.min(h/155,w/72)))
  if(firstView){
    x=tx=w/2; y=ty=h*.81
  }else{
    camX=x-w/2; camY=y-h/2-16*scale
  }
}
onresize=resize
resize()
const ink='#10231f'
function box(x,y,w,h,color){
  ctx.fillStyle=color
  ctx.fillRect(Math.round(x),Math.round(y),w,h)
}
const slope=1/Math.sqrt(3)
// Each patch owns a repeatable sequence, even after it leaves the viewport.
function patchRandom(i,j){
  let seed=Math.imul(i,374761393)^Math.imul(j,668265263)^1234567
  return ()=>{
    seed^=seed<<13
    seed^=seed>>>17
    seed^=seed<<5
    return (seed>>>0)/4294967296
  }
}
const palette={
  p:'#ff86a2',v:'#8954d1',g:'#468d51',l:'#d2ed77',d:'#37764c',w:'#fffde1',y:'#ffcb42',
  r:'#f45b43',s:'#748989',h:'#becbb0',b:'#80462b',a:'#efad55',k:'#333d46'
}
const flowers=[
  ['.w.','wyw','.w.','gg.'],
  ['p.p','ppp','.r.','.g.','lg.','.d.'],
  ['.v.','vvv','.v.','vvv','.g.','.gl','.d.'],
  ['.yy.','yaay','.yy.','.g..','lgd.']
]
const rocks=[
  ['...hhhh..','..hhsshh.','.hhsssss.','hsssssssk','ssssskskk','.kkkkkkk.'],
  ['..hhhhh...','.hhssssh..','sssssssssk','.kkkkkkkk.'],
  ['..hh..','.hhss.','.hsss.','hhsssk','hssssk','ssskkk'],
  ['.hh...hh..','hss..hhss.','ssk.hssssk','.....kkkk.'],
  ['....hh.....','...hhshh...','..hssshhs..','.hhsskssss.','hsssksssssk','sssksssskkk','.kkkkkkkkk.'],
  ['..lllgg..','.lgghhgg.','gggsssshg','hglsssssk','ssssskskk','.kkkkkkk.']
]
const mushrooms=[
  ['...rrr...','.rrwwrrr.','rrrwwrrwr','rwrrrrrwr','.bbbbbbb.','...wwh...','...wwh...'],
  ['..aa..','.ayaa.','aaaabb','bbbbbb','..wh..','..wh..','..wh..'],
  ['.....bbb..','....abbbb.','.bb.bbbbbb','abbb..wh..','bbbb..wh..','.wh...wh..']
]
const bone=['......ww.','......www','.....wwhh','....wwh..','ww.wwh...','wwwwh....','.wwh.....','.wwh.....']
const skull=['..wwww..','.wwwwww.','wwwwwwwh','wkkwwkkh','wkkwwkkh','.wwkkwh.','..whwh..']
function artifact(rand,keepCommon){
  const roll=rand()
  if(roll<.001)return skull
  if(roll<.006)return bone
  if(!keepCommon || roll>=.32)return null
  const group=roll<.11?mushrooms:rocks
  return group[Math.floor(rand()*group.length)]
}
function sprite(rows,x,y,colors=palette){
  rows.forEach((row,j)=>{
    for(let i=0;i<row.length;i++){
      const color=colors[row[i]]
      if(color)box(x+i,y+j-rows.length,1,1,color)
    }
  })
}
// Short blades, leaning tufts and low clumps in sun and shade.
const grasses=[
  ['..t..','t.g.t','.ggg.'],
  ['...t','..t.','.gg.'],
  ['t...','.g.t','.gg.'],
  ['.t..t.','ggttgg','.gggg.'],
  ['.t..','tg.t','.gg.'],
  ['..t','tg.']
]
const grassColors=[
  {t:'#bde978',g:'#71ba54'},
  {t:'#9ddd63',g:'#5caf54'},
  {t:'#c8ed80',g:'#9bd559'},
  {t:'#81cc63',g:'#65b75d'}
]
function meadow(){
  const p=Math.max(2,Math.round(scale*.65))
  const left=Math.round(camX/p),top=Math.round(camY/p)
  ctx.save()
  ctx.scale(p,p)
  ctx.translate(-left,-top)
  box(left,top,Math.ceil(w/p),Math.ceil(h/p),'#91d464')
  const patches=[]
  for(let j=Math.floor(top/36)-1;j<=Math.ceil((top+h/p)/36);j++){
    for(let i=Math.floor(left/64)-1;i<=Math.ceil((left+w/p)/64);i++){
      const rand=patchRandom(i,j)
      const a=i*64,b=j*36
      // Separate texture and thinning from the original placement sequence.
      const texture=patchRandom(i+237,j-921)
      patches.push({a,b,rand,texture,keepCommon:texture()<.4,keepFlowers:texture()<.4})
      for(let n=0;n<6;n++){
        const u=a+rand()*64,v=b+rand()*36
        const color=rand()<.5?(texture()<.5?'#82ca60':'#88cf67'):(texture()<.5?'#a1db68':'#98d962')
        const span=7+texture()*14
        const lean=texture()*2-1
        for(let r=-4;r<=4;r++){
          const width=Math.round(span*(1-Math.abs(r)*.19)+texture()*3)
          box(u-width+lean*r,v+r*2,width*2,2,color)
        }
      }
    }
  }
  // Leave the lettering and portal area clear of scenery.
  const clear=(u,v)=>u*p<w*.96 && u*p>w*.04-16*p && v*p>h*.12 && v*p<h*.59+8*p
  for(const {a,b,rand,texture,keepCommon,keepFlowers} of patches){
    const density=.18+texture()*.32
    for(let n=0;n<19;n++){
      const u=a+rand()*64,v=b+rand()*36
      const colors=grassColors[Math.floor(rand()*grassColors.length)]
      if(texture()<density){
        const blades=grasses[Math.floor(texture()*grasses.length)]
        sprite(blades,u,v,colors)
      }else{
        box(u,v,1+Math.floor(texture()*3),1,texture()<.5?colors.g:colors.t)
      }
    }
    if(rand()<.48){
      const u=a+rand()*44,v=b+rand()*25
      const flower=flowers[Math.floor(rand()*flowers.length)]
      for(let n=0;n<3;n++){
        const fx=u+n*6+rand()*2,fy=v+rand()*7
        if(keepFlowers && !clear(fx,fy))sprite(flower,fx,fy)
      }
    }
    const item=artifact(rand,keepCommon)
    if(item){
      const u=Math.round(a+rand()*46),v=Math.round(b+rand()*23)
      if(clear(u,v))continue
      box(u-2,v-1,14,2,'#62ae51')
      box(u,v+1,10,1,'#62ae51')
      sprite(item,u,v)
    }
  }
  ctx.restore()
}
const letters={
  W:'1100011/1100011/1100011/1101011/1111111/1111111/0110110',
  Y:'110011/110011/110011/011110/001100/001100/001100',
  B:'111110/110011/110011/111110/110011/110011/111110',
  E:'111111/110000/110000/111110/110000/110000/111111',
  M:'1100011/1110111/1111111/1101011/1100011/1100011/1100011',
  I:'1111/0110/0110/0110/0110/0110/1111',
  N:'110011/111011/111011/111111/110111/110111/110011',
  O:'011110/110011/110011/110011/110011/110011/011110',
  ' ':'000'
}
const title=[...'WYBE MINNEBO'].map(c=>letters[c].split('/'))
const units=title.reduce((n,rows)=>n+rows[0].length+1,-1)
// Each number encodes one five-pixel row, from left to right.
const smallLetters={
  I:[31,4,4,4,4,4,31],A:[14,17,17,31,17,17,17],
  a:[0,0,14,1,15,17,15],b:[16,16,30,17,17,17,30],
  c:[0,0,15,16,16,16,15],d:[1,1,15,17,17,17,15],
  e:[0,0,14,17,31,16,14],h:[16,16,30,17,17,17,17],
  i:[4,0,12,4,4,4,14],n:[0,0,30,17,17,17,17],
  o:[0,0,14,17,17,17,14],r:[0,0,22,25,16,16,16],
  s:[0,0,15,16,14,1,30],t:[8,8,30,8,8,9,6],
  u:[0,0,17,17,17,17,15],v:[0,0,17,17,17,10,4],
  w:[0,0,17,17,21,21,10]
}
function subtitle(top){
  const lines=w<600?['I used to write code','but now I have AI']:['I used to write code but now I have AI']
  const size=Math.max(1,Math.floor(Math.min(w*.9/(6*lines[0].length),h/175,3)))
  lines.forEach((line,n)=>{
    const start=Math.round((w-(line.length*6-1)*size)/2)
    for(let i=0;i<line.length;i++){
      if(line[i]===' ')continue
      smallLetters[line[i]].forEach((bits,row)=>{
        for(let col=0;col<5;col++){
          if(bits & (16>>col))box(start+(i*6+col)*size,top+(row+10*n)*size,size,size,ink)
        }
      })
    }
  })
}
const icons=[
  ['...k..k....','..k...k.k..','.k...k...k.','k....k....k','.k...k...k.','..k.k...k..','...kk..k...'],
  ['....kkk....','kkkkkkkkkkk','kakkaaakkkk','kkkakkkakkk','kkkakkkakkk','kkkakkkakkk','kkkkaaakkkk','kkkkkkkkkkk'],
  ['...kkkkk...','...k...k...','kkkkkkkkkkk','kkkkkkkkkkk','aaaakkkaaaa','kkkkkkkkkkk','kkkkkkkkkkk','kkkkkkkkkkk']
]
const links=[...document.querySelectorAll('nav a')]
let falling=null, aimed=null
function portals(){
  const p=Math.min(w/104,h/54,scale*1.35)
  return links.map((link,i)=>({link,i,p,x:w/2+(i-1)*Math.min(w*.29,scale*45),y:h*.525}))
}
function drawPortal({x,y,p,i}){
  ctx.save()
  ctx.translate(Math.round(x),Math.round(y))
  ctx.scale(p,p)
  const rect=(a,b,c,d,color)=>{
    ctx.fillStyle=color
    ctx.fillRect(a,b,c,d)
  }
  ctx.save()
  ctx.translate(0,-2)
  ctx.scale(.68,.68)
  rect(-2,-14,4,12,'#603b28')
  rect(-1,-14,1,12,'#cb823d')
  rect(-11,-22,22,14,'#553425')
  rect(-10,-21,20,12,'#b76732')
  rect(-10,-21,20,10,palette.a)
  rect(-10,-21,20,1,'#ffde87')
  for(const a of [-9,8])rect(a,-16,1,1,'#754326')
  sprite(icons[i],-5,-12)
  ctx.restore()
  for(const [offset,width,depth,color] of [[0,14,5,'#5aa14a'],[0,13,4,'#74452c'],[1,12,3,'#392933'],[2,11,2,'#14151e']]){
    for(let row=-depth;row<=depth;row++){
      const radius=width-Math.floor(6*(row/depth)**2)
      rect(-radius,offset+row,2*radius,1.05,color)
    }
  }
  ctx.restore()
}
function world(){
  meadow()
  ctx.save()
  ctx.translate(-Math.round(camX),-Math.round(camY))
  const s=Math.min(w*.87/units,h*.011)
  for(const shadow of [1,0]){
    let left=w/2-units*s/2
    for(const rows of title){
      rows.forEach((row,j)=>[...row].forEach((value,i)=>{
        if(value==='1')box(left+i*s,h*.14+j*s+shadow*s*.55,Math.ceil(s),Math.ceil(s),shadow?'#347445':'#fffde5')
      }))
      left+=(rows[0].length+1)*s
    }
  }
  subtitle(h*.14+7*s+Math.min(26,h*.035))
  portals().forEach(drawPortal)
  ctx.restore()
}
function enter(hole){
  if(falling)return
  takeControl()
  aimed=hole.link
  tx=hole.x
  ty=hole.y
}
links.forEach((link,i)=>link.onclick=e=>{
  if(e.metaKey||e.ctrlKey||e.shiftKey)return
  e.preventDefault()
  enter(portals()[i])
})
function drawFall(t,dt){
  const {hole,fromX,fromY}=falling
  falling.time+=dt
  const progress=Math.min(1,falling.time/.7)
  const settle=Math.min(1,progress*3)
  const cx=hole.x-camX,cy=hole.y-camY
  ctx.save()
  ctx.beginPath()
  ctx.rect(0,0,w,cy+hole.p*3)
  ctx.clip()
  avatar(t,false,false,cx+(fromX-hole.x)*(1-settle),
    cy+(fromY-hole.y)*(1-settle)+scale*(42*progress**2-5*Math.sin(Math.PI*progress)))
  ctx.restore()
  if(falling.time<.82)requestAnimationFrame(frame)
  else location.assign(hole.link.href)
}
let facing=1, stride=0, last=0
let jumpTime=0
const jumpDuration=.6
function avatar(t,moving,running,x,y){
  const skin='#ffc696', shade='#df906c', hair='#a47b46', pants='#804e30'
  const shirt='#3378cb', trim='#215397'
  ctx.save()
  ctx.translate(Math.round(x),Math.round(y))
  ctx.scale(scale*facing,scale)
  if(!falling){
    box(-8,-1,16,2,'#163e3522')
    box(-6,-2,12,4,'#163e3518')
  }
  const phase=jumpTime/jumpDuration
  const airborne=jumpTime>0
  ctx.translate(0,-Math.round(4*phase*(1-phase)*19))
  const step=airborne ? .9 : moving?Math.sin(stride):0
  for(const side of [-1,1]){
    const foot=Math.round(step*side*(running?2:1.5)),lift=airborne?(side===1?4:1):moving?Math.round(Math.max(0,side*Math.cos(stride))*(running?4:2)):0
    for(let i=0;i<10;i++){
      const a=side*2-2+Math.round(foot*i/10)
      box(a,-12+i-lift,4,2,ink);box(a+1,-12+i-lift,2,1,pants)
    }
    const a=side*2-2+foot
    box(a,-3-lift,4,3,ink);box(a,-2-lift,5,2,ink);box(a+1,-2-lift,3,1,'#414449')
  }
  ctx.translate(0,moving?-Math.round(Math.abs(step)):Number(Math.sin(t*2)>.8))
  box(-5,-22,10,11,ink);box(-4,-21,8,9,shirt);box(-4,-13,8,1,trim)
  for(const side of [-1,1]){
    const a=side*5-2
    box(a,-21,4,9,ink)
    box(a+1,-20,2,7,skin)
    box(a+1,-20,2,6,trim)
    box(a+1,-20,1,5,shirt)
  }
  box(-5,-30,10,8,ink);box(-3,-23,7,2,ink)
  box(-4,-29,8,6,hair);box(-3,-28,7,5,skin);box(-2,-23,5,1,shade)
  box(-4,-28,2,3,hair);box(-4,-25,1,2,skin)
  for(const a of [0,3])box(a,-26,1,t%5>4.86?1:2,ink)
  box(1,-23,2,1,'#a95847')
  // Close-fitting watch cap with a ribbed, folded brim.
  box(-3,-33,6,1,ink)
  box(-4,-32,8,2,ink)
  box(-3,-32,6,2,'#2059ad')
  box(-2,-32,3,1,'#408bed')
  box(-5,-31,10,4,ink)
  box(-4,-30,8,2,'#246bdd')
  for(let i=-4;i<4;i+=2)box(i,-30,1,2,'#499bff')
  ctx.restore()
}
const keys=new Set()
let wandering=false, idleDelay=2
function takeControl(){
  if(wandering){tx=x;ty=y}
  wandering=false
  idleDelay=5
}
function wander(dt){
  if(reduced || x!==tx || y!==ty)return
  if(wandering){
    wandering=false
    idleDelay=1+Math.random()*2
  }
  idleDelay-=dt
  if(idleDelay>0)return
  const angle=Math.random()*2*Math.PI
  const range=scale*(24+Math.random()*65)
  tx=x+Math.cos(angle)*range
  ty=y+Math.sin(angle)*range*slope
  wandering=true
}
onkeydown=e=>{
  if(e.code==='Space'){
    takeControl()
    e.preventDefault()
    if(!e.repeat && !jumpTime)jumpTime=jumpDuration
  }
  keys.add(e.key.toLowerCase())
}
onkeyup=e=>keys.delete(e.key.toLowerCase())
onblur=()=>keys.clear()
canvas.onpointerdown=e=>{
  if(falling)return
  const hole=portals().find(o=>{
    const dx=Math.abs(camX+e.clientX-o.x)/o.p,dy=(camY+e.clientY-o.y)/o.p
    return (dx<8 && dy>=-17 && dy<-5) || (dx<14 && dy>=-5 && dy<6)
  })
  if(hole)return enter(hole)
  aimed=null
  takeControl()
  document.activeElement.blur()
  tx=camX+e.clientX
  ty=camY+e.clientY+scale*10
}
function frame(now){
  const dt=Math.min(.05,(now-last)/1000),t=reduced?0:now/1000
  last=now
  if(falling){world();drawFall(t,dt);return}
  const down=(a,b)=>Number(keys.has(a)||keys.has(b))
  const dx=down('d','arrowright')-down('a','arrowleft'),dy=down('s','arrowdown')-down('w','arrowup')
  const running=keys.has('shift')
  const speed=scale*40*(running?4:1)
  const keyboard=dx||dy
  if(keyboard)aimed=null
  if(keyboard || running || jumpTime)takeControl()
  else wander(dt)
  const vx=keyboard?dx:tx-x, vy=keyboard?dy:ty-y
  // Preserve screen-relative controls while measuring travel on the ground.
  const distance=Math.hypot(vx,vy/slope)
  const amount=keyboard?dt*speed:Math.min(distance,dt*speed)
  const oldX=x,oldY=y
  if(distance){
    if(vx)facing=Math.sign(vx)
    x+=vx*amount/distance
    y+=vy*amount/distance
    stride+=amount/(scale*(running?7:3))
    if(keyboard){
      tx=x
      ty=y
    }else if(amount===distance){
      x=tx; y=ty
    }
  }
  const landing=jumpTime>0 && jumpTime<=dt
  jumpTime=Math.max(0,jumpTime-dt)
  // Idle wandering must never navigate on the visitor's behalf.
  const pit=portals().find(o=>Math.hypot((x-o.x)/(12*o.p),(y-o.y)/(4*o.p))<1)
  if(pit && wandering){
    tx=x=oldX;ty=y=oldY
  }else if(pit && !jumpTime && (keyboard || distance || aimed || landing) && (!aimed || aimed===pit.link)){
    falling={hole:pit,fromX:x,fromY:y,time:0}
    keys.clear()
  }
  // Camera follows only during a reframe. World coordinates never wrap.
  const centerY=y-16*scale
  const px=x-camX, py=centerY-camY
  if(!panTime && (px<0 || px>w || py<0 || py>h))panTime=.34
  if(panTime){
    const remaining=reduced?0:Math.max(0,panTime-dt)
    const progress=1-(remaining/panTime)**3
    camX+=(x-w/2-camX)*progress
    camY+=(centerY-h/2-camY)*progress
    panTime=remaining
  }
  world()
  avatar(t,amount>.01,running,x-camX,y-camY)
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)

onpageshow=e=>{
  if(!e.persisted || !falling)return
  x=tx=falling.hole.x
  y=ty=falling.hole.y+12*scale
  falling=aimed=null
  takeControl()
  requestAnimationFrame(frame)
}
