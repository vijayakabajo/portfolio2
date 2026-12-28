import { useEffect, useRef } from 'react'
import type { Pilot } from '../scene/pilot'

export function SignatureBrandObject({pilot, fallback, onFail}: {pilot:Pilot, fallback:boolean, onFail:()=>void}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const handle = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (fallback) return
    let done = false, dispose: (() => void) | undefined
    const fail = () => { if (!done) onFail() }
    import('../scene/pilot').then(({ mount }) => {
      if (!done) dispose = mount(canvas.current!, handle.current!, pilot, fail)
    }).catch(fail)
    return () => { done = true; dispose?.() }
  },[pilot, fallback, onFail])
  return <div className="stage">
    <div className="underlight" />
    {fallback ? <img className="poster" src="/bajo.png" alt="Bajo, Vijay’s orange robot" /> :
      <><canvas ref={canvas} aria-hidden="true" /><button ref={handle} className="grab" aria-label="Tap to animate Bajo or use left and right keys to turn" /></>}
  </div>
}
