import { MathUtils, type Material } from 'three'
import { stage } from './stage'
import { crawler } from './crawler'
import { delivery } from './delivery'
import { market } from './market'
import { municipal } from './municipal'
import { quality } from './quality'

export type Exhibit = { index:number, exploded:boolean, request?:()=>void }
export const colors = [[1,.345,.056],[1,.69,.18],[.65,.49,1],[.22,.61,1]]
const builders = [crawler, delivery, market, municipal]

export function piece(id:number, material:Material) {
  return builders[id](material)
}

export function mount(canvas: HTMLCanvasElement, model: Exhibit, fail:()=>void) {
  const view=stage(canvas,4.25,fail)
  const pieces=new Map<number,ReturnType<typeof piece>>()
  const still=matchMedia('(prefers-reduced-motion: reduce)')
  let last=-1, age=1, gap=0, x=0, y=0, dx=0, dy=0, awake=6
  let disposed=false
  const wake=()=>{awake=6;view.request()}
  const prepare=(index:number)=>{
    if(!pieces.has(index))pieces.set(index,piece(index,view.paint))
  }
  // Work is mounted ahead of the viewport. Prepare the selected model
  // first, then fill the remaining small cache in separate idle periods.
  function warm(idle:IdleDeadline){
    if(disposed||document.hidden)return
    if(!idle.didTimeout&&idle.timeRemaining()<9&&pieces.has(model.index))return
    if(!pieces.has(model.index))prepare(model.index)
    else{
      const next=builders.findIndex((_,i)=>!pieces.has(i))
      if(next<0)return
      prepare(next)
    }
    if(pieces.size<builders.length&&typeof requestIdleCallback==='function')requestIdleCallback(warm)
  }
  if(typeof requestIdleCallback==='function')requestIdleCallback(warm,{timeout:180})
  else prepare(model.index)
  function hover(e:PointerEvent) {
    dx=e.offsetX/canvas.clientWidth-.5
    dy=e.offsetY/canvas.clientHeight-.5
    wake()
  }
  function reset() { dx=dy=0;wake() }
  canvas.addEventListener('pointermove',hover)
  canvas.addEventListener('pointerleave',reset)
  model.request=wake
  still.addEventListener('change',wake)
  view.start((time,dt)=>{
    if(model.index!==last){
      if (last!==-1) view.scene.remove(pieces.get(last)!.root)
      last=model.index
      prepare(last)
      view.scene.add(pieces.get(last)!.root)
      view.paint.uniforms.accent.value.set(...colors[last] as [number,number,number])
      age=0
    }
    const item=pieces.get(last)!
    age=still.matches?1:Math.min(1,age+dt*1.9)
    const enter=(1-age)**3
    x=MathUtils.damp(x,dx,6,dt)
    y=MathUtils.damp(y,dy,6,dt)
    gap=still.matches ? +model.exploded : MathUtils.damp(gap,+model.exploded,7,dt)
    const t=still.matches?0:time
    item.animate(t, gap, still.matches ? 0 : x, still.matches ? 0 : y, enter)
    awake=Math.max(0,awake-dt)
    return !still.matches&&(quality==='full'||awake>0)
  })
  return () => {
    disposed=true
    delete model.request
    still.removeEventListener('change',wake)
    canvas.removeEventListener('pointermove',hover)
    canvas.removeEventListener('pointerleave',reset)
    pieces.forEach(p=>view.scene.add(p.root))
    view.dispose()
  }
}
