import { useLayoutEffect, useRef } from 'react'
import { clamp, passage, smooth, steer, turn } from '../scene/travel'
import { density, drawOrbits, type OrbitFrame } from '../scene/orbits'
import { quality } from '../scene/quality'

// Measure the layout, never the transformed pixels. A changing card or a
// late font can shift later stops without changing window dimensions.
function topOf(node:HTMLElement){
  let top=0
  for(let item:HTMLElement|null=node; item; item=item.offsetParent as HTMLElement|null){
    top+=item.offsetTop
  }
  return top
}

function connect(canvas:HTMLCanvasElement){
  const context=canvas.getContext('2d',{alpha:true})
  const root=document.documentElement
  const hero=document.querySelector<HTMLElement>('#home')!
  const compact=matchMedia('(max-width:760px), (pointer:coarse)')
  const reduced=matchMedia('(prefers-reduced-motion:reduce)')
  const state:OrbitFrame={width:0,height:0,scroll:0,speed:0,x:0,y:0,light:false,compact:false,crossings:[]}
  const all=(selector:string)=>Array.from(document.querySelectorAll<HTMLElement>(selector))
  const edges=all('#work,#about,#experience,#contact,.signoff')
  const tracks=all('.block-section .display,.exhibit,.profile-scene,.project-list,.studio-copy,.career-path,#role-detail,.mail-trail,.sign-art').map(el=>({
    el,mid:0,size:0,
    type:el.matches('.display')?'heading':el.matches('.exhibit,.profile-scene')?'model':
         el.matches('.sign-art')?'signature':el.matches('.mail-trail')?'path':'copy',
    side:el.closest('#about')?1:-1,
    last:NaN
  }))
  let frame=0,dirty=true,last=0,mouseX=0,mouseY=0,heroHeight=0
  let previousScroll=window.scrollY,previousHero='',previousPointer=''
  const theme=new MutationObserver(schedule)
  const observer=new ResizeObserver(invalidate)

  function measure(){
    const width=canvas.clientWidth,height=canvas.clientHeight
    state.width=width
    state.height=height
    state.compact=compact.matches||quality==='lean'
    const dpr=density(width,height,devicePixelRatio,state.compact)
    const w=Math.round(width*dpr),h=Math.round(height*dpr)
    if(canvas.width!==w||canvas.height!==h){
      canvas.width=w
      canvas.height=h
      context?.setTransform(dpr,0,0,dpr,0,0)
    }
    heroHeight=hero.offsetHeight
    for(const item of tracks){
      const anchor=item.type==='path'?item.el.parentElement!:item.el
      item.size=anchor.offsetHeight
      item.mid=topOf(anchor)+item.size/2
      item.last=NaN
    }
    state.crossings=edges.map((edge,i)=>{
      const space=Number.parseFloat(getComputedStyle(edge).paddingTop)
      return {top:topOf(edge)+(i===0?space*.29:0),space}
    })
    dirty=false
  }
  function paintTrack(track:typeof tracks[number]){
    const {el,mid,size,type,side}=track
    const {height,scroll,compact}=state
    const relative=mid-scroll
    const p=passage(relative,size,height)
    if(track.last===p)return
    track.last=p
    const depth=turn(p)
    const range=compact ? .66 : 1
    const style=el.style
    if(type==='heading'){
      const entry=smooth((relative/height-.64)/.438)
      const exit=smooth((.135-relative/height)/.245)
      style.setProperty('--arrival',entry.toFixed(4))
      style.setProperty('--departure',exit.toFixed(4))
      return
    }
    if(type==='model'){
      const base=el.querySelector('canvas')
      if(base)steer(base,side*depth*range)
      // The artwork drifts independently from its controls and background.
      const art=el.querySelector<HTMLElement>('.scene-space')??el
      const drift=clamp(size*.089,12,compact?22:54)*range
      art.style.setProperty('--depth',(p*range).toFixed(4))
      art.style.transform='translate3d('+(side*depth*drift).toFixed(2)+'px,'+(-p*drift).toFixed(2)+'px,0)'
        +' rotate('+(-side*depth*6*range).toFixed(2)+'deg) scale('+(1-Math.abs(depth)*.106*range).toFixed(4)+')'
      return
    }
    if(type==='path'){
      style.translate='0 '+(p*14).toFixed(2)+'%'
      style.rotate=(p*16).toFixed(2)+'deg'
      return
    }
    if(type==='signature'){
      const arrive=smooth((relative/height-.75)/.35)
      style.transform='perspective(1100px) rotateX('+(-arrive*42*range).toFixed(2)+'deg) scale('+(1-arrive*.12).toFixed(4)+')'
      return
    }
    // Text is flat through the reading area. Never shift the form or its inputs.
    const fringe=turn(Math.sign(p)*Math.max(0,(Math.abs(p)-.28)/.72))
    style.translate='0 '+(fringe*range*30).toFixed(2)+'px'
    style.opacity=(1-.32*Math.abs(fringe)).toFixed(3)
  }

  function draw(now:number){
    frame=0
    if(document.hidden)return
    if(dirty)measure()
    if(!state.width||!state.height)return
    const elapsed=last?clamp(now-last,6,48):16
    last=now
    const blend=1-Math.exp(-elapsed/78)
    const scroll=Math.max(0,window.scrollY)
    const delta=scroll-previousScroll
    previousScroll=scroll
    state.scroll=scroll
    state.light=root.classList.contains('light')
    state.speed+=(clamp(delta*1.42/elapsed,-1,1)-state.speed)*blend
    state.x+=(mouseX-state.x)*blend
    state.y+=(mouseY-state.y)*blend
    const retreat=smooth(scroll/heroHeight)
    const out=retreat.toFixed(4)
    if(previousHero!==out){
      hero.style.setProperty('--retreat',out)
      previousHero=out
    }
    if(scroll<heroHeight){
      const pointer=state.x.toFixed(3)+' '+state.y.toFixed(3)
      if(pointer!==previousPointer){
        hero.style.setProperty('--pan-x',state.x.toFixed(3))
        hero.style.setProperty('--pan-y',state.y.toFixed(3))
        previousPointer=pointer
      }
    }
    for(const track of tracks)paintTrack(track)
    if(context)drawOrbits(context,state)
    if(Math.abs(state.speed)>.015||Math.abs(mouseX-state.x)+Math.abs(mouseY-state.y)>.002)schedule()
    else last=0
  }
  function schedule(){
    if(!frame&&!document.hidden&&!reduced.matches)frame=requestAnimationFrame(draw)
  }
  function invalidate(){dirty=true;schedule()}
  function move(e:PointerEvent){
    if(e.pointerType!=='mouse'||state.compact||!e.isPrimary||!state.width||!state.height)return
    mouseX=2*e.clientX/state.width-1
    mouseY=2*e.clientY/state.height-1
    schedule()
  }
  function center(){mouseX=mouseY=0;schedule()}
  function clear(){
    cancelAnimationFrame(frame)
    frame=last=0
    previousHero=previousPointer=''
    for(const key of ['--retreat','--pan-x','--pan-y'])hero.style.removeProperty(key)
    for(const {el} of tracks){
      const subject=el.querySelector<HTMLElement>('.scene-space')??el
      subject.style.removeProperty('transform')
      subject.style.removeProperty('--depth')
      for(const prop of ['--arrival','--departure','translate','rotate','opacity'])el.style.removeProperty(prop)
      const model=el.querySelector('canvas')
      if(model)steer(model,0)
    }
  }
  function mode(){
    clear()
    for(const track of tracks)track.last=NaN
    state.x=state.y=mouseX=mouseY=state.speed=0
    previousScroll=window.scrollY
    root.classList.toggle('travelling',!reduced.matches)
    invalidate()
  }
  function visibility(){
    if(document.hidden){cancelAnimationFrame(frame);frame=last=0}
    else invalidate()
  }
  mode()
  observer.observe(canvas)
  observer.observe(hero)
  edges.forEach(el=>observer.observe(el))
  tracks.forEach(({el})=>observer.observe(el))
  theme.observe(root,{attributes:true,attributeFilter:['class']})
  const events=new AbortController()
  const opts={passive:true,signal:events.signal}
  window.addEventListener('scroll',schedule,opts)
  window.addEventListener('pointermove',move,opts)
  document.addEventListener('pointerleave',center,opts)
  document.addEventListener('visibilitychange',visibility,opts)
  reduced.addEventListener('change',mode,opts)
  compact.addEventListener('change',mode,opts)
  return ()=>{
    events.abort()
    observer.disconnect()
    theme.disconnect()
    root.classList.remove('travelling')
    clear()
  }
}

export function Journey(){
  const canvas=useRef<HTMLCanvasElement>(null)
  useLayoutEffect(()=>connect(canvas.current!),[])
  return <canvas ref={canvas} className="orbit-field" aria-hidden="true" />
}
