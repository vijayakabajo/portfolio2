import { lazy, Suspense, useEffect, useRef } from 'react'
import { scrolling } from './scroll'
import { BrowserRouter, MemoryRouter, Routes, Route, useLocation } from 'react-router-dom'
import { ThemeProvider } from './ThemeContext'
import { Navbar } from './components/Navbar'
import { Hero } from './components/Hero'
import { Work } from './components/Work'
import { Experience } from './components/Experience'
import About from './components/About/Bento'
import { Footer } from './components/Footer'
import { Journey } from './components/Journey'

const Privacy = lazy(() => import('./components/PrivacyPolicy').then(m => ({ default: m.PrivacyPolicy })))
const Terms = lazy(() => import('./components/TermsAndConditions').then(m => ({ default: m.TermsAndConditions })))

function Portfolio() {
  const { pathname, hash, key } = useLocation()
  const controller=useRef<ReturnType<typeof scrolling>|null>(null)
  useEffect(()=>{
    const instance=scrolling()
    controller.current=instance
    return instance.dispose
  },[pathname])
  useEffect(() => {
    if (!hash) window.scrollTo({ top: 0, behavior: 'instant' })
    else {
      const element=document.getElementById(hash.slice(1))
      if(element)controller.current?.to(element)
    }
  }, [pathname, hash, key])

  return <>
    <a className="skip" href="#contact">Skip to contact</a>
    <Navbar />
    <main>
      <Suspense fallback={<div className="min-h-screen" />}>
        <Routes>
          <Route path="/" element={<><Journey /><Hero /><Work /><About /><Experience /></>} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />
        </Routes>
      </Suspense>
    </main>
    <Footer />
  </>
}

export default function App() {
  const Router = location.protocol === 'file:' ? MemoryRouter : BrowserRouter
  return <ThemeProvider><Router><Portfolio /></Router></ThemeProvider>
}
