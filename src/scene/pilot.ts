import { MathUtils } from 'three'
import { buildBajo } from './bajo'
import { stage } from './stage'
import { quality } from './quality'

export type Action = 'spin' | 'wave' | 'love' | 'boost'
export type Pilot = {
  play: boolean
  still: boolean
  color: number
  face: { yaw: number, pitch: number, roll: number } | null
  act?: (action: Action) => void
  wake?: () => void
}

const tau = Math.PI * 2
const {sin, cos} = Math
const clamp = (x: number) => MathUtils.clamp(x,-1,1)

// Camera Y grows down. Positive X rotation lowers the +Z visor, while
// the eye shader uses local Y, which grows up.
export function verticalLook(previous: number, camera: Pilot['face'], pointer: number, dt: number, t: number, drag: number, scroll: number) {
  const y = MathUtils.damp(previous, camera ? clamp(camera.pitch * 2) : pointer, 7, dt)
  return {
    y,
    body: .062 + y*.122 + (camera ? 0 : drag + scroll*.42),
    head: -.053 + (camera ? y*.32 : y*.186 + sin(t*1.38)*.043),
    eyes: -y*.092
  }
}

export function mount(canvas: HTMLCanvasElement, handle: HTMLElement, state: Pilot, fail: () => void) {
  const stage3d = stage(canvas, 4.68, fail)
  const { scene, paint, request } = stage3d
  const {root,head,torso,aerial,left,right} = buildBajo(paint)
  scene.add(root)
  const u = paint.uniforms
  let clock = 0, pan = 0, pitch = 0, speed = 0, scroll = 0, zoom = 1
  let mouseX = 0, mouseY = 0, x = 0, y = 0, dragged = false, hold = false
  let downX = 0, downY = 0, previous = 0, startPitch = 0
  let action: Action = 'wave', age = 10, clicks = 0
  const colors = [[1,.345,.056],[.23,.62,1],[.7,.42,.99],[.95,.97,1]]
  const events = new AbortController()
  const on = { signal: events.signal }

  let awake=9
  const wake=()=>{awake=9;request()}
  state.wake = wake
  if(quality!=='full'){
    window.addEventListener('scroll',()=>{
      if(window.scrollY<=innerHeight*1.25)wake()
    },{signal:events.signal,passive:true})
  }
  state.act = name => {
    action = name
    age = 0
    wake()
    dispatchEvent(new Event('bajo:chime'))
  }
  function click() {
    const sequence: Action[] = ['wave','love','spin','boost']
    state.act?.(sequence[clicks++ % sequence.length])
  }
  handle.addEventListener('pointerdown', e => {
    if (e.button || !e.isPrimary) return
    handle.setPointerCapture(e.pointerId)
    downX = previous = e.clientX
    downY = e.clientY
    startPitch = pitch
    speed = 0
    hold = true
    dragged = false
    wake()
  }, on)
  handle.addEventListener('lostpointercapture', () => { hold = false; request() }, on)
  handle.addEventListener('click', e => { if (!dragged || !e.detail) click() }, on)
  window.addEventListener('pointermove', e => {
    if (!e.isPrimary) return
    mouseX = clamp(e.clientX / innerWidth * 2 - 1)
    mouseY = clamp(e.clientY / innerHeight * 2 - 1)
    if(quality!=='full'&&window.scrollY<innerHeight)wake()
    if (!hold || !handle.hasPointerCapture(e.pointerId)) return
    if (Math.hypot(e.clientX-downX,e.clientY-downY) > 5) dragged = true
    speed = clamp((e.clientX-previous) * .012)
    pan += speed
    pitch = clamp(startPitch + (e.clientY-downY) * .009)*.84
    previous = e.clientX
  }, on)
  handle.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault()
      pan += e.key === 'ArrowLeft' ? -.72 : .72
      wake()
    }
  }, on)
  stage3d.start((_,dt) => {
    const still = state.still, camera = state.face
    if (!still) clock += dt
    age += dt
    const t = clock
    const damp = (a:number,b:number,k=7) => MathUtils.damp(a,b,k,dt)
    x = damp(x, camera ? clamp(-camera.yaw * 2) : still ? 0 : mouseX)
    scroll = still ? 0 : damp(scroll,Math.min(1,window.scrollY / innerHeight),12)
    zoom = damp(zoom,state.play ? 1.09 : 1)
    if (!hold) {
      if (!still) pan += speed * dt * 36
      speed = damp(speed,0,6)
      if (Math.abs(speed) < .009 && !still) {
        pan = damp(pan, Math.round(pan/tau)*tau, 2.25)
        pitch = damp(pitch,0,3.2)
      }
    }
    const pulse = (name: Action, duration: number) => action === name && age < duration ? sin(Math.PI*age/duration)**2 : 0
    const wave = pulse('wave',1.85), love = pulse('love',1.55), boost = pulse('boost',1.35)
    const spin = action === 'spin' && age < 1.25 ? MathUtils.smootherstep(age,0,1.25)*tau : 0
    const look = verticalLook(y, camera, still ? 0 : mouseY, dt, t, pitch, scroll)
    y = look.y
    const bob = sin(t*1.78)*.069
    root.scale.setScalar(zoom * (1-scroll*.31 + .048*love))
    root.rotation.set(look.body, -.21 + pan + x*.29 + spin + scroll*3.4, -.116 + .048*cos(t*1.42) - speed*.42 + boost*.296)
    root.position.set(sin(t*.74)*.06, -.132+bob + boost*.32 - scroll*.33, 0)
    torso.rotation.set(.078 + sin(t*1.78+.5)*.052, -.137, -.053)
    head.rotation.set(look.head, .096+x*.246, .203+sin(t*1.11)*.055+wave*.146-love*.24 + (camera?.roll || 0))
    aerial.rotation.z = .24 + .091*sin(t*2.34) + speed*.45 + wave*.124
    left.shoulder.rotation.set(-.35+.115*cos(t*1.8), .18,-.435-.136*sin(t*1.78+.3)-boost*.39)
    right.shoulder.rotation.set(-.236-.155*cos(t*1.8)-wave*.66,-.18,.606+.111*cos(t*1.78+.3)+wave*(1.52+.26*sin(age*21))+boost*.38)
    left.palm.rotation.z = .15 + .155*cos(t*1.78)
    right.palm.rotation.z = -.14 + wave*sin(age*21)*.43
    u.gaze.value.set(x*.093, look.eyes)
    const blink = Math.min(1, Math.abs((t+1.25)%4.6-2.3)*9)
    u.expression.value.set(blink, Math.min(1,(wave+boost)*3), Math.min(1,love*4))
    const color = colors[state.color]
    const c = u.accent.value
    c.set(damp(c.x,color[0]),damp(c.y,color[1]),damp(c.z,color[2]))
    awake=Math.max(0,awake-dt)
    const active=quality==='full'||state.play||awake>0
    return (!still&&active) || hold || age < 2 || Math.abs(c.x-color[0])+Math.abs(c.y-color[1]) > .004 || Math.abs(zoom-(state.play ? 1.09 : 1))>.001
  })
  return () => {
    events.abort()
    delete state.wake
    delete state.act
    stage3d.dispose()
  }
}
