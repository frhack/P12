'use strict'
const $ = s => document.querySelector(s)
const all = s => [...document.querySelectorAll(s)]
const text = (it, en) => lang === 'en' ? en : it
const press = (node, state) => node.setAttribute('aria-pressed', String(state))
let lang = 'it', finish = 0, tilt = 0, active = 3, revision = 0
const colors = [
  ['Segnale','E6E6DE','123CF4','FF491C'],
  ['Aurora','182440','D2FA42'],
  ['Laguna','9BDECB','005354'],
  ['Luna','E6E6DE','2448F5'],
  ['Iride','273DDE','C5C6FF'],
  ['Vespro','521E3D','FF9A64'],
  ['Zolfo','ECEA33','EEEDE7'],
  ['Grafite','1E2433','CBFA36','39C7FF'],
  ['Originale','E84216','242528']
]
// Projected corners of the active display, measured from the three CAD cameras.
const corners = {
  flat:[[0,0],[1,0],[1,1],[0,1]],
  0:[[.11209749,.17918926],[.541255,.25271624],[.541255,.87202041],[.11209752,.7400586]],
  15:[[.19100794,.11333668],[.59355044,.17273802],[.51128757,.77115084],[.10296506,.65252393]],
  30:[[.25407469,.12367344],[.65244293,.17757303],[.49615481,.74045098],[.08655622,.62876499]]
}
// Plot a family of curves directly in the projected screen, without a UI or a screenshot.
function draw(canvas,angle){
  const ctx=canvas.getContext('2d')
  const [a,b,c,d]=corners[angle], w=canvas.width, h=canvas.height
  const dx=b[0]-c[0], dy=b[1]-c[1], ex=d[0]-c[0], ey=d[1]-c[1]
  const x=a[0]-b[0]+c[0]-d[0], y=a[1]-b[1]+c[1]-d[1], det=dx*ey-dy*ex
  const g=(x*ey-y*ex)/det, k=(dx*y-dy*x)/det
  function map(u,v){
    const den=1+u*g+v*k
    return [(a[0]*(1-u-v)+b[0]*(1+g)*u+d[0]*(1+k)*v)*w/den,
            (a[1]*(1-u-v)+b[1]*(1+g)*u+d[1]*(1+k)*v)*h/den]
  }
  ctx.clearRect(0,0,w,h)
  ctx.save()
  ctx.beginPath()
  for (const [i,j] of corners[angle]) ctx.lineTo(i*w,j*h)
  ctx.closePath()
  ctx.clip()
  const color=ctx.createLinearGradient(...map(.13,.1),...map(.86,.88))
  ;[[0,'#ff401d'],[.32,'#ff7244'],[.48,'#ffc797'],[.58,'#fff2e7'],[.70,'#86b4ff'],[.87,'#154bff'],[1,'#365bff']].forEach(([v,s])=>color.addColorStop(v,s))
  ctx.strokeStyle=color
  ctx.globalCompositeOperation='lighter'
  ctx.lineWidth=w*.00195
  ctx.globalAlpha=.92
  for(let i=0;i<49;i++){
    const t=i*Math.PI/49
    ctx.beginPath()
    for(let j=0;j<=200;j++){
      const r=j*Math.PI/100
      const u=.5+.385*Math.cos(r)*Math.cos(t)-.193*Math.sin(r)*Math.sin(t)+.055*Math.cos(2*t+.45)
      const v=.5+.385*Math.cos(r)*Math.sin(t)+.193*Math.sin(r)*Math.cos(t)+.085*Math.sin(2*t-.45)
      ctx.lineTo(...map(u,v))
    }
    ctx.stroke()
  }
  ctx.restore()
}
const front=$('#front'), art=$('#art'), rooms=all('[data-room]')
const params=new URLSearchParams(location.search)
let roomIndex=Math.max(0,rooms.findIndex(el=>el.dataset.room===params.get('room')))
function src(i,d){return 'assets/'+colors[i][0].toLowerCase()+'-'+d+'.webp'}
function label(i){return i===8?text('Originale','Original'):colors[i][0]}
function syncLabels(){
  $('#name').textContent=label(finish)
  front.alt='P12 '+label(finish)+' · '+tilt+'°'
  all('[data-finish]').forEach(el=>{
    const i=Number(el.dataset.finish)
    el.title=label(i)
    el.setAttribute('aria-label',label(i))
    press(el,i===finish)
  })
  all('.angle-view').forEach(el=>{
    el.setAttribute('aria-label',text('Ingrandisci','Enlarge')+' '+label(finish)+' · '+el.dataset.deg+'°')
    el.querySelector('img').alt='P12 '+label(finish)+' · '+el.dataset.deg+'°'
  })
}
async function select(i,deg){
  const current=++revision
  const photo=new Image()
  photo.src=src(i,deg)
  try{await photo.decode()}catch{
    if(current===revision) $('#name').textContent=text('Immagine non disponibile','Image unavailable')
    return
  }
  if(current!==revision)return
  const changed=finish!==i
  finish=i
  tilt=deg
  front.src=photo.src
  draw(art,deg)
  syncLabels()
  updateAddress()
  all('[data-angle]').forEach(el=>press(el,Number(el.dataset.angle)===deg))
  if(changed){
    setRoom(roomIndex)
    all('.angle-view').forEach(el=>{el.querySelector('img').src=src(i,el.dataset.deg)})
    $('.trio').style.setProperty('--a','#'+colors[i][2])
    $('.trio').style.setProperty('--b','#'+(colors[i][3]||colors[i][2]))
  }
}
colors.forEach(([name,body,a,b=a],i)=>{
  for(const [container,style] of [['#palette','swatch'],['#room-colors','room-swatch']]){
    const el=document.createElement('button')
    el.className=style
    el.dataset.finish=i
    el.innerHTML='<i></i>'
    el.style.setProperty('--c','linear-gradient(145deg,#'+b+' 0 25%,#'+body+' 26% 73%,#'+a+' 74%)')
    el.onclick=()=>select(i,tilt)
    $(container).append(el)
  }
})
draw(art,0)
all('[data-angle]').forEach(el=>el.onclick=()=>select(finish,Number(el.dataset.angle)))
$('#toggle').onclick=()=>{
  art.hidden=!art.hidden
  press($('#toggle'),!art.hidden)
  $('#toggle').classList.toggle('lit',!art.hidden)
  updateAddress()
}
const light=$('#lightbox')
function show(image,caption){
  $('.enlarged').replaceChildren(image)
  $('.light p').textContent=caption
  light.setAttribute('aria-label',caption)
  light.showModal()
}
$('#zoom').onclick=()=>{
  const large=$('.stage').cloneNode(true)
  large.querySelectorAll('[id]').forEach(node=>node.removeAttribute('id'))
  draw(large.querySelector('canvas'),tilt)
  show(large,front.alt)
}
all('.angle-view,[data-img]').forEach(el=>el.onclick=()=>{
  const im=el.querySelector('img').cloneNode()
  im.loading='eager'
  show(im,el.dataset.img?el.nextElementSibling.textContent:im.alt)
})
$('.close').onclick=()=>light.close()
light.onclick=e=>{if(e.target===light)light.close()}
// Positions in the 932 × 334 exploded view, measured in the render plane.
const parts=[
  [55,91,'Frontale','Front panel','Touch quadrato da 7,6″ e finestrella per la fotocamera. I due microfoni sono sul bordo superiore.','A 7.6″ square touchscreen and a camera window. The two microphones sit along the upper edge.'],
  [213,178,'Gruppo audio','Audio assembly','Un altoparlante da 38 mm e un condotto separato portano il suono verso la fessura sul frontale.','A 38 mm speaker and a dedicated duct carry the sound to a slot on the front panel.'],
  [350,60,'Raffreddamento','Cooling','La ventola da 60 mm è sopra il dissipatore. Direzione e portata dell’aria andranno verificate nelle tre posizioni.','A 60 mm fan sits above the heatsink. Airflow and direction need testing in all three positions.'],
  [340,162,'Pico-ITX','Pico-ITX','Per la scheda da 100 × 72 mm il riferimento è la conga-PC300 con processore Intel Core Serie 3. Restano da verificare i fissaggi e lo spazio per i cavi.','The reference board is the 100 × 72 mm conga-PC300 with an Intel Core Series 3 processor. Mounting points and cable clearance still need checking.'],
  [343,265,'Telaio','Chassis','La base misura 118 × 124 mm. Le aperture lasciano spazio al passaggio dell’aria sotto la scheda.','The base measures 118 × 124 mm. Its cutouts let air pass beneath the board.'],
  [485,165,'USB-C PD','USB-C PD','Una scheda dedicata gestisce la presa posteriore e negozia la potenza con l’alimentatore esterno.','A dedicated module manages the rear socket and negotiates power with the external supply.'],
  [676,110,'Scocca','Enclosure','Il profilo dei due cunei prosegue nelle feritoie. La scocca è stata preparata per una prima prova di forma in stampa 3D.','The ventilation slots follow the angles of the two wedges. The shell is ready for an initial 3D print to check its shape.'],
  [835,76,'Cuneo da 30°','30° wedge','Il più grande dei due cunei si riposiziona dietro il cubo capovolto. Il progetto lo prevede senza zavorra.','The larger wedge fits behind the inverted case. The current design leaves this wedge unballasted.'],
  [836,238,'Cuneo da 15°','15° wedge','Il cuneo piccolo passa sotto il frontale. Due strisce di contrappesi standard da 60 g ciascuna sono allo studio per stabilizzare il cubo.','The small wedge moves under the front panel. The design allows for two 60 g strips of standard balancing weights.']
]
parts.forEach(([x,y],i)=>{
  const pin=document.createElement('button')
  pin.className='pin'
  pin.style.left=x/9.32+'%'
  pin.style.top=y/3.34+'%'
  pin.textContent=String(i+1).padStart(2,'0')
  pin.onclick=()=>inspect(i,true)
  $('#pins').append(pin)
})
function inspect(i,move=false){
  active=(i+parts.length)%parts.length
  const [x,y,it,en,di,de]=parts[active]
  $('#part').textContent=text(it,en)
  $('#description').textContent=text(di,de)
  $('#count').textContent='0'+(active+1)+' / 0'+parts.length
  all('.pin').forEach((pin,n)=>{
    press(pin,n===active)
    pin.setAttribute('aria-label',pin.textContent+' '+text(parts[n][2],parts[n][3]))
  })
  const scroll=$('.scroll')
  const left=$('.cutaway').offsetWidth*x/932-scroll.clientWidth/2+parseFloat(getComputedStyle(scroll).paddingLeft)
  scroll.scrollTo({left,behavior:move&&!matchMedia('(prefers-reduced-motion: reduce)').matches?'smooth':'instant'})
}
$('.info .next').onclick=()=>inspect(active+1,true)
$('.info .prev').onclick=()=>inspect(active-1,true)
const menu=$('.menu'),nav=$('#nav')
function openNav(open){
  menu.setAttribute('aria-expanded',String(open))
  nav.classList.toggle('open',open)
}
menu.onclick=()=>openNav(menu.getAttribute('aria-expanded')!=='true')
document.addEventListener('click',e=>{if(!menu.contains(e.target))openNav(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')openNav(false)})
function highlight(){
  const links=all('nav a')
  const current=links.filter(link=>$(link.hash).getBoundingClientRect().top<=window.innerHeight*.36).pop()||links[0]
  if(current.hasAttribute('aria-current'))return
  links.forEach(l=>l.removeAttribute('aria-current'))
  current.setAttribute('aria-current','location')
}
addEventListener('scroll',highlight,{passive:true})
addEventListener('resize',()=>{highlight();inspect(active)})
highlight()
const translations=all('[data-en]').map(el=>[el,el.textContent])
function changeLanguage(code){
  lang=code
  document.documentElement.lang=lang
  document.title='P12 — '+text('Case per Pico-ITX','Pico-ITX enclosure')
  press($('#it'),lang==='it')
  press($('#en'),lang==='en')
  for(const [el,it] of translations) el.textContent=text(it,el.dataset.en)
  syncLabels()
  inspect(active)
}
function updateAddress(closingViewer=false){
  const url=new URL(location.href)
  // Loading the hero photo behind a shared 3D view must preserve its screen.
  if(url.searchParams.get('view')==='3d'){
    if(!closingViewer)return
    url.searchParams.delete('view')
  }
  const options={lang:lang==='it'?null:'en',color:finish?colors[finish][0].toLowerCase():null,angle:tilt||null,screen:art.hidden?'off':null,room:roomIndex?rooms[roomIndex].dataset.room:null}
  for(const [key,value] of Object.entries(options)){
    if(value===null)url.searchParams.delete(key)
    else url.searchParams.set(key,value)
  }
  history.replaceState(null,'',url)
}
for (const code of ['it','en']) $('#'+code).onclick=()=>{changeLanguage(code);updateAddress()}
changeLanguage(params.get('lang')==='en'?'en':'it')
const startFinish=colors.findIndex(([id])=>id.toLowerCase()===params.get('color'))
const startAngle=Number(params.get('angle'))
if(params.get('screen')==='off')$('#toggle').click()
if(startFinish>=0||[15,30].includes(startAngle))select(Math.max(startFinish,0),[15,30].includes(startAngle)?startAngle:0)

// Keep the original Segnale URLs. Other finishes use the same three camera angles.
function roomCaption(){
  const item=rooms[roomIndex]
  const place=item.querySelector('span').textContent+' · '+item.dataset.room+'°'
  const title=place+' · '+label(finish)
  $('.room-caption').textContent=title
  $('#scene-photo').alt='P12 '+label(finish)+' · '+place
  return title
}
function setRoom(index){
  const n=(index+rooms.length)%rooms.length
  const changed=roomIndex!==n
  roomIndex=n
  const prefix=finish?colors[finish][0].toLowerCase()+'-':''
  const photo=$('#scene-photo')
  const path='assets/'+prefix+'room-'+rooms[n].dataset.room+'.webp'
  if(photo.getAttribute('src')!==path)photo.src=path
  rooms.forEach((button,j)=>press(button,j===n))
  const title=roomCaption()
  if(light.open&&light.classList.contains('environment')){
    const zoom=light.querySelector('.enlarged img')
    zoom.src=photo.src
    zoom.alt=photo.alt
    light.querySelector('p').textContent=title
    light.setAttribute('aria-label',title)
  }
  if(changed)updateAddress()
}
function enlargeRoom(){
  const photo=$('#scene-photo').cloneNode()
  photo.removeAttribute('id')
  photo.loading='eager'
  light.classList.add('environment')
  show(photo,roomCaption())
}
rooms.forEach((button,i)=>button.onclick=()=>setRoom(i))
$('.room-photo .prev').onclick=()=>setRoom(roomIndex-1)
$('.room-photo .next').onclick=()=>setRoom(roomIndex+1)
$('#interior-zoom').onclick=enlargeRoom
light.addEventListener('close',()=>light.classList.remove('environment'))
function swipe(node){
  let start
  node.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true})
  node.addEventListener('touchend',e=>{
    if(!start||node===light&&!light.classList.contains('environment'))return
    const dx=e.changedTouches[0].clientX-start.clientX, dy=e.changedTouches[0].clientY-start.clientY
    // A fast swipe can suppress the next synthetic click on mobile.
    if(node===light&&e.target.closest('.close')&&Math.hypot(dx,dy)<10){
      if(e.cancelable)e.preventDefault()
      light.close()
    }else if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.5){
      if(e.cancelable)e.preventDefault()
      setRoom(roomIndex-Math.sign(dx))
    }
    start=null
  },{passive:false})
  node.addEventListener('keydown',e=>{
    if(node===light&&!light.classList.contains('environment'))return
    if(['ArrowRight','ArrowLeft'].includes(e.key))setRoom(roomIndex+(e.key==='ArrowRight'?1:-1))
  })
}
swipe($('#rooms'));swipe(light)
setRoom(roomIndex)
for (const code of ['it','en']) $('#'+code).addEventListener('click',roomCaption)

// Only load WebGL on demand. The studio renders also serve as the fallback.
const viewer=$('#viewer'),viewport=$('#viewport')
let engine,loadModel,viewColor=0,viewAngle=0
function colorInStudio(i){
  viewColor=i
  $('#vname').textContent=label(i)
  all('#vcolors button').forEach((el,j)=>{
    press(el,i===j)
    el.title=label(j)
    el.setAttribute('aria-label',label(j))
  })
  if(engine)engine.paint(colors[i])
  else if(viewer.classList.contains('fallback'))fallback()
}
all('.swatch').forEach((swatch,i)=>{
  const el=swatch.cloneNode(true)
  delete el.dataset.finish
  el.className='vswatch'
  el.onclick=()=>{colorInStudio(i);select(i,tilt)}
  $('#vcolors').append(el)
})
function fallback(){
  viewer.classList.add('fallback')
  const im=new Image()
  im.src=src(viewColor,viewAngle)
  im.alt='P12 '+label(viewColor)+' · '+viewAngle+'°'
  viewport.replaceChildren(im)
  $('.vloading').hidden=true
  $('#hint').textContent=text('WebGL non disponibile. Scegli una delle tre viste statiche.','WebGL unavailable. Choose one of the three still views.')
  all('[data-pose]').forEach((el,i)=>{
    press(el,i===viewAngle/15)
    el.onclick=()=>{viewAngle=i*15;fallback()}
  })
}
async function openStudio(angle,animate=false,color=finish,screen=art.hidden?'off':'graphic'){
  viewAngle=angle
  viewer.showModal()
  colorInStudio(color)
  if(viewer.classList.contains('fallback'))return
  try{
    if(!loadModel){
      if(!window.WebGLRenderingContext)throw Error('WebGL')
      loadModel=import('./model.js').then(m=>m.createStudio({viewer,viewport,draw,text,press,onLost:()=>{engine=null;fallback()}}))
    }
    engine=await loadModel
    if(!viewer.open)return
    $('.vloading').hidden=true
    engine.open(colors[viewColor],angle/15,animate,screen)
  }catch{fallback()}
}
$('#open3d').onclick=()=>openStudio(tilt)
$('.product .stage').onclick=()=>openStudio(tilt)
all('[data-demo]').forEach(el=>el.onclick=()=>openStudio(+el.dataset.demo,true))
$('.vclose').onclick=()=>viewer.close()
viewer.addEventListener('click',e=>{if(e.target===viewer)viewer.close()})
viewer.addEventListener('close',()=>{engine?.stop();updateAddress(true)})
if(params.get('view')==='3d')openStudio([15,30].includes(startAngle)?startAngle:0,false,Math.max(0,startFinish),params.get('screen'))
