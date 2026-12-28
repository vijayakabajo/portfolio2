import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { LuMoveHorizontal } from 'react-icons/lu'
import type { Controls, ProfileKind } from '../scene/profile'
import type { Draft } from '../scene/courier'

export function useSelection() {
  const [index,setIndex]=useState(0)
  function select(i:number){
    if(i!==index) dispatchEvent(new Event('bajo:chime'))
    setIndex(i)
  }
  return {index,select}
}

type Props={
  kind:ProfileKind
  index:number
  count:number
  select:(index:number)=>void
  poster:string
  description:string
  draft?:Draft
}

export function ProfileScene({kind,index,count,select,poster,description,draft}:Props){
  const [ready,setReady]=useState(false)
  const [failure,setFailure]=useState(false)
  const [slow,setSlow]=useState(false)
  const canvas=useRef<HTMLCanvasElement>(null)
  const input=useRef<Controls>({index,yaw:0,pitch:0,dragging:false,held:false,draft})
  const holdTimer=useRef<number | undefined>(undefined)
  const gesture=useRef({id:-1,x:0,y:0,moved:false})

  useEffect(()=>{
    if(failure)return
    let cancelled=false, dispose:(()=>void)|undefined
    let timeout:number|undefined
    const fail=()=>{if(!cancelled)setFailure(true)}
    const observer=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting)return
      observer.disconnect()
      // Normal WebGL visits shouldn't have to download any of the PNGs.
      timeout=window.setTimeout(()=>setSlow(true),650)
      import('../scene/profile').then(({mount})=>{
        if(!cancelled) dispose=mount(canvas.current!,kind,input.current,()=>{
          window.clearTimeout(timeout)
          setReady(true)
        },fail)
      }).catch(fail)
    },{rootMargin:'450px'})
    observer.observe(canvas.current!)
    return ()=>{cancelled=true;window.clearTimeout(timeout);observer.disconnect();dispose?.()}
  },[kind,failure])

  useEffect(()=>{
    input.current.index=index
    input.current.request?.()
  },[index])

  function hold(){
    if(!ready||failure)return
    window.clearTimeout(holdTimer.current)
    holdTimer.current=window.setTimeout(()=>{
      input.current.held=true
      gesture.current.moved=true
      input.current.request?.()
      dispatchEvent(new Event('bajo:chime'))
    },380)
  }
  function reset(){
    window.clearTimeout(holdTimer.current)
    const ctrl=input.current
    ctrl.held=ctrl.dragging=false
    ctrl.yaw=ctrl.pitch=0
    ctrl.request?.()
  }
  useEffect(()=>{
    window.addEventListener('blur',reset)
    return ()=>{window.clearTimeout(holdTimer.current);window.removeEventListener('blur',reset)}
  },[])
  function press(e:PointerEvent<HTMLButtonElement>){
    if(!e.isPrimary||e.button!==0)return
    gesture.current={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false}
    e.currentTarget.setPointerCapture(e.pointerId)
    input.current.dragging=true
    input.current.request?.()
    hold()
  }
  function move(e:PointerEvent<HTMLButtonElement>){
    if(!e.isPrimary)return
    const ctrl=input.current
    const drag=gesture.current
    const rect=e.currentTarget.getBoundingClientRect()
    if(ctrl.dragging){
      if(drag.id!==e.pointerId)return
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y
      if(Math.abs(dx)+Math.abs(dy)>6){
        drag.moved=true
        window.clearTimeout(holdTimer.current)
      }
      if(!drag.moved)return
      ctrl.yaw=dx*6.28/rect.width
      ctrl.pitch=Math.max(-.18,Math.min(.18,dy/rect.height))
    }else{
      ctrl.yaw=((e.clientX-rect.left)/rect.width-.5)*.38
      ctrl.pitch=((e.clientY-rect.top)/rect.height-.5)*.12
    }
    ctrl.request?.()
  }
  function release(e:PointerEvent<HTMLButtonElement>){
    const ctrl=input.current
    if(ctrl.dragging&&e.pointerId!==gesture.current.id)return
    reset()
  }
  const action=kind==='desk'?'Switch skill':kind==='mail'?'Change stamp':'Next role'
  const bonus=kind==='desk'?'surprise':kind==='mail'?'flight':'boost'
  return <button type="button" className={'profile-scene '+kind} aria-label={description+'. '+action+(ready&&!failure?'. Hold Space for '+bonus:'')}
    aria-keyshortcuts="ArrowLeft ArrowRight" data-live={ready&&!failure}
    onBlur={reset}
    onContextMenu={e=>{if(input.current.dragging)e.preventDefault()}}
    onPointerDown={press} onPointerMove={move} onPointerLeave={release}
    onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release}
    onClick={e=>{if(!e.detail||!gesture.current.moved) select(index>=count?0:(index+1)%count)}}
    onKeyDown={e=>{
      if(e.key===' '&&!e.repeat)hold()
      if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
        e.preventDefault()
        select((index+count+(e.key==='ArrowRight'?1:-1))%count)
      }
    }}
    onKeyUp={e=>{
      if(e.key!==' ')return
      if(input.current.held)e.preventDefault()
      reset()
    }}>
    <span className="scene-space">
      {(failure||(slow&&!ready))&&<img key={poster} src={poster} alt="" loading="lazy" draggable="false" />}
      {!failure&&<canvas ref={canvas} aria-hidden="true"/>}
    </span>
    <span className="scene-hint" aria-hidden="true">
      {ready&&!failure
        ? <><LuMoveHorizontal/> Spin <i/>{kind==='mail'?'Tap to stamp':'Tap to switch'}<i/>Hold for {bonus}</>
        : action}
    </span>
  </button>
}
