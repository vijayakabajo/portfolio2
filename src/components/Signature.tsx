import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { LuSparkles } from 'react-icons/lu'
import type { SignInput } from '../scene/signatureStage'

const colors=['orange','violet','blue','mint']
export function Signature(){
  const canvas=useRef<HTMLCanvasElement>(null)
  const input=useRef<SignInput>({x:0,y:0,over:false,color:0})
  const [live,setLive]=useState(false)
  const [failed,setFailed]=useState(false)
  const [color,setColor]=useState(0)
  useEffect(()=>{
    if(failed)return
    let cancelled=false,dispose:(()=>void)|undefined
    const fail=()=>{if(!cancelled)setFailed(true)}
    const observer=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting)return
      observer.disconnect()
      import('../scene/signatureStage').then(({mountSign})=>{
        if(!cancelled)dispose=mountSign(canvas.current!,input.current,()=>setLive(true),fail)
      }).catch(fail)
    },{rootMargin:'210px'})
    observer.observe(canvas.current!)
    return ()=>{cancelled=true;observer.disconnect();dispose?.()}
  },[failed])
  function point(e:PointerEvent<HTMLButtonElement>){
    const box=e.currentTarget.querySelector('.sign-art')!.getBoundingClientRect()
    const state=input.current
    state.x=(e.clientX-box.left)/box.width-.5
    state.y=Math.min(.5,Math.max(-.5,(e.clientY-box.top)/box.height-.5))
    state.over=true
    state.request?.()
  }
  function leave(){
    input.current.over=false
    input.current.request?.()
  }
  function flip(){
    const next=(color+1)%colors.length
    input.current.color=next
    input.current.request?.()
    setColor(next)
    dispatchEvent(new Event('bajo:chime'))
  }
  return <button type="button" className="sign" onPointerDown={point} onPointerMove={point}
      onPointerLeave={leave} onPointerCancel={leave} onClick={flip}
      aria-label={'Vijay Singh. Change the '+colors[color]+' lettering to '+colors[(color+1)%colors.length]}>
    <span className="sign-art" aria-hidden="true">
      {!failed&&<canvas ref={canvas}/>}
      {(!live||failed)&&<img src="/signature.png" loading="lazy" alt="" draggable="false"
        style={{filter:'hue-rotate('+[0,241,186,140][color]+'deg)'}}/>}
    </span>
    <span className="sign-hint"><LuSparkles/>{live&&!failed
      ? <><span className="motion-hint">Glide across · Tap to flip</span><span className="static-hint">Tap to change color</span></>
      : 'Tap to change color'}</span>
  </button>
}
