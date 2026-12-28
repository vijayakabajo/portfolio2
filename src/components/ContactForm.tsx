import { useState, type FormEvent } from 'react'
import { LuSend, LuCheck, LuLoaderCircle } from 'react-icons/lu'
import type { Draft, Delivery } from '../scene/courier'

export function ContactForm({draft,onStatus}:{draft:Draft,onStatus:(status:Delivery)=>void}) {
  const [status,setStatus] = useState<Delivery>('idle')
  function report(next:Delivery){
    draft.status=next
    draft.request?.()
    setStatus(next)
    onStatus(next)
  }
  function update(form:HTMLFormElement,editing:boolean){
    const fields=['name','email','message'].map(name=>form.elements.namedItem(name) as HTMLInputElement|HTMLTextAreaElement)
    draft.focus=fields.findIndex(field=>field===document.activeElement)
    draft.valid=fields.reduce((mask,field,i)=>field.validity.valid&&field.value.trim()?mask|(1<<i):mask,0)
    if(editing){
      draft.pulse++
      if(status!=='idle'&&status!=='sending')report('idle')
    }
    draft.request?.()
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (status==='sending') return
    const form=event.currentTarget
    const data=Object.fromEntries(new FormData(form))
    draft.focus=-1
    report('sending')
    try {
      const response=await fetch('https://formsubmit.co/ajax/vijayakabajo@gmail.com',{
        method:'POST', headers:{'Content-Type':'application/json', Accept:'application/json'},
        signal: AbortSignal.timeout(18000),
        body:JSON.stringify({...data, _subject:'New submission from your portfolio!', _captcha:'false'})
      })
      if (!response.ok || String((await response.json()).success)!=='true') throw Error('Message was not accepted')
      form.reset()
      draft.valid=7
      report('sent')
      dispatchEvent(new Event('bajo:chime'))
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        void import('canvas-confetti').then(({default: confetti})=>confetti({particleCount:65,spread:75,colors:['#ff5b21','#f9eee3','#feb144']})).catch(()=>{})
      }
    } catch { report('error') }
  }
  return <form id="contact-form" onSubmit={submit} onFocus={e=>update(e.currentTarget,false)}
    onBlur={()=>{draft.focus=-1;draft.request?.()}} onChange={e=>update(e.currentTarget,true)}>
    <fieldset disabled={status==='sending'}>
      <label>Name<input name="name" required autoComplete="name" maxLength={100} pattern=".*\S.*" placeholder="Your name" /></label>
      <label>Email<input type="email" name="email" required autoComplete="email" maxLength={254} placeholder="you@example.com" /></label>
      <label>Message<textarea name="message" required minLength={10} maxLength={6000} rows={3} placeholder="Tell me about your project" /></label>
    </fieldset>
    <button className="pill accent" type="submit" disabled={status==='sending'}>
      {status==='sending'?<LuLoaderCircle className="animate-spin"/>:status==='sent'?<LuCheck/>:<LuSend/>}
      {status==='sending'?'Sending…':status==='sent'?'Sent':'Send message'}
    </button>
    <p role="status">{status==='error'?'Couldn’t confirm delivery. Try again or use the email link.':status==='sent'?'Message sent. Thanks for reaching out!':''}</p>
  </form>
}
