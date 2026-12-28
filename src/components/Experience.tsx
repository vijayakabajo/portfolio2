import { LuCodeXml, LuStore, LuLandmark, LuHospital, LuMessagesSquare, LuMapPin } from 'react-icons/lu'
import { ProfileScene, useSelection } from './ProfileScene'
import { SectionTitle } from './SectionTitle'

const roles = [
  {
    company:'6smarketers', short:'6smarketers', title:'Software Developer',
    period:'Sep 15, 2026 – Present', employmentType:'Full-time', location:'San Jose, California (Remote)',
    Icon:LuCodeXml, poster:'/code.png', landmark:'a laptop displaying code', tint:'#ffc247'
  },{
    company:'Sabhyasha Retail Tech', short:'Sabhyasha', title:'Software Engineer II',
    period:'Jul 2025 – Aug 30, 2026', location:'Bhubaneswar, India · Remote',
    details:'I built the APIs and data pipelines behind Artisans’ Wizard, an ONDC marketplace, and Near Delight (XORA), a hyperlocal food delivery app. I designed caches, built background services and optimized database queries.',
    Icon:LuStore, poster:'/retail.png', landmark:'a storefront', tint:'#ff7235'
  },{
    company:'Sparrow Softech Pvt LTD', short:'Sparrow', title:'Django Developer',
    period:'Sep 2024 – Jul 2025', location:'Ranchi, India · On site',
    details:'I maintained municipal tax collection websites for Sujangarh and Churu in Rajasthan. I worked with large tax datasets in PostgreSQL and built Django services for municipal staff and residents.',
    Icon:LuLandmark, poster:'/civic.png', landmark:'a municipal office', tint:'#66b9ff'
  },{
    company:'beenaIT Solutions', short:'beenaIT', title:'Junior Full-Stack Developer',
    period:'Apr 2023 – Sep 2024', location:'Ranchi, India · On site',
    details:'I built hospital management, billing and donation applications for projects in Scotland using MongoDB, Express, React and Node.js.',
    Icon:LuHospital, poster:'/health.png', landmark:'a hospital', tint:'#43e0b7'
  },{
    company:'Central Coalfields Limited', short:'CCL', title:'Intern',
    period:'Jun 2023', location:'Ranchi, India · On site',
    details:'I built a real-time chat application with MongoDB, Express, React and Node.js.',
    Icon:LuMessagesSquare, poster:'/chat.png', landmark:'chat bubbles', tint:'#b59bff'
  },
]

export function Experience() {
  const {index,select}=useSelection()
  const role=roles[index]
  const date = new Date()
  const years = date.getFullYear()-2023-Number(date.getMonth()<3 || (date.getMonth()===3 && date.getDate()<15))
  return <section className="block-section" id="experience" aria-labelledby="career-title">
    <div className="section-inner" style={{'--glow':role.tint} as React.CSSProperties}>
      <div className="experience-title">
        <SectionTitle text="Experience" id="career-title"/>
        <span>{years}+ years in software</span>
      </div>
      <div className="career-path" role="group" aria-label="Choose an employer" style={{'--stops':roles.length} as React.CSSProperties}>
        <span className="path-line" aria-hidden="true"><i style={{transform:'scaleX('+index/(roles.length-1)+')'}}/></span>
        {roles.map(({company,short,Icon},i)=>
          <button key={company} aria-label={company} aria-pressed={index===i} aria-controls="role-detail" onClick={()=>select(i)}>
            <span className="path-stop"><Icon/></span>
            <span className="company-full">{company}</span>
            <span className="company-short">{short}</span>
          </button>
        )}
      </div>
      <div className="career-grid">
        <ProfileScene kind="rocket" index={index} count={roles.length} select={select}
          poster={role.poster} description={'Bajo flying past '+role.landmark+' in a 3D rocket'}/>
        <div id="role-detail" aria-live="polite" aria-atomic="true">
          {roles.map(({company,title,period,employmentType,location,details},i)=>
            <article key={company} aria-hidden={index!==i}>
              <p className="job-period">{period}</p>
              <h3>{title}</h3>
              <p className="job-company">{company}{employmentType && ' · '+employmentType}</p>
              {details && <p className="detail">{details}</p>}
              <p className="job-location"><LuMapPin/>{location}</p>
            </article>
          )}
        </div>
      </div>
    </div>
  </section>
}
