import { useEffect, useRef, useState } from 'react'
import { LuPlus, LuMinus, LuLayers, LuLink, LuScanEye, LuBike, LuLandmark, LuStore } from 'react-icons/lu'
import type { Exhibit } from '../scene/projects'
import { SectionTitle } from './SectionTitle'

const projects = [
  { name: 'NDL Scraper', type: 'Web scraping', accent: '#ff451d', Icon: LuScanEye,
    slug: 'ndl-scraper', poster: '/crawler.png', art: 'a horned robotic spider pulling data from a web page',
    description: 'I built a restaurant data importer that cut onboarding for Near Delight sellers from an hour to under a minute. The asynchronous scraper extracted about 98% of the data accurately.',
    stack: 'Python · Playwright · Django REST · Google Cloud',
    link: 'https://datafetch-api.neardelight.com/' },
  { name: 'Near Delight', type: 'Hyperlocal food delivery', accent: '#eeb955', Icon: LuBike,
    slug: 'near-delight', poster: '/delivery.png', art: 'a scooter delivering a burger to a nearby map pin',
    description: 'I built account, admin and product APIs for a hyperlocal food delivery app. WebSockets handled live updates, background jobs sent emails and texts, and Redis locks kept simultaneous requests from rebuilding the same cache.',
    stack: 'Python · Django REST · MySQL · Redis',
    link: 'https://neardelight.com/' },
  { name: 'Artisans’ Wizard', type: 'ONDC e-commerce', accent: '#ac95ff', Icon: LuStore,
    slug: 'artisans-wizard', poster: '/market.png', art: 'an ONDC shop on a phone with handmade pottery, a shopping bag and parcels',
    description: 'I built backend services for an ONDC marketplace, connected chatbots and brought data exports into a single admin tool. My work covered seller accounts, product listings and administration.',
    stack: 'Python · Django REST · MySQL · Google Cloud',
    link: 'https://www.artisanswizard.com/' },
  { name: 'Municipal Tax Platforms', type: 'Government tax collection', accent: '#75c8fe', Icon: LuLandmark,
    slug: 'municipal-tax', poster: '/municipal.png', art: 'a municipal building with rupee coins and a paid tax receipt',
    description: 'I maintained a tax platform shared by several municipalities. I optimized queries on large tax records, fixed production issues and documented deployments for government audits.',
    stack: 'Django · PostgreSQL',
    link: 'https://www.sujangarhmunicipal.com/' },
]

function Model({ index }: {index:number}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [exploded,setExploded] = useState(false)
  const [failure,setFailure] = useState(false)
  const [model] = useState<Exhibit>(() => ({index,exploded}))
  const {name,type,accent,Icon,poster,art} = projects[index]
  useEffect(() => {
    if (failure) return
    let cancelled = false, dispose: (() => void) | undefined
    const fail = () => {if (!cancelled) setFailure(true)}
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      import('../scene/projects').then(({ mount }) => {
        if (!cancelled) dispose = mount(canvas.current!, model, fail)
      }).catch(fail)
    }, {rootMargin: '300px'})
    observer.observe(canvas.current!)
    return () => { cancelled=true; observer.disconnect(); dispose?.() }
  }, [model, failure])
  useEffect(() => {
    Object.assign(model,{index,exploded})
    model.request?.()
  },[index,exploded,model])

  return <div className="exhibit" style={{'--tint':accent} as React.CSSProperties}>
    <span className="exhibit-label"><Icon />{type}</span>
    {failure ? <img src={poster} className="project-poster" alt={art} /> :
      <><canvas ref={canvas} aria-label={name+' 3D illustration — '+art} role="img" />
        <button className="explode" aria-pressed={exploded} onClick={() => setExploded(!exploded)}><LuLayers />{exploded?'Reassemble':'Explode view'}</button></>}
  </div>
}

export function Work() {
  const [index,setIndex] = useState(() => {
    const slug = new URLSearchParams(window.location.search).get('project')
    return Math.max(0,projects.findIndex(project => project.slug === slug))
  })
  return <section className="block-section" id="work">
    <div className="section-inner">
      <SectionTitle text="Selected work"/>
      <div className="showcase">
        <Model index={index} />
        <div className="project-list">
          {projects.map(({name,description,link,stack},i) =>
            <div className="project" key={name}>
              <h3><button className="reveal-row" aria-expanded={index===i} aria-disabled={index===i} aria-controls={'case-'+i} onClick={() => {
                if(index!==i) dispatchEvent(new Event('bajo:chime'))
                setIndex(i)
              }}>{name}{index===i?<LuMinus />:<LuPlus />}</button></h3>
              <div id={'case-'+i} hidden={index!==i} className="case">
                <p>{description}</p><div className="stack">{stack}</div>
                <a className="project-link" href={link} target="_blank" rel="noopener noreferrer"><LuLink />Visit project</a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  </section>
}
