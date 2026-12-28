import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { LuSun, LuMoon, LuX, LuMenu } from 'react-icons/lu'
import { useTheme } from '../ThemeContext'
import { RadioPlayer } from './RadioPlayer'
import { navbarVisibility } from '../scroll'

const sections = ['Work', 'About', 'Experience', 'Contact']

export function Navbar() {
  const [open, setOpen] = useState(false)
  const [pinned, setPinned] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [active, setActive] = useState('')
  const { theme, toggleTheme } = useTheme()
  const { pathname } = useLocation()
  useEffect(() => {
    const ids = sections.map(section => section.toLowerCase())
    const elements = ids.map(id => document.getElementById(id))
    let current='',pinned=false,hidden=false,frame=0
    const shouldHide=navbarVisibility(window.scrollY)
    const bounds=elements.map(()=>({top:0,bottom:0}))
    let height=0
    function update() {
      frame=0
      const y=window.scrollY
      const away=shouldHide(y,height-innerHeight)
      if(hidden!==away){hidden=away;setHidden(away)}
      if(pinned!==(y>40)){pinned=y>40;setPinned(pinned)}
      const marker=y+innerHeight*.38
      const index=bounds.findIndex(b=>marker>=b.top&&marker<b.bottom)
      const active=y+innerHeight>=height-2?'contact':ids[index]||''
      if(active!==current){current=active;setActive(active)}
    }
    function schedule(){if(!frame)frame=requestAnimationFrame(update)}
    function measure(){
      height=document.documentElement.scrollHeight
      elements.forEach((el,i)=>{
        if(!el)return
        const {top,bottom}=el.getBoundingClientRect()
        bounds[i]={top:top+scrollY,bottom:bottom+scrollY}
      })
      schedule()
    }
    const observer=new ResizeObserver(measure)
    observer.observe(document.body)
    for(const el of elements)if(el)observer.observe(el)
    setActive('')
    setPinned(false)
    setHidden(false)
    measure()
    addEventListener('scroll',schedule,{passive:true})
    return ()=>{observer.disconnect();cancelAnimationFrame(frame);removeEventListener('scroll',schedule)}
  }, [pathname])
  useEffect(() => {
    const escape = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    addEventListener('keydown', escape)
    return () => removeEventListener('keydown', escape)
  }, [])
  return <header className={['topbar', pinned ? 'pinned' : '', open ? 'open' : hidden ? 'away' : ''].join(' ')}>
    <Link to="/#home" className="brand" aria-label="Vijay Singh home" onClick={() => setOpen(false)}>Vs<span>.</span></Link>
    <nav id="pages" aria-label="Sections">
      {sections.map(label => <Link key={label} to={'/#' + label.toLowerCase()}
        aria-current={active === label.toLowerCase() ? 'location' : undefined}
        onClick={() => setOpen(false)}>{label}</Link>)}
    </nav>
    <div className="actions">
      <RadioPlayer />
      <button className="round theme" aria-label={'Switch to ' + (theme === 'dark' ? 'light' : 'dark') + ' mode'} onClick={toggleTheme}>
        {theme === 'dark' ? <LuSun /> : <LuMoon />}
      </button>
      <button className="round menu" aria-label={open ? 'Close navigation' : 'Open navigation'} aria-controls="pages" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <LuX /> : <LuMenu />}</button>
    </div>
  </header>
}
