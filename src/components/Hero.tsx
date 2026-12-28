import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { SignatureBrandObject } from './SignatureBrandObject'
import { Link } from 'react-router-dom'
import { LuGamepad2, LuX, LuGlobe, LuFileText, LuCamera, LuCameraOff, LuPause, LuPlay } from 'react-icons/lu'
import { useFaceTracking } from '../hooks/useFaceTracking'
import type { Pilot, Action } from '../scene/pilot'

const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const Flight = lazy(() => import('./Flight'))
const clock = new Intl.DateTimeFormat('en-GB', { timeZone:'Asia/Kolkata', hour:'2-digit',minute:'2-digit',hour12:false })
function LocalTime() {
  const [time, setTime] = useState(clock.format(new Date()))
  useEffect(() => {
    const id = setInterval(() => setTime(clock.format(new Date())), 10000)
    return () => clearInterval(id)
  }, [])
  return <span className="location"><LuGlobe /> India <i /> {time} IST</span>
}

const palette = ['Orange','Blue','Violet','Pearl']
const moves: Action[] = ['wave','spin','love','boost']

function NameWord({name}:{name:'Vijay'|'Singh'}){
  const canvas=useRef<HTMLCanvasElement>(null)
  useEffect(()=>{
    const node=canvas.current!
    let cancelled=false,dispose:(()=>void)|undefined
    const fallback=()=>{delete node.dataset.live}
    import('../scene/wordStage').then(({mountWord})=>{
      if(!cancelled)dispose=mountWord(node,name,fallback)
    }).catch(fallback)
    return ()=>{cancelled=true;dispose?.();fallback()}
  },[name])
  return <span>{name}<canvas ref={canvas} aria-hidden="true"/></span>
}

export function Hero() {
  const toggle = useRef<HTMLButtonElement>(null)
  const [play,setPlay] = useState(false)
  const [game,setGame] = useState(false)
  const [still,setStill] = useState(reduced.matches)
  const [color,setColor] = useState(0)
  const [fallback,setFallback] = useState(false)
  const [pilot] = useState<Pilot>(() => ({play:false, still: reduced.matches, color:0, face:null}))
  const camera = useFaceTracking(pilot, play && !fallback && !still && !game)
  const onFail = useCallback(() => { setFallback(true); setPlay(false) },[])

  useEffect(() => {
    Object.assign(pilot, { play, still:still || game, color })
    pilot.wake?.()
    if (game) return
    const keyboard = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.altKey || e.metaKey || window.scrollY > innerHeight*.5 || fallback) return
      if (e.key === 'Escape' && play) { setPlay(false); toggle.current?.focus() }
      if (e.key.toLowerCase() === 'p') setPlay(!play)
      if (play && /^[1-4]$/.test(e.key)) pilot.act?.(moves[Number(e.key)-1])
    }
    const close = () => { if (window.scrollY > innerHeight*.48) setPlay(false) }
    const motion = () => setStill(reduced.matches)
    window.addEventListener('keydown', keyboard)
    if (play) window.addEventListener('scroll', close, {passive:true})
    reduced.addEventListener('change',motion)
    return () => {
      window.removeEventListener('keydown',keyboard)
      window.removeEventListener('scroll',close)
      reduced.removeEventListener('change',motion)
    }
  },[pilot, play, still, color, fallback, game])

  return <section id="home" className={'hero' + (play ? ' playing' : '') + (still ? ' still' : '')}>
    <div className="sky" aria-hidden="true">
      <div className="specks" />
      <div className="orbit"><i /><i /></div>
      <div className="orbit outer"><i /></div>
      <span className="spark a" /><span className="spark b" /><span className="spark c" />
    </div>
    <div className="hero-title">
      <div className="intro"><span className="role"><span className="sunburst" />Software Engineer</span><LocalTime /></div>
      <h1 aria-label="Vijay Singh"><NameWord name="Vijay"/> <NameWord name="Singh"/></h1>
    </div>
    <SignatureBrandObject pilot={pilot} fallback={fallback} onFail={onFail} />
    {play && <div className="play-panel" id="pilot">
      <div className="paint" aria-label="Paint color" role="group">
        {palette.map((name,i) => <button key={name} aria-label={name} title={name} aria-pressed={color===i} onClick={() => setColor(i)}><span /></button>)}
      </div>
      <div className="moves">
        {moves.map((move,i) => <button key={move} title={move+' ('+(i+1)+')'} onClick={() => pilot.act?.(move)}>{move}</button>)}
      </div>
      <div className="play-options">
        <button className="flight-cta" onClick={()=>setGame(true)}>Orbit Run</button>
        <button className="round" aria-label={still?'Resume motion':'Pause motion'} title={still?'Resume motion':'Pause motion'} onClick={() => setStill(!still)}>{still ? <LuPlay /> : <LuPause />}</button>
        {location.protocol !== 'file:' && <button className="round" disabled={still} title="Mirror my head movements using the camera" aria-label="Mirror my head movements using the camera" aria-pressed={camera.status==='on'||camera.status==='starting'} onClick={camera.toggle}>{camera.status==='on' ? <LuCameraOff /> : <LuCamera />}</button>}
      </div>
      {camera.status==='on' ? <div className="camera-tools" role="group" aria-label="Head tracking">
        <button onClick={camera.center} title="Look straight ahead and set the neutral position">Recenter</button>
        <button onClick={camera.invert} aria-pressed={camera.inverted}>Invert Y</button>
      </div> : <div className="instructions" role="status">{camera.status==='failed' ? 'Camera unavailable. Drag to steer instead.' : camera.status==='starting' ? 'Look straight ahead while the camera starts…' : 'Drag to turn Bajo or tap for a surprise'}</div>}
    </div>}
    {game && <Suspense fallback={<span className="loading">Loading Orbit Run…</span>}><Flight close={()=>setGame(false)} /></Suspense>}
    <div className="hero-bottom">
      <a className="pill resume" href="/Vijay_Singh_Resume.pdf" download><LuFileText />Résumé</a>
      <Link className="scroll" to="/#work"><span className="mouse" />Scroll to explore</Link>
      {fallback ? <Link className="pill accent" to="/#contact">Get in touch</Link> :
        <button ref={toggle} className="pill accent" aria-expanded={play} aria-controls={play ? 'pilot' : undefined} onClick={() => setPlay(!play)}>
          {play ? <><LuX />Exit play</> : <><LuGamepad2 />Play mode</>}
        </button>}
    </div>
  </section>
}
