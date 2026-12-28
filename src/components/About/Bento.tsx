import { lazy, Suspense, useState } from 'react'
import {
  LuGithub, LuLinkedin, LuMusic, LuChartNoAxesColumn, LuCodeXml, LuDatabase, LuWrench
} from 'react-icons/lu'
import { ProfileScene, useSelection } from '../ProfileScene'
import { SectionTitle } from '../SectionTitle'

const GithubCard = lazy(() => import('./GithubCard'))
const stack = [
  {name:'Backend', Icon:LuCodeXml, poster:'/backend.png', art:'code', tint:'#ff7835',
    tools:'Python, Django, Django REST Framework, Node.js, WebSockets'},
  {name:'Data', Icon:LuDatabase, poster:'/data.png', art:'a database and a bar chart', tint:'#41e7b4',
    tools:'MySQL, PostgreSQL, Redis, Pandas, web scraping'},
  {name:'Tools', Icon:LuWrench, poster:'/tools.png', art:'a Git branch and sliders', tint:'#b298ff',
    tools:'Google Cloud, Playwright, Postman, Git'},
]

export default function About() {
  const [activity, setActivity] = useState(false)
  const {index,select}=useSelection()
  const skill=stack[index]
  return <section id="about" className="block-section" aria-labelledby="about-title">
    <div className="section-inner">
      <div className="studio-grid">
        <SectionTitle text="About me" id="about-title"/>
        <div className="studio-copy">
          <p className="bio">I’m Vijay, a software engineer based in India. I build the APIs and data pipelines behind marketplaces, delivery apps and public services.</p>
          <p className="detail">I like tracing a slow request back to its source, whether that’s a database query, a crowded job queue or a cache that needs a better strategy.</p>
          <div className="links">
            <a href="https://github.com/vijayakabajo" target="_blank" rel="noreferrer"><LuGithub />GitHub</a>
            <a href="https://www.linkedin.com/in/vijayakabajo/" target="_blank" rel="noreferrer"><LuLinkedin />LinkedIn</a>
            <a href="https://www.youtube.com/playlist?list=PLtd07o84uPAG1isaDESpn6Rz69w_tqyfq" target="_blank" rel="noreferrer"><LuMusic />My playlist</a>
          </div>
          <button className="project-link" aria-expanded={activity} onClick={()=>setActivity(!activity)}>
            <LuChartNoAxesColumn />{activity?'Hide activity':'Show GitHub activity'}
          </button>
        </div>
        <div className="workstation" style={{'--glow':skill.tint} as React.CSSProperties}>
          <ProfileScene kind="desk" index={index} count={stack.length} select={select}
            poster={skill.poster} description={'Vijay’s 3D workstation showing '+skill.art}/>
          <div className="skill-keys" role="group" aria-label="Explore my stack">
            {stack.map(({name,Icon},i)=>
              <button key={name} aria-pressed={index===i} aria-controls="skill-tools" onClick={()=>select(i)}>
                <Icon/>{name}
              </button>
            )}
          </div>
          <div id="skill-tools" aria-live="polite" aria-atomic="true">
            {stack.map(({tools,name},i)=><p key={name} aria-hidden={i!==index}>
              <span className="sr-only">{name} </span>{tools}
            </p>)}
          </div>
        </div>
      </div>
      {activity && <div className="contributions"><Suspense fallback="Loading activity…"><GithubCard /></Suspense></div>}
    </div>
  </section>
}
