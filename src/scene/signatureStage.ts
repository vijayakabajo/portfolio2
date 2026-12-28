import { MathUtils } from 'three'
import { signature, signHeight, signWidth, finishes } from './signature'
import { stage } from './stage'

export type SignInput={
  x:number, y:number, over:boolean, color:number, request?:()=>void
}

export function mountSign(canvas:HTMLCanvasElement,input:SignInput,ready:()=>void,fail:()=>void){
  const view=stage(canvas,signHeight,fail,signWidth/signHeight)
  const sign=signature(view.paint)
  view.paint.defines.LETTERING=1
  view.scene.add(sign.root)
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let x=0,y=0,amount=0,age=1.8,origin=0,last=input.color
  let pending:number|undefined
  const accent=view.paint.uniforms.accent.value
  input.request=view.request
  reduced.addEventListener('change',view.request)
  view.start((_,dt)=>{
    const quiet=reduced.matches
    if(last!==input.color){
      last=input.color
      pending=input.over?input.x*signWidth:0
    }
    if(pending!==undefined&&age>=1.2){
      age=0
      origin=pending
      pending=undefined
    }
    const target=quiet?0:Number(input.over)
    const [r,g,b]=finishes[last]
    const blend=quiet?1:1-Math.exp(-13*dt)
    accent.set(accent.x+(r-accent.x)*blend,accent.y+(g-accent.y)*blend,accent.z+(b-accent.z)*blend)
    age=quiet?2:age+dt
    if(input.over&&amount<.002)x=input.x*signWidth
    x=MathUtils.damp(x,input.x*signWidth,18,dt)
    y=MathUtils.damp(y,input.y,15,dt)
    amount=quiet?0:MathUtils.damp(amount,target,15,dt)
    const waving=sign.pose(x,y,amount,age,origin,Boolean(view.paint.uniforms.lightMode.value),quiet?0:dt)
    return !quiet&&(waving||age<1.23||pending!==undefined||Math.abs(amount-target)>.001||
      (input.over&&(Math.abs(x-input.x*signWidth)>.001||Math.abs(y-input.y)>.001)))
  })
  ready()
  return ()=>{
    reduced.removeEventListener('change',view.request)
    delete input.request
    view.dispose()
  }
}
