import { MathUtils } from 'three'
import { stage } from './stage'
import { workstation, deskHeight } from './workstation'
import { voyage, skyHeight, worlds } from './voyage'
import { courier, mailHeight, type Draft } from './courier'

export type ProfileKind = 'desk' | 'rocket' | 'mail'
export interface Controls {
  index:number
  dragging:boolean
  held:boolean
  yaw:number
  pitch:number
  draft?:Draft
  request?:()=>void
}

// Keep the frame loop independent of React. After the short ambient sequence,
// a gesture, selection, theme or resize is needed to draw again.
export function motion(input:Controls) {
  let active=5, selection=-1, progress=0, yaw=0, pitch=0, boost=0
  function wake() { active=5 }
  function step(dt:number,quiet:boolean) {
    if(selection!==input.index){
      selection=input.index
      progress=0
      wake()
    }
    progress=quiet ? 1 : Math.min(1,progress+dt*1.46)
    const follow=input.dragging?22:8
    const targetYaw=quiet&&!input.dragging ? 0 : input.yaw
    const targetPitch=quiet&&!input.dragging ? 0 : input.pitch
    // Release towards the nearest complete revolution, even after several spins.
    if (!input.dragging) yaw-=Math.round((yaw-targetYaw)/(Math.PI*2))*Math.PI*2
    yaw=quiet ? targetYaw : MathUtils.damp(yaw,targetYaw,follow,dt)
    pitch=quiet ? targetPitch : MathUtils.damp(pitch,targetPitch,follow,dt)
    boost=quiet ? Number(input.held) : MathUtils.damp(boost,Number(input.held),12,dt)
    active=quiet ? 0 : input.held ? 5 : Math.max(0,active-dt)
    return {index:selection,progress,yaw,pitch,boost,moving:active>0}
  }
  return {wake,step}
}

export function mount(canvas:HTMLCanvasElement, kind:ProfileKind, input:Controls, ready:()=>void, fail:()=>void) {
  const desk=kind==='desk'
  const draft=input.draft
  const view=stage(canvas,desk?deskHeight:kind==='mail'?mailHeight:skyHeight,fail)
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const animator=motion(input)
  const wake=()=>{animator.wake();view.request()}
  let disposed=false, lastPulse=0, tap=0

  // Allocate the baked geometry in batches ahead of the visible section.
  const pause=()=>new Promise<void>((resolve,reject)=>{
    const resume=()=>{ if(disposed) reject(); else resolve() }
    if(typeof requestIdleCallback==='function') requestIdleCallback(resume,{timeout:60})
    else setTimeout(resume,0)
  })
  const build=desk?workstation:kind==='mail'?courier:voyage
  build(view.paint,pause).then(rig=>{
    if(disposed) return
    input.request=wake
    if(draft)draft.request=wake
    reduced.addEventListener('change',wake)
    view.scene.add(rig.root)
    view.start((time,dt)=>{
      const {yaw,pitch,progress,index,boost,moving}=animator.step(dt,reduced.matches)
      const t=reduced.matches ? .42 : time
      if(draft){
        const {focus,status,valid,pulse}=draft
        const typing=focus>=0
        const flying=status==='sending'
        if(lastPulse!==pulse){tap=1; lastPulse=pulse}
        tap=reduced.matches?0:MathUtils.damp(tap,0,9,dt)
        const {gaze,expression}=view.paint.uniforms
        gaze.value.set(typing ? .119 : .116*Math.sin(yaw),typing ? .065-.095*focus : -pitch*.38)
        const blink=moving?Math.min(1,11*Math.abs(t%3.46-2.4)):1
        expression.value.set(blink,Math.min(1,tap*.34+boost),index===3?1:0)
        const mask=flying&&!reduced.matches ? 1<<(Math.floor(t*6)%3) : valid
        rig.pose(t,index,progress,yaw,pitch,flying?1:boost,mask,focus,tap)
        return moving||(flying&&!reduced.matches)
      }
      if(!desk){
        const [r,g,b]=worlds[index].livery
        const {accent,gaze,expression}=view.paint.uniforms
        accent.value.set(r,g,b)
        gaze.value.set(.12*Math.sin(yaw),-.42*pitch)
        const blink=moving?Math.min(1,12*Math.abs((t+1.8)%3.25-1)):1
        expression.value.set(blink,Math.min(1,Math.sin(progress*Math.PI)**4+boost),0)
      }
      rig.pose(t,index,progress,yaw,pitch,boost)
      return moving
    })
    ready()
  }).catch(()=>{ if(!disposed) fail() })
  return ()=>{
    disposed=true
    delete input.request
    if(draft)delete draft.request
    reduced.removeEventListener('change',wake)
    view.dispose()
  }
}
