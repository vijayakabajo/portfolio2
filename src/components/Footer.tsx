import { Link } from 'react-router-dom'
import { LuCopy, LuCheck, LuGithub, LuLinkedin, LuFileText, LuRocket } from 'react-icons/lu'
import { useEffect, useRef, useState } from 'react'
import { ContactForm } from './ContactForm'
import { ProfileScene, useSelection } from './ProfileScene'
import { Signature } from './Signature'
import { SectionTitle } from './SectionTitle'
import type { Draft } from '../scene/courier'

const email = 'vijayakabajo@gmail.com'
const stamps=['heart','star','lightning bolt','delivery check']
const posters=['/heart.png','/star.png','/bolt.png','/sent.png']

function Email(){
  const [feedback,setFeedback]=useState('')
  const timer=useRef<number|undefined>(undefined)
  useEffect(()=>()=>window.clearTimeout(timer.current),[])
  async function copy(){
    window.clearTimeout(timer.current)
    try {
      await navigator.clipboard.writeText(email)
      setFeedback('Copied')
      dispatchEvent(new Event('bajo:chime'))
    } catch { setFeedback('Select the address to copy it.') }
    timer.current=window.setTimeout(()=>setFeedback(''),2600)
  }
  return <div className="email">
    <a href={'mailto:'+email}>{email}</a>
    <button className="round" aria-label="Copy email address" onClick={copy}>
      {feedback==='Copied'?<LuCheck/>:<LuCopy/>}
    </button>
    <span role="status">{feedback}</span>
  </div>
}

export function Footer() {
  const [draft]=useState<Draft>(()=>({focus:-1,valid:0,status:'idle',pulse:0}))
  const [sent,setSent]=useState(false)
  const {index,select}=useSelection()
  const stamp=sent?3:index
  return <footer id="contact" className="block-section">
    <div className="section-inner">
      <div className="contact-title">
        <SectionTitle text="Let’s talk"/>
        <Email/>
      </div>
      <div className="mail-desk">
        <div className="mail-art">
          <svg className="mail-trail" viewBox="0 0 560 450" fill="none" aria-hidden="true">
            <path d="M-70 357C185 456 1 27 74 95S-26 186 52 115C160 12 261 49 351 112S517 210 506 116C502 69 449 156 489 86Q522 26 638 62"/>
            <path d="M78 236C43 312 124 405 304 397S505 267 604 307"/>
          </svg>
          <ProfileScene kind="mail" draft={draft} index={stamp} count={3}
            select={i=>{setSent(false);select(i)}} poster={posters[stamp]}
            description={'Bajo carrying a winged envelope with a '+stamps[stamp]+' seal'}/>
        </div>
        <div className="message-box">
          <p className="detail">Have a project in mind or a question about my work?</p>
          <ContactForm draft={draft} onStatus={status=>setSent(status==='sent')}/>
        </div>
      </div>
      <div className="signoff">
        <div className="footer-links links">
          <a href="https://github.com/vijayakabajo"><LuGithub/>GitHub</a>
          <a href="https://www.linkedin.com/in/vijayakabajo/"><LuLinkedin/>LinkedIn</a>
          <a href="/Vijay_Singh_Resume.pdf" download><LuFileText/>Résumé</a>
          <Link className="liftoff" to="/#home"><LuRocket/>Back to top</Link>
        </div>
        <Signature/>
        <div className="credits">
          <Link className="brand" to="/#home" aria-label="Back to home">Vs<span>.</span></Link>
          <span>© {new Date().getFullYear()} Vijay Singh</span>
          <div className="links"><Link to="/privacy">Privacy</Link><Link to="/terms">Terms</Link></div>
        </div>
      </div>
    </div>
  </footer>
}
