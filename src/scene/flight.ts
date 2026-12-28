import { Group, MathUtils } from 'three'
import { Parts, alloy, orange, led } from './parts'
import { buildBajo } from './bajo'
import { stage } from './stage'

export const duration = 30
const clamp = (v:number)=>MathUtils.clamp(v,-1.79,1.79)

export function flight(canvas:HTMLCanvasElement, scoreChanged:(n:number)=>void, tick:(n:number)=>void, failed:()=>void) {
  const view=stage(canvas,4.8,failed)
  return runRound(view,canvas,scoreChanged,tick)
}

export function runRound(view: ReturnType<typeof stage>, canvas:HTMLCanvasElement, scoreChanged:(n:number)=>void, tick:(n:number)=>void) {
  const bot=buildBajo(view.paint)
  const gate=new Group()
  new Parts().ring(orange,.416,.072,[0,0,0],'z')
    .ring(led,.372,.027,[0,0,.032],'z')
    .ring(alloy,.513,.013,[0,0,0],'z').build(gate,view.paint)
  const sparks=Array.from({length:10},()=>{
    const group=new Group()
    new Parts().disc(led,.025,.128,[0,0,0],'y',.025,5).build(group,view.paint)
    view.scene.add(group)
    return group
  })
  bot.root.scale.setScalar(.177)
  bot.left.shoulder.rotation.z=-1.18
  bot.right.shoulder.rotation.z=1.18
  bot.aerial.rotation.z=.28
  view.scene.add(bot.root,gate)
  let x=0,y=0,tx=0,ty=0,hits=0,timer=duration,age=0,flash=0,fx=0,fy=0
  const keys=new Set<string>()
  const listeners=new AbortController(), options={signal:listeners.signal}
  function point(e:PointerEvent){
    const box=canvas.getBoundingClientRect()
    tx=clamp(((e.clientX-box.left)/box.width-.5)*4.8)
    ty=clamp((.5-(e.clientY-box.top)/box.height)*4.8)
    keys.clear()
  }
  canvas.addEventListener('pointerdown',point,options)
  canvas.addEventListener('pointermove',point,options)
  document.addEventListener('keydown',e=>{
    if (!['ArrowLeft','ArrowRight','ArrowDown','ArrowUp','KeyA','KeyD','KeyS','KeyW'].includes(e.code)) return
    e.preventDefault()
    keys.add(e.code)
  },options)
  document.addEventListener('keyup',e=>keys.delete(e.code),options)
  window.addEventListener('blur',()=>keys.clear(),options)
  function spawn(){
    const angle=Math.random()*Math.PI*2, r=1.3+Math.random()*1.8
    let u=clamp(x+Math.cos(angle)*r),v=clamp(y+Math.sin(angle)*r)
    if (Math.hypot(x-u,y-v)<1) { u=-x*.92; v=-y*.92 }
    gate.position.set(u,v,-2)
    age=0
  }
  spawn()
  const has=(a:string,b:string)=>Number(keys.has(a)||keys.has(b))
  view.start((t,dt)=>{
    if (timer<=0) return false
    const before=Math.ceil(timer)
    timer=Math.max(0,timer-dt)
    if (before!==Math.ceil(timer)) tick(Math.ceil(timer))
    if(keys.size) {
      tx=clamp(tx+(has('ArrowRight','KeyD')-has('ArrowLeft','KeyA'))*dt*5)
      ty=clamp(ty+(has('ArrowUp','KeyW')-has('ArrowDown','KeyS'))*dt*5)
    }
    x=MathUtils.damp(x,tx,10,dt)
    y=MathUtils.damp(y,ty,10,dt)
    bot.root.position.set(x,y+.028*Math.sin(t*5),0)
    bot.root.rotation.set((y-ty)*.24,(tx-x)*.34,-(tx-x)*.34)
    bot.head.rotation.z=Math.sin(t*4)*.08
    const deltaX=gate.position.x-x, deltaY=gate.position.y-y
    view.paint.uniforms.gaze.value.set(deltaX*.046,deltaY*.046)
    age+=dt
    gate.position.z=-2*Math.exp(-age*7)
    gate.rotation.y=.47*Math.sin(t*4)
    gate.scale.setScalar(1+.088*Math.sin(t*7))
    flash=Math.max(0,flash-dt*2.6)
    if(age>.18 && Math.hypot(deltaX,deltaY)<.395){
      fx=gate.position.x
      fy=gate.position.y
      flash=1
      scoreChanged(++hits)
      dispatchEvent(new Event('bajo:chime'))
      spawn()
    }
    for (let i=0;i<sparks.length;i++) {
      const s=sparks[i], a=i*Math.PI/5, r=.71-.41*flash
      s.visible=flash>0
      s.position.set(fx+Math.sin(a)*r,fy+Math.cos(a)*r,.16)
      s.rotation.z=-a
      s.scale.setScalar(flash)
    }
    return timer>0
  })
  return ()=>{listeners.abort(); view.dispose()}
}
