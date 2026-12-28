import { Mesh, PerspectiveCamera, Scene, WebGLRenderer } from 'three'
import { studio } from './paint'
import { cameraPose, track } from './travel'
import { bufferWidth, frameBudget, quality } from './quality'

export function stage(canvas: HTMLCanvasElement, viewHeight: number, fallback: () => void, aspect=1) {
  const renderer = new WebGLRenderer({canvas, antialias: quality!=='lean', alpha: true, powerPreference: 'low-power'})
  const scene = new Scene()
  const travel=track(canvas,request)
  const paint = studio()
  renderer.debug.onShaderError = (gl, _program, vertex, fragment) => {
    console.error('Unable to compile studio material', gl.getShaderInfoLog(vertex), gl.getShaderInfoLog(fragment))
    lost = true
    sync()
    fallback()
  }
  const camera = new PerspectiveCamera(2*Math.atan(viewHeight/16)*180/Math.PI,aspect,.1,30)
  camera.position.z = 8
  const budget=frameBudget()
  let frame = 0, last = 0, elapsed = 0, scale = 1, visible = false, lost = false
  let render: (time: number, dt: number) => boolean
  function resize() {
    const size = bufferWidth(canvas.clientWidth,devicePixelRatio,aspect,quality,scale)
    const height=Math.round(size/aspect)
    if (height>0 && (size!==canvas.width || height!==canvas.height)) renderer.setSize(size,height,false)
    request()
  }
  function draw(now: number) {
    frame = 0
    const cost = last ? now - last : 0
    const dt = last ? Math.min(.05, cost / 1000) : 1/60
    last = now
    elapsed += dt
    const next=budget(cost)
    if(next!==undefined){scale=next;resize()}
    paint.uniforms.lightMode.value = Number(document.documentElement.classList.contains('light'))
    if(travel.depth!==0 || scene.position.z!==0){
      const pose=cameraPose(travel.depth)
      scene.rotation.set(pose.pitch,pose.yaw,pose.roll)
      scene.position.z=pose.z
    }
    const animate = render(elapsed, dt)
    renderer.render(scene, camera)
    if (animate) request()
    else last = 0
  }
  function request() {
    if (!frame && visible && !document.hidden && !lost && render) frame = requestAnimationFrame(draw)
  }
  function sync() {
    if (!visible || document.hidden || lost) {
      cancelAnimationFrame(frame)
      frame = last = 0
    } else request()
  }
  function onLost(e: Event) { e.preventDefault(); lost = true; sync(); fallback() }
  const visibility = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync() })
  const sizing = new ResizeObserver(resize)
  const theme = new MutationObserver(request)
  theme.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
  sizing.observe(canvas)
  visibility.observe(canvas)
  document.addEventListener('visibilitychange', sync)
  canvas.addEventListener('webglcontextlost', onLost)
  return {
    scene, paint, request,
    start(fn: typeof render) { render = fn; resize() },
    dispose() {
      delete travel.request
      theme.disconnect()
      sizing.disconnect()
      visibility.disconnect()
      document.removeEventListener('visibilitychange', sync)
      canvas.removeEventListener('webglcontextlost', onLost)
      cancelAnimationFrame(frame)
      scene.traverse(obj => { if (obj instanceof Mesh) obj.geometry.dispose() })
      paint.dispose()
      renderer.dispose()
    }
  }
}
