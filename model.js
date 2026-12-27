// Adapted from the original wedge motion study. X points to the display, Z up.
import * as T from './assets/engine.js'

const {degToRad:rad,clamp,lerp}=T.MathUtils
const M=()=>new T.Matrix4(), tr=(...v)=>M().makeTranslation(...v)
const lift=z=>tr(0,0,z), turn=z=>M().makeRotationZ(z)
const S=160, run=68, angle=30
const tilt=d=>tr(run,0,0).multiply(M().makeRotationY(-rad(d))).multiply(tr(-run,0,0))
const rear=run-run/Math.cos(rad(angle))-run*Math.tan(rad(angle))
const standB=(x,z,r)=>tr(x,0,z).multiply(M().makeRotationY(-Math.PI*r/2)).multiply(tr(0,0,-S))
const duration=[0,4600,8100]
const smooth=t=>t*t*(3-2*t)
const part=(t,a,b)=>smooth(clamp((t-a)/(b-a),0,1))

// Opening and closing share one trajectory, including both exact endpoints.
// The assembly stays fixed to the enclosure throughout the roll.
function movement(id,t){
  const f=(a,b)=>part(t,a,b), height=92
  if(!id)return [M(),M(),M(),0,0]
  if(id===1){
    const z=height*(f(0,1000)-f(3450,4600))
    const frame=lift(z).multiply(tilt(15*f(2550,3450)))
    const u=f(1020,2550)
    const wedge=tr(run/2+run*u,0,0).multiply(turn(Math.PI*u)).multiply(tr(-run/2,0,0))
    return [frame,wedge,frame,0,z]
  }
  const out=f(650,1700),tip=f(1750,2950),slide=f(6950,8100)
  const wedge=standB(-116*out+(rear+116)*slide,S*(1-tip),tip)
  const roll=f(3800,5100)
  const spin=lift(S/2).multiply(M().makeRotationX(Math.PI*roll)).multiply(lift(-S/2))
  const z=height*(f(3000,3800)-f(5950,6900))
  const frame=lift(z).multiply(tilt(30*f(5100,5950))).multiply(spin)
  return [frame,frame,wedge,roll,z]
}

async function surfaces(){
  const response=await fetch(new URL('./assets/surface.bin',import.meta.url))
  if(!response.ok)throw Error('Missing P12 presentation surface')
  const bytes=await response.arrayBuffer(), dv=new DataView(bytes)
  let p=0
  return Array.from({length:5},()=>{
    const size=dv.getUint32(p,true), count=dv.getUint32(p+4,true)
    p+=8
    const xyz=new Int16Array(bytes,p,size*3)
    p+=6*size
    const normal=new Int8Array(bytes,p,size*3)
    p+=3*size+(size%2)
    const tris=new Uint16Array(bytes,p,count)
    p+=2*count
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.BufferAttribute(Float32Array.from(xyz,v=>v/16),3))
    geo.setAttribute('normal',new T.BufferAttribute(normal,3,true))
    geo.setIndex(new T.BufferAttribute(tris,1))
    return geo
  })
}

// The dial is an interactive illustration. No sensor or heating system is connected.
const THERMOSTAT=3, roomTemp=20, minimum=15, maximum=27
function degrees(value,text,unit='°'){
  return text(String(value).replace('.',','),String(value))+unit
}
function thermostatFace(ctx,[body,minus,plus],target,text){
  const lightness=hex=>{
    const {r,g,b}=new T.Color(hex)
    return .2126*r+.7152*g+.0722*b
  }
  const contrast=hex=>lightness(hex)>.24?'#11151b':'#fcfbf7'
  const ink=contrast(body)
  const heating=target>roomTemp
  const accent=heating?plus:minus
  const ratio=(Math.max(lightness(body),lightness(accent))+.05)/(Math.min(lightness(body),lightness(accent))+.05)
  const signal=ratio>2?accent:ink
  const fill=(color,x,y,w,h)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
  function write(str,x,y,size,align='center'){
    ctx.fillStyle=ink
    ctx.font='700 '+size+'px Gro, sans-serif'
    ctx.letterSpacing=(-size*.045)+'px'
    ctx.textAlign=align
    ctx.fillText(str,x,y)
  }
  ctx.save()
  fill(body,0,0,1024,1024)
  write(text('Soggiorno','Living room'),60,115,78,'left')
  ctx.lineWidth=18
  ctx.lineCap='round'
  ctx.strokeStyle=heating?signal:ink
  if(heating){
    for(const x of [834,885,936]){
      ctx.beginPath()
      ctx.moveTo(x,122)
      ctx.bezierCurveTo(x+31,91,x-30,75,x,43)
      ctx.stroke()
    }
  }else{
    ctx.beginPath()
    ctx.moveTo(848,86);ctx.lineTo(944,86);ctx.stroke()
  }
  // 24 half-degree intervals on the scale. The indicator tracks the setpoint.
  ctx.save()
  ctx.translate(512,620)
  const end=Math.PI*(1+(target-minimum)/(maximum-minimum))
  function arc(to,color,alpha){
    ctx.globalAlpha=alpha
    ctx.beginPath()
    ctx.arc(0,0,399,Math.PI,to)
    ctx.lineWidth=48;ctx.strokeStyle=color;ctx.stroke()
    ctx.globalAlpha=1
  }
  arc(2*Math.PI,ink,.15)
  arc(end,signal,1)
  for(let n=0;n<=24;n++){
    ctx.save()
    ctx.rotate(Math.PI*n/24)
    fill(ink,-354,-4,n%4===0?36:14,8)
    ctx.restore()
  }
  ctx.rotate(end)
  ctx.beginPath();ctx.arc(399,0,39,0,Math.PI*2)
  ctx.fillStyle=body;ctx.fill()
  ctx.lineWidth=15;ctx.strokeStyle=ink;ctx.stroke()
  ctx.restore()
  write(degrees(target,text),512,595,225)
  write(text('Ora ','Now ')+degrees(roomTemp,text,' °C'),512,732,78)
  // Two touch zones echo the wedge profiles and their actual finish colours.
  for(const [sign,color] of [[-1,minus],[1,plus]]){
    ctx.save()
    ctx.translate(512,0);ctx.scale(sign,1)
    ctx.beginPath()
    ctx.moveTo(6,832);ctx.lineTo(512,732);ctx.lineTo(512,1024);ctx.lineTo(6,1024)
    ctx.fillStyle=color;ctx.fill()
    const label=contrast(color)
    fill(label,194,889,124,22)
    if(sign===1)fill(label,245,838,22,124)
    ctx.restore()
  }
  ctx.restore()
}

export async function createStudio({viewer,viewport,draw,text,press,onLost}){
  const $=s=>viewer.querySelector(s), all=s=>[...viewer.querySelectorAll(s)]
  const canvas=document.createElement('canvas')
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true})||canvas.getContext('webgl',{alpha:true,antialias:true})
  if(!gl)throw Error('WebGL unavailable')
  const [shapes]=await Promise.all([surfaces(),document.fonts.load('700 90px Gro')])
  const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true})
  renderer.setPixelRatio(Math.min(2,window.devicePixelRatio))
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(29,1,6,3400)
  const control=new T.OrbitControls(camera,canvas)
  control.enablePan=false
  control.minDistance=212
  control.maxDistance=1700
  control.autoRotateSpeed=1.35
  const root=new T.Group(),cube=new T.Group()
  scene.add(root)
  root.rotation.x=-Math.PI/2
  root.add(cube)
  function mesh(geo,mat,parent=cube){
    const m=new T.Mesh(geo,mat)
    parent.add(m)
    return m
  }
  const solid=(g,color,parent,roughness=.54)=>mesh(g,new T.MeshStandardMaterial({color,roughness}),parent)
  const plain=(color,options={})=>new T.MeshBasicMaterial({color,...options})
  const shell=solid(shapes[0],0xe6e6de,cube,.48)
  const glass=solid(shapes[1],0x11151c,cube,.29)
  const A=solid(shapes[2],0x123cf4,root),B=solid(shapes[3],0xff491c,root)
  // Back the openings with a dark occlusion surface just inside the shell.
  // This keeps light coming through the opposite slots from breaking the lines.
  mesh(shapes[4],plain(0x23252a))
  const sky=new T.HemisphereLight(0xfffcfa,0xd7d8de,1.42)
  const key=new T.DirectionalLight(0xfffaf2,1.61)
  const fill=new T.DirectionalLight(0xebf3ff,.76)
  const edge=new T.DirectionalLight(0xfffaee,1.06)
  key.position.set(1.5,2,.55)
  fill.position.set(-.3,.3,-1)
  edge.position.set(-1,1.5,1.3)
  scene.add(sky,key,fill,edge)

  function plane(center,w,h,material){
    const obj=mesh(new T.PlaneGeometry(w,h),material)
    obj.rotation.order='ZXY'
    obj.rotation.set(Math.PI/2,0,Math.PI/2)
    obj.position.set(...center)
    return obj
  }
  // Display artwork is independent of the optical port and the glass.
  const art=document.createElement('canvas')
  art.width=art.height=1024
  const ctx=art.getContext('2d')
  draw(art,'flat')
  ctx.globalCompositeOperation='destination-over'
  ctx.fillStyle='#10141b'
  ctx.fillRect(0,0,art.width,art.height)
  function texture(cv){
    const tex=new T.CanvasTexture(cv)
    tex.colorSpace=T.SRGBColorSpace
    tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy())
    tex.center.set(.5,.5)
    return tex
  }
  const graphic=texture(art)
  const displaySize=135.36
  const screen=plane([159.39,0,80],displaySize,displaySize,plain(0xffffff,{map:graphic}))
  const dial=document.createElement('canvas')
  dial.width=dial.height=1024
  const thermostat=texture(dial)
  let violin,screenId=0,finishColors,target=21.5
  function redrawDial(){
    thermostatFace(dial.getContext('2d'),finishColors,target,text)
    thermostat.needsUpdate=true
  }
  function changeTemperature(delta){
    target=clamp(target+delta,minimum,maximum)
    redrawDial()
    defaultCaption()
    render()
  }
  function screenMode(i){
    screenId=i
    canvas.style.cursor=''
    if(i===1&&!violin){
      violin=new T.TextureLoader().load('assets/violin.webp',render,undefined,()=>{violin=null;if(screenId===1)screenMode(0)})
      violin.colorSpace=T.SRGBColorSpace
      violin.anisotropy=graphic.anisotropy
      violin.center.set(.5,.5)
    }
    if(i===THERMOSTAT)redrawDial()
    screen.material.map=i===THERMOSTAT?thermostat:i===1?violin:graphic
    screen.visible=i!==2
    all('[data-screen]').forEach(el=>press(el,Number(el.dataset.screen)===i))
    if(!demo){
      defaultCaption()
      arrange(position,duration[position])
    }
    render()
  }
  all('[data-screen]').forEach(el=>el.onclick=()=>screenMode(Number(el.dataset.screen)))

  // Convert a tap into display coordinates, including the 30° screen reversal.
  // Ignore drags, multi-touch and views of the back of the display.
  function buttonAt(e){
    if(demo||screenId!==THERMOSTAT||!screen.visible)return 0
    const box=canvas.getBoundingClientRect()
    const x=2*(e.clientX-box.left)/box.width-1,y=1-2*(e.clientY-box.top)/box.height
    const origin=screen.worldToLocal(camera.position.clone())
    const point=screen.worldToLocal(new T.Vector3(x,y,0).unproject(camera))
    if(origin.z<=0||point.z>=origin.z)return 0
    point.lerp(origin,-point.z/(origin.z-point.z))
    const scale=(screen.material.map.rotation===0?1:-1)*dial.width/displaySize
    const u=point.x*scale,v=512-point.y*scale
    if(Math.abs(u)>512||Math.abs(u)<6||v>1024||v<832-(Math.abs(u)-6)*100/506)return 0
    return Math.sign(u)
  }
  let tap=null
  canvas.addEventListener('pointerdown',e=>{
    tap=e.isPrimary&&e.button===0?{id:e.pointerId,x:e.clientX,y:e.clientY,sign:buttonAt(e)}:null
  })
  canvas.addEventListener('pointermove',e=>{
    if(tap&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)>6)tap=null
    if(e.pointerType==='mouse'&&!e.buttons)canvas.style.cursor=buttonAt(e)?'pointer':''
  })
  canvas.addEventListener('pointercancel',()=>{tap=null})
  canvas.addEventListener('pointerup',e=>{
    if(tap&&tap.id===e.pointerId&&tap.sign&&buttonAt(e)===tap.sign)changeTemperature(tap.sign*.5)
    tap=null
  })
  viewer.addEventListener('keydown',e=>{
    if(demo||!viewer.open||screenId!==THERMOSTAT||!['PageUp','PageDown'].includes(e.key))return
    e.preventDefault()
    changeTemperature(e.key==='PageUp'?.5:-.5)
  })
  const lens=[[1.73,0x69717e],[1.44,0x0b0c13],[.90,0x2d3b49],[.72,0x060707],[.17,0xe7edfa]]
  lens.forEach(([radius,color],j)=>{
    const dot=mesh(new T.CircleGeometry(radius,36),plain(color))
    dot.rotation.y=Math.PI/2
    dot.position.set(159.36+j*.035,j===4?-.34:0,j===4?153.96:153.5)
  })
  const button=solid(new T.CylinderGeometry(4,4,1.7,64),0x6a7280)
  button.position.set(142.5,80,142.5)
  const ink=document.createElement('canvas')
  ink.width=320;ink.height=160
  const label=ink.getContext('2d')
  label.font='700 147px Gro'
  label.textAlign='center'
  label.textBaseline='middle'
  label.fillStyle='white'
  label.fillText('P12',160,81)
  const mark=mesh(new T.PlaneGeometry(22,11),plain(0x171719,{map:texture(ink),transparent:true,depthWrite:false}))
  mark.quaternion.setFromRotationMatrix(M().makeBasis(new T.Vector3(0,0,1),new T.Vector3(1,0,0),new T.Vector3(0,1,0)))
  mark.position.set(142.5,80.09,21.5)
  function port(width,height,depth,color){
    const r=height/2,half=(width-height)/2,path=new T.Shape()
    path.moveTo(r,-half);path.lineTo(r,half)
    path.absarc(0,half,r,0,Math.PI,false)
    path.lineTo(-r,-half);path.absarc(0,-half,r,Math.PI,2*Math.PI,false)
    const part=mesh(new T.ShapeGeometry(path,16),plain(color))
    part.rotation.y=-Math.PI/2
    part.position.set(-depth,0,32.5)
  }
  port(11.65,5.65,.03,0x222328)
  port(9.4,3.8,.08,0xb7bac3)
  port(8.7,3.1,.13,0x0a0c11)
  port(6.6,.68,.18,0x777e89)
  function paint([name,body,small,big=small]){
    finishColors=['#'+body,'#'+small,'#'+big]
    if(screenId===THERMOSTAT)redrawDial()
    shell.material.color.set('#'+body)
    A.material.color.set('#'+small)
    B.material.color.set('#'+big)
    mark.material.color.set(['Aurora','Laguna','Iride','Vespro','Grafite'].includes(name)?'#'+small:'#19191b')
    render()
  }

  const shade=document.createElement('canvas')
  shade.width=shade.height=256
  const brush=shade.getContext('2d')
  brush.filter='blur(18px)'
  brush.fillRect(44,40,168,176)
  const sm=texture(shade)
  function footprint(){
    const m=mesh(new T.PlaneGeometry(1,1),plain(0x1d1720,{map:sm,transparent:true,depthWrite:false}),scene)
    m.rotation.x=-Math.PI/2
    return m
  }
  const contact=footprint(),foot=footprint()
  function render(){
    if(!viewer.open)return
    contact.visible=foot.visible=camera.position.y>0
    renderer.render(scene,camera)
  }
  function arrange(id,t){
    const [frame,a,b,roll,z]=movement(id,t)
    for(const [obj,matrix] of [[cube,frame],[A,a],[B,b]])matrix.decompose(obj.position,obj.quaternion,obj.scale)
    screen.material.map.rotation=roll>.5?Math.PI:0
    const glow=smooth(clamp((Math.abs(roll-.5)-.08)*4,0,1))
    screen.visible=screenId!==2&&glow>0
    screen.material.color.setScalar(glow)
    const phase=part(t,id===2?5950:3450,duration[id]||1)
    contact.position.set(80-(id===2?49:12)*phase,-.22,0)
    contact.material.opacity=.29-.22*z/92
    contact.scale.set((240-(id===2?54:16)*phase)+z,235+z,1)
    const p=id===2?b:a
    const origin=new T.Vector3(26,0,id===2?146:6).applyMatrix4(p)
    foot.position.set(origin.x,-.16,-origin.y)
    foot.material.opacity=.18*(id===2?1-part(origin.z,25,95):id===1?part(t,0,500):0)
    foot.scale.set(id===2?86:100,230,1)
    foot.rotation.z=id===1?Math.PI*part(t,1020,2550):0
  }

  let position=0,demo=null,raf=0,auto=0,last=0
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const hint=$('#hint')
  function caption(value){if(hint.textContent!==value)hint.textContent=value}
  const defaultCaption=()=>caption(screenId===THERMOSTAT?
    text('Demo · Impostati ','Demo · Set to ')+degrees(target,text,' °C')+' · '+text('Tocca − o + sul display.','Tap − or + on the display.'):
    text('Trascina per ruotare. Scegli un angolo per vedere il movimento.','Drag to rotate. Select an angle to see the wedges move.'))
  function focus(id){return new T.Vector3([80,58,33][id],[79,92,98][id],0)}
  function distance(r){return r*Math.max(1,1.055/camera.aspect)}
  function preset(name='home'){
    const d=rad(position*15)
    control.target.copy(focus(position))
    const v={front:[1,Math.tan(d),0],home:[1,.405,-.74],side:[0,.09,-1],back:[-1,.21,.38]}[name]
    if(name==='front')control.target.set(run+(S-run)*Math.cos(d)-80*Math.sin(d),(S-run)*Math.sin(d)+80*Math.cos(d),0)
    camera.position.set(...v).normalize().multiplyScalar(distance(name==='front'?430:572)).add(control.target)
    control.update()
    render()
  }
  function spin(enable){
    cancelAnimationFrame(auto)
    control.autoRotate=enable
    press($('#spin'),enable)
    if(!enable)return
    last=performance.now()
    const frame=now=>{
      if(!viewer.open||!control.autoRotate)return
      control.update(Math.min((now-last)/1000,.1))
      last=now
      auto=requestAnimationFrame(frame)
    }
    auto=requestAnimationFrame(frame)
  }
  control.addEventListener('change',render)
  control.addEventListener('start',()=>spin(false))
  $('#spin').onclick=()=>spin(!control.autoRotate)
  function adjust(name){
    if(demo)return
    spin(false)
    if(name!=='in'&&name!=='out')return preset(name)
    camera.position.sub(control.target).multiplyScalar(name==='in'?.82:1/.82).add(control.target)
    control.update()
  }
  all('[data-cam]').forEach(el=>el.onclick=()=>adjust(el.dataset.cam))
  viewport.onkeydown=e=>{
    if(demo)return
    if(e.key==='+'||e.key==='-')adjust(e.key==='+'?'in':'out')
    if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))return
    e.preventDefault()
    spin(false)
    const orbit=new T.Spherical().setFromVector3(camera.position.clone().sub(control.target))
    orbit.theta+=({'ArrowLeft':-.15,'ArrowRight':.15}[e.key]||0)
    orbit.phi=clamp(orbit.phi+({'ArrowUp':-.15,'ArrowDown':.15}[e.key]||0),.02,Math.PI-.02)
    camera.position.setFromSpherical(orbit).add(control.target)
    control.update()
  }

  const notes=[[],[
    [1000,'Solleva il cubo lasciando il cuneo piccolo sul piano.','Abbassa il cubo sul cuneo piccolo.','Lift the cube, leaving the small wedge on the table.','Lower the cube onto the small wedge.'],
    [2550,'Gira il cuneo di 180° e portalo sotto il frontale.','Gira il cuneo di 180° e riportalo sul retro.','Turn the wedge 180° and move it under the front.','Turn the wedge 180° and move it to the back.'],
    [3450,'Inclina il cubo di 15°.','Riporta il cubo in verticale.','Tilt the cube by 15°.','Return the cube to vertical.'],
    [4600,'Appoggia il cubo sul cuneo.','Solleva il cubo dal cuneo.','Lower the cube onto the wedge.','Lift the cube off the wedge.']
  ],[
    [1700,'Sfila il cuneo grande dall’alto.','Reinserisci il cuneo grande in alto.','Slide the large wedge out of the top.','Slide the large wedge back into the top.'],
    [2950,'Ruotalo di 90° e mettilo in piedi.','Solleva il cuneo e ruotalo di 90°.','Turn it 90° and stand it upright.','Lift the wedge and turn it 90°.'],
    [3800,'Solleva il cubo con il cuneo piccolo in sede.','Appoggia il cubo sul piano.','Lift the cube with the small wedge in place.','Set the cube down.'],
    [5100,'Capovolgi il cubo.','Capovolgi il cubo.','Turn the cube over.','Turn the cube over.'],
    [5950,'Inclina il cubo di 30°.','Riporta il cubo in verticale.','Tilt the cube by 30°.','Return the cube to vertical.'],
    [6900,'Appoggia il cubo sul lato inclinato.','Solleva il cubo.','Rest the cube on the sloping face.','Lift the cube.'],
    [8100,'Accosta il cuneo al retro.','Sfila il cuneo dal retro.','Slide the wedge against the back.','Slide the wedge away from the back.']
  ]]
  function selectPose(i){
    all('[data-pose]').forEach((el,j)=>press(el,i===j))
  }
  function show(ms){
    const {from,to,orbit,total}=demo
    demo.ms=ms
    const reverse=ms<duration[from]||!to
    const id=reverse?from:to
    const t=reverse?duration[from]-ms:ms-duration[from]
    const steps=notes[id], k=steps.findIndex(row=>row[0]>=t)
    const direction=reverse?2:1
    caption((reverse?steps.length-k:k+1)+' / '+steps.length+' · '+text(steps[k][direction],steps[k][direction+2]))
    $('#seek').value=Math.round(1000*ms/total)
    arrange(id,t)
    // Keep the user's orbit and zoom at both endpoints. Move out to show the
    // detached pieces only while they are in motion. No camera reset on finish.
    const u=part(ms,0,750)*(1-part(ms,total-860,total))
    control.target.copy(demo.startTarget).lerp(focus(to),smooth(ms/total)).lerp(demo.target,u)
    const frame=orbit.clone()
    frame.theta+=u*demo.turn
    frame.phi=lerp(orbit.phi,demo.side.phi,u)
    frame.radius=lerp(orbit.radius,distance(demo.wide?789:712),u)
    camera.position.setFromSpherical(frame).add(control.target)
    camera.lookAt(control.target)
    render()
  }
  function finish(){
    cancelAnimationFrame(raf)
    show(demo.total)
    position=demo.to
    demo=null
    control.enabled=true
    control.update()
    viewer.classList.remove('playing')
    $('#playback').hidden=true
    defaultCaption()
    render()
  }
  function tick(now){
    const t=demo.base+Math.max(0,now-demo.start)
    if(t>=demo.total)return finish()
    show(t)
    raf=requestAnimationFrame(tick)
  }
  function playback(run){
    cancelAnimationFrame(raf)
    demo.running=run
    $('#pause').textContent=run?text('Pausa','Pause'):text('Avvia','Play')
    if(run){
      demo.base=demo.ms
      demo.start=performance.now()
      raf=requestAnimationFrame(tick)
    }
  }
  function animate(to){
    if(demo||position===to)return
    spin(false)
    const from=position
    const orbit=new T.Spherical().setFromVector3(camera.position.clone().sub(control.target))
    const side=new T.Spherical().setFromVector3(new T.Vector3(.29,.26,-1))
    const delta=side.theta-orbit.theta,wide=from===2||to===2
    demo={from,to,wide,startTarget:control.target.clone(),ms:0,total:duration[from]+duration[to],orbit,side,
          target:new T.Vector3(wide?23:72,131,0),turn:Math.atan2(Math.sin(delta),Math.cos(delta))}
    control.enabled=false
    selectPose(to)
    viewer.classList.add('playing')
    $('#playback').hidden=false
    show(0)
    playback(!reduced.matches)
  }
  $('#pause').onclick=()=>playback(!demo.running)
  $('#seek').oninput=()=>{playback(false);show(demo.total*Number($('#seek').value)/1000)}
  $('#end').onclick=finish
  all('[data-pose]').forEach((el,i)=>el.onclick=()=>animate(i))
  function resize(){
    const {clientWidth:w,clientHeight:h}=viewport
    if(!w||!h||!viewer.open)return
    const previous=distance(1)
    camera.aspect=w/h
    camera.updateProjectionMatrix()
    renderer.setSize(w,h,false)
    control.maxDistance=distance(1300)
    const ratio=distance(1)/previous
    if(demo){
      demo.orbit.radius*=ratio
      show(demo.ms)
    }else{
      camera.position.sub(control.target).multiplyScalar(ratio).add(control.target)
      control.update()
      render()
    }
  }
  const resizeObserver=new ResizeObserver(resize)
  resizeObserver.observe(viewport)
  function stop(){
    cancelAnimationFrame(raf)
    spin(false)
    demo=null
    control.enabled=true
    viewer.classList.remove('playing')
    $('#playback').hidden=true
  }
  canvas.addEventListener('webglcontextlost',()=>{
    stop()
    resizeObserver.disconnect()
    control.dispose()
    onLost()
  })
  viewport.replaceChildren(canvas)
  function open(colors,id,play,mode){
    stop()
    position=play?(id===0?1:0):id
    resize()
    paint(colors)
    screenMode(mode==='thermostat'?THERMOSTAT:mode==='violin'?1:mode==='off'?2:0)
    selectPose(position)
    preset()
    if(play)animate(id)
  }
  return {open,paint,stop}
}
