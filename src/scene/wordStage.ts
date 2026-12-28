import { MathUtils } from 'three'
import { heroWord, wordHeight, wordWidth, type Word } from './signature'
import { stage } from './stage'

const clamp=(v:number)=>MathUtils.clamp(v,-1,1)
export function mountWord(canvas:HTMLCanvasElement,name:Word,fail:()=>void){
  const view=stage(canvas,wordHeight,fail,wordWidth/wordHeight)
  const word=heroWord(view.paint,name)
  view.paint.defines.LETTERING=1
  view.scene.add(word.root)
  const hero=canvas.closest('.hero')!
  const sibling=hero.querySelectorAll('h1 canvas')[name==='Vijay'?1:0]
  const offset=name==='Vijay'?wordWidth:-wordWidth
  const events=new AbortController()
  const passive={signal:events.signal,passive:true}
  let pan=0,tilt=0,x=0,y=0,lift=0
  let pointer:PointerEvent|null=null,dirty=false,pressed=false
  let aimX=0,aimY=0,toPan=0,toTilt=0,toLift=0
  function move(e:PointerEvent){
    if(!e.isPrimary||window.scrollY>=innerHeight||hero.matches('.playing,.still'))return
    pointer=e
    dirty=true
    pressed||=e.type==='pointerdown'
    view.request()
  }
  function leave(){
    if(!pointer)return
    pointer=null
    pressed=dirty=false
    toLift=toPan=toTilt=0
    view.request()
  }
  window.addEventListener('pointermove',move,passive)
  window.addEventListener('pointerdown',move,passive)
  window.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse'&&!pressed)leave()},passive)
  window.addEventListener('pointercancel',leave,passive)
  document.addEventListener('pointerleave',leave,passive)
  window.addEventListener('blur',leave,passive)
  window.addEventListener('scroll',leave,passive)
  const mode=new MutationObserver(()=>{leave();view.request()})
  mode.observe(hero,{attributes:true,attributeFilter:['class']})
  view.start((_,dt)=>{
    const quiet=hero.matches('.playing,.still')
    if(quiet)pan=tilt=lift=0
    if(dirty&&pointer&&!quiet){
      dirty=false
      const box=canvas.getBoundingClientRect()
      if(!box.width||!box.height)return false
      let u=((pointer.clientX-box.left)/box.width-.5)*wordWidth
      let v=(.5-(pointer.clientY-box.top)/box.height)*wordHeight
      toPan=clamp(pointer.clientX/innerWidth*2-1)
      toTilt=clamp(pointer.clientY/innerHeight*2-1)
      // Both canvases share one virtual line of type, even when the two
      // words stack on phones. The wave travels across the gap in order.
      let inside=Math.abs(u)<wordWidth/2&&Math.abs(v)<.8
      if(!inside&&sibling){
        const other=sibling.getBoundingClientRect()
        if(other.width&&other.height){
          const localX=((pointer.clientX-other.left)/other.width-.5)*wordWidth
          v=(.5-(pointer.clientY-other.top)/other.height)*wordHeight
          inside=Math.abs(localX)<wordWidth/2&&Math.abs(v)<.8
          u=localX+offset
        }
      }
      toLift=inside?1:0
      if(inside){
        aimX=u
        aimY=MathUtils.clamp(v,-.55,.55)
        if(lift<.002){x=u;y=aimY}
        if(pressed)lift=1
      }
      if(pressed&&pointer.pointerType!=='mouse')leave()
      pressed=false
    }
    const follow=(a:number,b:number)=>MathUtils.damp(a,b,16,dt)
    x=follow(x,aimX)
    y=follow(y,aimY)
    pan=follow(pan,toPan)
    tilt=follow(tilt,toTilt)
    lift=follow(lift,toLift)
    const waving=word.pose(x,-y,lift,pan,tilt,!!view.paint.uniforms.lightMode.value,quiet?0:dt)
    if(!canvas.dataset.live)canvas.dataset.live='true'
    return !quiet&&(waving||Math.abs(lift-toLift)+Math.abs(pan-toPan)+Math.abs(tilt-toTilt)+Math.abs(x-aimX)+Math.abs(y-aimY)>.002)
  })
  return ()=>{
    mode.disconnect()
    events.abort()
    view.dispose()
  }
}
