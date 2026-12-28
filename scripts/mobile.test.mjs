import test from 'node:test'
import assert from 'node:assert/strict'
import {createElement as h} from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import {MemoryRouter} from 'react-router-dom'
import {bufferWidth,chooseQuality,frameBudget,segmentsFor} from '../src/scene/quality.ts'
import {ease,wheelStep,scrolling,navbarVisibility} from '../src/scroll.ts'
import {density} from '../src/scene/orbits.ts'

const sizes=[[320,568],[360,640],[375,667],[390,844],[412,915],[430,932],[568,320],[667,375],[844,390]]

test('Mobile quality keeps the working set bounded on high-DPI screens',()=>{
  assert.equal(chooseQuality(true,4,0),'lean')
  assert.equal(chooseQuality(true,8,4),'lean')
  assert.equal(chooseQuality(true,8,0),'compact')
  assert.equal(chooseQuality(false,12,16),'full')
  for(const [w,h] of sizes){
    assert.ok(density(w,h,3,true)**2*w*h<=620001)
    assert.ok(bufferWidth(w,3,1,'lean',1)<=480)
    assert.ok(bufferWidth(w,3,1,'compact',1)<=680)
    assert.ok(bufferWidth(w,3,4.58,'lean',1)<=960)
    assert.ok(bufferWidth(w,3,1,'lean',.68)<=bufferWidth(w,3,1,'lean',1))
  }
  for(let n=3;n<32;n++)assert.ok(segmentsFor(n,'lean')>=3&&segmentsFor(n,'lean')<=n)
})

test('Frame budget ignores an isolated stall, scales down under load, then recovers',()=>{
  const budget=frameBudget(), changes=[]
  function frames(cost,count){
    for(let i=0;i<count;i++){
      const scale=budget(cost)
      if(scale)changes.push(scale)
    }
  }
  frames(38,1)
  frames(16,75)
  assert.deepEqual(changes,[])
  frames(32,90)
  assert.deepEqual(changes,[.83,.68])
  frames(16,660)
  assert.deepEqual(changes,[.83,.68,.83,1])
})

test('Navigation eases to its destination at different refresh rates and ignores small trackpad deltas',()=>{
  for(const fps of [24,30,60,90,120]){
    let previous=0
    for(let frame=0;frame<=fps;frame++){
      const value=ease(frame/fps)
      assert.ok(value>=previous&&value<=1)
      previous=value
    }
    assert.equal(previous,1)
  }
  assert.equal(wheelStep(.7,0),0)
  assert.equal(wheelStep(30,0),0)
  assert.equal(wheelStep(-3,1),-108)
})

test('Navbar follows slow scrolls, ignores jitter and stays visible at the top',()=>{
  const hidden=navbarVisibility(0)
  const scroll=y=>hidden(y,1000)
  assert.equal(scroll(-25),false)
  assert.equal(scroll(48),false)
  for(let y=49;y<64;y++)assert.equal(scroll(y),false)
  assert.equal(scroll(64),true)
  assert.equal(scroll(500),true)
  assert.equal(scroll(497),true)
  assert.equal(scroll(494),false)
  assert.equal(scroll(498),false)
  assert.equal(scroll(510),true)
  assert.equal(scroll(1050),true)
  assert.equal(scroll(1000),true)
  assert.equal(scroll(48),false)
  assert.equal(scroll(0),false)
})

test('A touch or keyboard event cancels in-flight navigation and reduced motion jumps immediately',()=>{
  const win=new EventTarget()
  const reduced=Object.assign(new EventTarget(),{matches:false})
  let frame=null
  Object.assign(globalThis,{
    document:Object.assign(new EventTarget(),{documentElement:{scrollHeight:4800}}),
    window:Object.assign(win,{scrollY:0,scrollTo({top}){win.scrollY=top}}),innerHeight:844,
    getComputedStyle:()=>({scrollMarginTop:'30px'}),
    requestAnimationFrame:fn=>{frame=fn;return 1},
    cancelAnimationFrame:()=>{frame=null},
    matchMedia:q=>q.includes('reduce')?reduced:Object.assign(new EventTarget(),{matches:false})
  })
  const target={getBoundingClientRect:()=>({top:2200-win.scrollY})}
  const controller=scrolling()
  for(const event of ['touchstart','keydown','pointerdown']){
    win.scrollY=0
    controller.to(target)
    frame(performance.now()+180)
    assert.ok(win.scrollY>0&&win.scrollY<2170)
    win.dispatchEvent(new Event(event))
    assert.equal(frame,null)
  }
  reduced.matches=true
  reduced.dispatchEvent(new Event('change'))
  controller.to(target)
  assert.equal(win.scrollY,2170)
  assert.equal(frame,null)
  controller.dispose()
  for(const key of ['window','document','getComputedStyle','innerHeight','requestAnimationFrame','cancelAnimationFrame','matchMedia'])delete globalThis[key]
})

test('All sections, policies and contact controls render without WebGL',async()=>{
  globalThis.matchMedia=()=>({matches:false})
  globalThis.window={location:{search:''}}
  globalThis.location={protocol:'file:'}
  const {Hero}=await import('../src/components/Hero.tsx')
  const {Navbar}=await import('../src/components/Navbar.tsx')
  const {Work}=await import('../src/components/Work.tsx')
  const {default:About}=await import('../src/components/About/Bento.tsx')
  const {Experience}=await import('../src/components/Experience.tsx')
  const {Footer}=await import('../src/components/Footer.tsx')
  const {ThemeProvider}=await import('../src/ThemeContext.tsx')
  const {PrivacyPolicy}=await import('../src/components/PrivacyPolicy.tsx')
  const {TermsAndConditions}=await import('../src/components/TermsAndConditions.tsx')
  const page=renderToStaticMarkup(h(MemoryRouter,null,h(ThemeProvider,null,
    ...[Navbar,Hero,Work,About,Experience,Footer,PrivacyPolicy,TermsAndConditions].map(component=>h(component)))))
  for(const text of ['Open navigation','Software Engineer','Play mode','Selected work','NDL Scraper','Near Delight','Municipal Tax Platforms',
    'About me','Show GitHub activity','Experience','Sabhyasha Retail Tech','Central Coalfields Limited','Send message','Back to top',
    'Privacy Policy','Terms and Conditions','Vijay_Singh_Resume.pdf'])assert.ok(page.includes(text),text)
  assert.ok(page.includes('aria-label="6smarketers" aria-pressed="true"'))
  const roles=page.split('id="role-detail"')[1].split('</div>')[0]
  assert.equal(roles.match(/– Present/g)?.length,1)
  const [current,previous]=roles.split('</article>')
  assert.ok(previous.includes('Jul 2025 – Aug 30, 2026') && previous.includes('Sabhyasha Retail Tech'))
  for(const text of ['Sep 15, 2026 – Present','Software Developer','6smarketers','Full-time','San Jose, California (Remote)'])
    assert.ok(current.includes(text),text)
  for(const k of ['window','matchMedia','location'])delete globalThis[k]
})
