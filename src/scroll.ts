// Only animate explicit navigation and discrete wheel steps. Touch scrolling,
// precision trackpads, zoom and nested scroll areas stay with the browser.
export function ease(t:number){
  const p=Math.min(1,Math.max(0,t))
  return 1-(1-p)**3*(1+3*p)
}

export function wheelStep(delta:number,mode:number){
  if(mode===1)return delta*36
  if(mode===0&&Number.isInteger(delta)&&Math.abs(delta)>=96&&delta%4===0)return delta
  return 0
}

// Measure from the most recent turn so slow swipes accumulate, while small
// trackpad reversals and elastic overscroll don't toggle the header.
export function navbarVisibility(start:number) {
  let pivot=start, hidden=false
  return (scroll:number, limit:number) => {
    const y=Math.max(0,Math.min(scroll,limit))
    if(y<=48) {
      hidden=false
      pivot=y
    } else if(hidden) {
      pivot=Math.max(pivot,y)
      if(pivot-y>=6){hidden=false;pivot=y}
    } else {
      pivot=Math.min(pivot,y)
      if(y-pivot>=16){hidden=true;pivot=y}
    }
    return hidden
  }
}

export function scrolling(){
  const reduced=matchMedia('(prefers-reduced-motion:reduce)')
  const mouse=matchMedia('(pointer:fine) and (hover:hover)')
  let frame=0,target=0,wheeling=false
  const events=new AbortController()
  const passive={signal:events.signal,passive:true}

  function stop(){
    cancelAnimationFrame(frame)
    frame=0
    wheeling=false
  }
  const limit=()=>Math.max(0,document.documentElement.scrollHeight-innerHeight)
  function jump(top:number){window.scrollTo({top,behavior:'instant'})}

  function to(element:HTMLElement){
    stop()
    const from=window.scrollY
    const margin=parseFloat(getComputedStyle(element).scrollMarginTop)||0
    const destination=()=>Math.max(0,Math.min(limit(),window.scrollY+element.getBoundingClientRect().top-margin))
    const distance=Math.abs(destination()-from)
    if(reduced.matches||distance<3){jump(destination());return}
    const duration=Math.min(940,325+Math.sqrt(distance)*9)
    const start=performance.now()
    function run(now:number){
      const fraction=(now-start)/duration
      // Follow layout shifts from loading fonts and expanding project details.
      jump(from+(destination()-from)*ease(fraction))
      frame=fraction<1?requestAnimationFrame(run):0
    }
    frame=requestAnimationFrame(run)
  }

  function wheel(e:WheelEvent){
    const amount=wheelStep(e.deltaY,e.deltaMode)
    if(!mouse.matches||reduced.matches||!amount||e.defaultPrevented||!e.cancelable||
      e.ctrlKey||e.metaKey||e.shiftKey||e.deltaX||
      (e.target instanceof Element&&e.target.closest('textarea,input,dialog,nav,select,[contenteditable]'))){
      stop()
      return
    }
    const start=window.scrollY
    const max=limit()
    if((start<=0&&amount<0)||(start>=max&&amount>0)){stop();return}
    e.preventDefault()
    if(!wheeling)stop()
    const previous=wheeling&&Math.sign(target-start)===Math.sign(amount)?target:start
    target=Math.min(max,Math.max(0,previous+amount))
    if(wheeling)return
    wheeling=true
    let last=performance.now(),position=start
    function glide(now:number){
      const dt=Math.min(64,Math.max(0,now-last))
      last=now
      position+=(target-position)*(1-Math.exp(-dt/76))
      if(Math.abs(target-position)<.6){jump(target);stop();return}
      jump(position)
      frame=requestAnimationFrame(glide)
    }
    frame=requestAnimationFrame(glide)
  }
  function bindWheel(){
    window.removeEventListener('wheel',wheel)
    window.removeEventListener('wheel',stop)
    stop()
    if(mouse.matches&&!reduced.matches)window.addEventListener('wheel',wheel,{passive:false,signal:events.signal})
    else window.addEventListener('wheel',stop,passive)
  }
  bindWheel()
  mouse.addEventListener('change',bindWheel,passive)
  reduced.addEventListener('change',bindWheel,passive)
  for(const name of ['pointerdown','touchstart','keydown','blur'])window.addEventListener(name,stop,passive)
  document.addEventListener('visibilitychange',stop,passive)
  return {to,dispose(){stop();events.abort()}}
}
