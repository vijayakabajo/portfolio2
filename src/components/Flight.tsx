import { useEffect, useRef, useState } from 'react'
import { LuX } from 'react-icons/lu'
import { duration, flight } from '../scene/flight'

export default function Flight({close}:{close:()=>void}) {
  const dialog=useRef<HTMLDialogElement>(null)
  const canvas=useRef<HTMLCanvasElement>(null)
  const [points,score]=useState(0)
  const [best,record]=useState(()=>{
    try { return Number(localStorage.getItem('bajo-best')) || 0 } catch { return 0 }
  })
  const [time,tick]=useState(duration)
  const [round,start]=useState(0)
  const [failed,fail]=useState(false)
  const playing=round>0 && time>0 && !failed
  useEffect(()=>{
    const element=dialog.current!
    element.showModal()
    return ()=>element.close()
  },[])
  useEffect(()=>{
    if (!playing) return
    try { return flight(canvas.current!,score,tick,()=>fail(true)) }
    catch { fail(true) }
  },[round,playing])
  useEffect(()=>{
    if (time===0 && points>best) {
      record(points)
      try { localStorage.setItem('bajo-best',String(points)) } catch { /* Private mode. */ }
    }
  },[time,points,best])
  return <dialog className="flight" ref={dialog} aria-label="Orbit Run" onCancel={close}>
    <div className="hud"><span>Orbit Run</span><span>{time}s</span><span>{points} rings</span>
      <button className="round" aria-label="Close game" onClick={close}><LuX /></button></div>
    <div className="arena">
      {playing ? <canvas ref={canvas} aria-label="Collect rings by moving or using the arrow keys" /> :
        <div className="launch">
          <h2>{failed?'Flight unavailable':round ? points+' rings' : 'Orbit Run'}</h2>
          {!failed && <>
            <p>Collect as many rings as you can in 30 seconds. Move your pointer, drag or use the arrow keys to fly.</p>
            <button className="pill accent" autoFocus onClick={()=>{score(0);tick(duration);start(round+1)}}>{round?'Play again':'Start flight'}</button>
            <span>Personal best · {best}</span>
          </>}
        </div>}
    </div>
  </dialog>
}
