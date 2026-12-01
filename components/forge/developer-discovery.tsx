'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { ArrowRight, BadgeCheck, Bell, BriefcaseBusiness, Check, ChevronDown, CircleHelp, Clock3, Filter, Grid2X2, List, Map, MapPin, Search, SlidersHorizontal, Sparkles, Star, Table2, Users, X } from 'lucide-react'
import { developers, type Developer } from '@/lib/mock-data'
import { matchProjects, scoreDeveloperForProject, type MatchProject, type ProjectEntry } from '@/lib/project-matching'
import { Modal, Reveal, SiteHeader } from '@/components/forge/shared'

const roles = ['Full Stack', 'Frontend', 'Backend', 'AI / ML', 'DevOps', 'Data Engineering', 'Mobile', 'Product Design', 'QA / Test', 'Security']
const commonSkills = ['React', 'Node.js', 'Python', 'PostgreSQL', 'AWS', 'Shopify', 'React Native', 'Figma', 'TypeScript', 'SQL']
const PAGE_SIZE = 6
type MatchAxis = 'technical' | 'experienceFit' | 'budgetFit' | 'availabilityFit'
const mapAxes: { value: MatchAxis; label: string }[] = [
  { value: 'technical', label: 'Technical fit' },
  { value: 'experienceFit', label: 'Experience fit' },
  { value: 'budgetFit', label: 'Budget fit' },
  { value: 'availabilityFit', label: 'Availability' },
]
const mapAxisLabels: Record<MatchAxis, string> = {
  technical: 'Technical fit',
  experienceFit: 'Experience fit',
  budgetFit: 'Budget fit',
  availabilityFit: 'Availability',
}

function InviteModal({ dev, close, activeProject, projectOptions }: { dev: Developer; close: () => void; activeProject: MatchProject; projectOptions: ProjectEntry[] }) {
  const [sent, setSent] = useState(false)
  const [projectId, setProjectId] = useState(activeProject.id)
  const [note, setNote] = useState('')
  const selectedProject = projectOptions.find(project => project.id === projectId) ?? activeProject
  return <Modal title={sent ? 'Invitation sent' : `Invite ${dev.name.split(' ')[0]} to your project`} onClose={close}>{sent ? <div className="invite-success"><span><Check size={20} /></span><p>Your invitation is on its way. You can follow up in your project messages.</p><button className="button button-blue button-full" onClick={close}>Done</button></div> : <div className="invite-form"><p>Share the project brief and tell {dev.name.split(' ')[0]} what you need help with.</p><label htmlFor="invite-project">Project</label><select id="invite-project" value={projectId} onChange={event => { setProjectId(event.target.value); setNote('') }}>{projectOptions.map(project => <option key={project.id} value={project.id}>{project.title}</option>)}</select><label htmlFor="invite-note">Personal note</label><textarea id="invite-note" value={note || `Hi ${dev.name.split(' ')[0]}, your experience looks like a strong fit for my ${selectedProject.title} project. Would you be open to a quick conversation?`} onChange={event => setNote(event.target.value)} /><button className="button button-blue button-full" onClick={() => setSent(true)}>Send invitation <ArrowRight size={15} /></button><small>Invitations are mock interactions in this prototype.</small></div>}</Modal>
}

function DeveloperCard({ dev, selected, onSelect, onInvite, project, top = false }: { dev: Developer; selected: boolean; onSelect: () => void; onInvite: () => void; project: MatchProject; top?: boolean }) {
  return <article className={`developer-result ${selected ? 'developer-selected' : ''} ${top ? 'developer-top' : ''}`} onClick={onSelect}>
    {top && <span className="top-match-pill"><Sparkles size={12} /> TOP MATCH</span>}
    <div className="result-main"><img className="result-avatar" src={`https://images.unsplash.com/${dev.avatar}?auto=format&fit=crop&w=120&q=80`} alt={`${dev.name} profile`} /><div className="result-name-block"><h3>{dev.name} <Sparkles size={14} color="#315EFA" /></h3><p>{dev.role}</p><div className="result-tags">{dev.skills.slice(0, 4).map(s => <span key={s}>{s}</span>)}</div></div><div className="result-match"><strong>{dev.match}%</strong><small>match</small></div></div>
    <p className="result-bio">{dev.bio}</p>
    <div className="result-meta"><span><Star size={13} fill="#E9A23B" color="#E9A23B" /> <b>{dev.rating}</b> <small>({dev.reviews} reviews)</small></span><span><BriefcaseBusiness size={13} /> {dev.projects} projects</span><span><Clock3 size={13} /> {dev.experience} yrs</span><span><MapPin size={13} /> {dev.location}</span><span className="available-text"><i /> {dev.availability}</span></div>
    <div className="result-footer"><span className="result-rate">₹{dev.rate.toLocaleString('en-IN')} <small>/ hr</small></span><div><button className="button button-quiet button-small result-select-button" type="button" aria-pressed={selected} onClick={e=>{e.stopPropagation();onSelect()}}>{selected?'Selected':'Compare'}</button><button className="button button-outline button-small" onClick={(e) => { e.stopPropagation(); onInvite() }}>Invite</button><Link className="button button-blue button-small" href={`/developers/${dev.id}?project=${project.id}`} onClick={(e) => e.stopPropagation()}>View profile <ArrowRight size={13} /></Link></div></div>
  </article>
}

function MatchMap({ selected, onSelect, project, xAxis, profiles = developers }: { selected: Developer; onSelect: (dev: Developer) => void; project: MatchProject; xAxis: MatchAxis; profiles?: Developer[] }) {
  return <div className="analytics-map"><div className="analytics-map-plot"><div className="plot-grid-v" /><div className="plot-grid-h" /><span className="plot-axis-top">HIGH {mapAxisLabels[xAxis].toUpperCase()}</span><span className="plot-axis-left">PROJECT HISTORY MATCH</span><div className="plot-center"><Sparkles size={15} /><small>{project.shortTitle}</small></div>{profiles.map((dev, index) => { const columns = Math.min(4, profiles.length); const rows = Math.ceil(profiles.length / 4); const column = index % 4; const row = Math.floor(index / 4); const columnSpacing = profiles.length <= 8 ? 18 : 12; const rowSpacing = profiles.length <= 8 ? 24 : 12; const left = Math.max(8, Math.min(92, 18 + (dev[xAxis] - 50) * 1.28 + (column - (columns - 1) / 2) * columnSpacing)); const top = Math.max(10, Math.min(88, 17 + (100 - dev.similarity) * 0.66 + (row - (rows - 1) / 2) * rowSpacing)); const tooltipSide = left > 62 ? 'plot-tooltip-left' : 'plot-tooltip-right'; return <button key={dev.id} type="button" className={`plot-point ${selected.id === dev.id ? 'plot-selected' : ''}`} style={{ left: `${left}%`, top: `${top}%`, '--node-color': dev.color } as React.CSSProperties} onClick={() => onSelect(dev)} aria-label={`${dev.name}, ${dev.role}, ${dev.match}% match`} title={`${dev.name} · ${dev.match}% match · ${dev.role}`}><img src={`https://images.unsplash.com/${dev.avatar}?auto=format&fit=crop&w=72&q=75`} alt="" /><span className="plot-point-score">{dev.match}%</span><span className={`plot-point-tooltip ${tooltipSide}`} aria-hidden="true"><strong>{dev.name}</strong><small>{dev.match}% match · {dev.specialty}</small></span></button> })}</div><div className="map-legend map-legend-dashboard">{[['#18A77A','Backend / data'],['#8557F5','AI / ML'],['#315EFA','Full stack / mobile'],['#E9A23B','Frontend / platform']].map(([color,label])=><span key={label}><i style={{backgroundColor:color}} />{label}</span>)}</div></div>
}

function SelectedExplanation({ dev, project, onInvite, onInfo }: { dev: Developer; project: MatchProject; onInvite: () => void; onInfo: () => void }) {
  return <div className="explanation-card"><div className="explain-title"><div><Sparkles size={15} /> <strong>Why this match</strong><small className="explain-project">{project.title}</small></div><button aria-label="About explainable matches" onClick={onInfo}><CircleHelp size={15} /></button></div><div className="explain-person"><img src={`https://images.unsplash.com/${dev.avatar}?auto=format&fit=crop&w=90&q=80`} alt="" /><div><strong>{dev.name}</strong><small>{dev.role}</small></div><b>{dev.match}%</b></div>{[['Technical fit · 34%', dev.technical], ['Relevant project history · 22%', dev.similarity], ['Experience · 18%', dev.experienceFit], ['Budget · 14%', dev.budgetFit], ['Availability · 12%', dev.availabilityFit]].map(([l,v])=><div className="explain-score" key={l}><div><span>{l}</span><b>{v}%</b></div><div className="score-track"><i style={{width:`${v}%`}} /></div></div>)}<div className="explain-factor"><strong><Check size={13} /> Why they fit</strong>{dev.factors.slice(0,3).map(f=><p key={f}>• {f}</p>)}</div><div className="explain-gap"><strong>Worth discussing</strong><p>{dev.gaps[0]}</p></div><button className="button button-blue button-full" onClick={onInvite}>Invite to project <ArrowRight size={14} /></button><Link className="explain-profile-link" href={`/developers/${dev.id}?project=${project.id}`}>View full profile <ArrowRight size={14} /></Link><small className="mock-disclaimer">Match scores are illustrative prototype data.</small></div>
}

export default function DeveloperDiscoveryPage({ projects }: { projects: ProjectEntry[] }) {
  const projectOptions: ProjectEntry[] = projects.length ? projects : matchProjects
  const [selectedId, setSelectedId] = useState('arjun-mehta')
  const [selectedProjectId, setSelectedProjectId] = useState(projectOptions[0].id)
  const [guidedDemo, setGuidedDemo] = useState(false)
  const selectedProject = projectOptions.find(project => project.id === selectedProjectId) ?? projectOptions[0]
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    setGuidedDemo(params.get('demo') === '1')
    const requestedProjectId = params.get('project')
    const requestedProject = projectOptions.find(project => project.id === requestedProjectId || project.slug === requestedProjectId)
    if (requestedProject) setSelectedProjectId(requestedProject.id)
  }, [])
  const [currentPage, setCurrentPage] = useState(1)
  const [mapXAxis, setMapXAxis] = useState<MatchAxis>('technical')
  const [topMatchesOnly, setTopMatchesOnly] = useState(true)
  const [view, setView] = useState<'list'|'map'|'table'>('list')
  const [query, setQuery] = useState('')
  const [roleFilters, setRoleFilters] = useState<string[]>([])
  const [skillFilters, setSkillFilters] = useState<string[]>([])
  const [maxRate, setMaxRate] = useState(4000)
  const [availableOnly, setAvailableOnly] = useState(false)
  const [availableWithinTwoWeeks, setAvailableWithinTwoWeeks] = useState(false)
  const [experienceLevel, setExperienceLevel] = useState('Any experience')
  const [location, setLocation] = useState('Anywhere')
  const [sort, setSort] = useState('Best match')
  const [invite, setInvite] = useState<Developer | null>(null)
  const [showMatchInfo, setShowMatchInfo] = useState(false)
  const results = useMemo(() => {
    const minExperience = experienceLevel === '8+ years' ? 8 : experienceLevel === '5+ years' ? 5 : 0
    const items = developers.map(developer => scoreDeveloperForProject(developer, selectedProject)).filter(d => {
      const matchesQuery = !query || `${d.name} ${d.role} ${d.skills.join(' ')}`.toLowerCase().includes(query.toLowerCase())
      const matchesRole = !roleFilters.length || roleFilters.includes(d.specialty)
      const matchesSkill = !skillFilters.length || skillFilters.some(skill => d.skills.includes(skill))
      const matchesAvailability = (!availableOnly || d.availability === 'Available now') && (!availableWithinTwoWeeks || ['Available now', 'Available in 1 week', 'Available in 2 weeks'].includes(d.availability))
      const matchesLocation = location === 'Anywhere' || (location === 'India' ? d.location.endsWith(', India') : d.location.startsWith(location))
      return matchesQuery && matchesRole && matchesSkill && d.rate <= maxRate && d.experience >= minExperience && matchesAvailability && matchesLocation
    })
    const compare: Record<string, (a:Developer,b:Developer)=>number> = {'Best match':(a,b)=>b.match-a.match,'Rating':(a,b)=>b.rating-a.rating,'Experience':(a,b)=>b.experience-a.experience,'Price':(a,b)=>a.rate-b.rate}
    return [...items].sort(compare[sort] ?? compare['Best match'])
  }, [query, roleFilters, skillFilters, maxRate, availableOnly, availableWithinTwoWeeks, experienceLevel, location, sort, selectedProjectId])
  const rankedResults = useMemo(() => [...results].sort((a, b) => b.match - a.match), [results])
  useEffect(() => {
    if (guidedDemo && rankedResults[0]) setSelectedId(rankedResults[0].id)
  }, [guidedDemo, rankedResults])
  const mapProfiles = topMatchesOnly ? rankedResults.slice(0, 8) : results
  const pageCount = Math.max(1, Math.ceil(results.length / PAGE_SIZE))
  const visibleResults = results.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)
  const selected = results.find(d => d.id === selectedId) ?? results[0] ?? scoreDeveloperForProject(developers[0], selectedProject)
  const averageRating = (developers.reduce((total, developer) => total + developer.rating, 0) / developers.length).toFixed(2)
  useEffect(() => {
    if (results.length && !results.some(d => d.id === selectedId)) setSelectedId(results[0].id)
  }, [results, selectedId])
  useEffect(() => { setCurrentPage(1) }, [results])
  useEffect(() => {
    if (topMatchesOnly && mapProfiles.length && !mapProfiles.some(developer => developer.id === selectedId)) setSelectedId(mapProfiles[0].id)
  }, [mapProfiles, selectedId, topMatchesOnly])
  const clearFilters = () => { setRoleFilters([]); setSkillFilters([]); setQuery(''); setMaxRate(4000); setAvailableOnly(false); setAvailableWithinTwoWeeks(false); setExperienceLevel('Any experience'); setLocation('Anywhere') }
  const toggleMapFocus = () => {
    if (!topMatchesOnly && rankedResults[0]) setSelectedId(rankedResults[0].id)
    setTopMatchesOnly(current => !current)
  }
  const toggleRole = (role: string) => setRoleFilters(current => current.includes(role) ? current.filter(r => r !== role) : [...current, role])
  const toggleSkill = (skill: string) => setSkillFilters(current => current.includes(skill) ? current.filter(value => value !== skill) : [...current, skill])
  return <main className="app-page"><SiteHeader active="Find Developers" dashboard/><div className="discover-container page-container">
    <div className="breadcrumbs"><Link href="/">Home</Link><span>/</span><strong>Find developers</strong></div>
    <Reveal className="discover-header"><div><div className="section-kicker"><span className="kicker-square" /> YOUR NEXT GREAT COLLABORATOR</div><h1>Find the most compatible developers</h1><p>Compare a broader talent network against different project briefs, with fit signals that update as you switch projects.</p></div><button className="button button-outline" onClick={clearFilters}><SlidersHorizontal size={15} /> Reset filters</button></Reveal>{guidedDemo&&<div className="guided-demo-banner" role="status"><span className="guided-demo-banner-icon"><Check size={15}/></span><div><strong>Demo complete · {selectedProject.title}</strong><small>{selected.name} is selected as the top match at {selected.match}% fit. Compare profiles or open a developer&apos;s full profile.</small></div><Link className="button button-outline button-small" href={`/projects/${selectedProject.slug??selectedProject.id}/specification`}>View project brief</Link></div>}
    <div className="discover-stats"><div><Users size={17} /><strong>{developers.length}</strong><span>sample developers</span></div><div><Sparkles size={17} /><strong>5</strong><span>illustrative match signals</span></div><div><Star size={17} /><strong>{averageRating}<span className="stat-of">/5</span></strong><span>sample rating</span></div><div className="stat-project-note"><Sparkles size={17} /><label className="match-project-picker"><span>Matching for</span><select aria-label="Select a project for developer matching" value={selectedProjectId} onChange={event => setSelectedProjectId(event.target.value)}>{projectOptions.map(project => <option key={project.id} value={project.id}>{project.title}</option>)}</select></label><Link className="project-brief-label" href={`/projects?project=${selectedProject.id}`}>My projects <ArrowRight size={11} /></Link></div></div>
    <div className="discovery-layout">
      <aside className="filter-panel"><div className="filter-head"><h2>Filters</h2><button onClick={clearFilters}>Clear all</button></div><div className="filter-group"><h3>Search skills or role</h3><label className="filter-search"><Search size={14} /><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="e.g. React, AI, Python" aria-label="Search skills or role" />{query && <button onClick={()=>setQuery('')} aria-label="Clear search"><X size={13}/></button>}</label></div><div className="filter-group"><h3>Specialization</h3>{roles.map(role=><label className="check-line" key={role}><input type="checkbox" checked={roleFilters.includes(role)} onChange={()=>toggleRole(role)} /><span>{role}</span><small>{developers.filter(d=>d.specialty===role).length}</small></label>)}</div><div className="filter-group"><h3>Skills &amp; technologies</h3>{commonSkills.map(skill=><label className="check-line" key={skill}><input type="checkbox" checked={skillFilters.includes(skill)} onChange={()=>toggleSkill(skill)} /><span>{skill}</span><small>{developers.filter(d=>d.skills.includes(skill)).length}</small></label>)}</div><div className="filter-group"><h3>Experience level</h3>{['Any experience','5+ years','8+ years'].map(x=><label className="radio-line" key={x}><input name="experience" type="radio" checked={experienceLevel===x} onChange={()=>setExperienceLevel(x)} /><span>{x}</span></label>)}</div><div className="filter-group"><h3>Availability</h3><label className="check-line"><input type="checkbox" checked={availableOnly} onChange={e=>setAvailableOnly(e.target.checked)} /><span>Available now</span></label><label className="check-line"><input type="checkbox" checked={availableWithinTwoWeeks} onChange={e=>setAvailableWithinTwoWeeks(e.target.checked)} /><span>Available within 2 weeks</span></label></div><div className="filter-group"><div className="filter-rate-head"><h3>Hourly rate</h3><span>₹{maxRate.toLocaleString('en-IN')}</span></div><input className="rate-range" type="range" min="1000" max="5000" step="100" value={maxRate} onChange={e=>setMaxRate(Number(e.target.value))} aria-label="Maximum hourly rate" /><div className="range-labels"><span>₹1,000</span><span>₹5,000+</span></div></div><div className="filter-group"><h3>Location</h3><select className="filter-select" aria-label="Location" value={location} onChange={e=>setLocation(e.target.value)}><option value="Anywhere">Anywhere</option><option value="India">India</option>{[...new Set(developers.map(d=>d.location.split(',')[0]))].sort().map(city=><option key={city} value={city}>{city}</option>)}</select></div><div className="verified-note"><BadgeCheck size={15} /><span>Profile verification is not connected in this interactive prototype.</span></div></aside>
      <section className="results-column"><div className="results-toolbar"><div><strong>{results.length}</strong> compatible developers <span className="result-context">for {selectedProject.title}</span></div><div className="toolbar-controls"><label>Sort by <select value={sort} onChange={e=>setSort(e.target.value)} aria-label="Sort developers"><option>Best match</option><option>Rating</option><option>Experience</option><option>Price</option></select><ChevronDown size={13}/></label><div className="view-switch" role="group" aria-label="Developer view">{([['list',List,'List view'],['map',Map,'Match map'],['table',Table2,'Table view']] as const).map(([v,Icon,label])=><button key={v} className={view===v?'view-active':''} aria-label={label} aria-pressed={view===v} onClick={()=>setView(v)}><Icon size={15}/></button>)}</div></div></div>
        {view==='list' && <div className="results-list">{results.length ? visibleResults.map((dev,i)=><DeveloperCard key={dev.id} dev={dev} project={selectedProject} selected={selectedId===dev.id} onSelect={()=>setSelectedId(dev.id)} onInvite={()=>setInvite(dev)} top={currentPage===1&&i===0&&sort==='Best match'}/>) : <div className="empty-results"><Search size={24}/><strong>No developers match those filters</strong><p>Try a different skill, rate, or availability.</p></div>}</div>}
        {view==='map' && <div className={`map-view-panel ${topMatchesOnly?'map-view-top-only':'map-view-all'}`}><div className="map-view-header"><div><h2>Compatibility map</h2><p>Scores below reflect the {selectedProject.title} brief.</p></div><span><i/> {mapProfiles.length} of {results.length} profiles</span></div><div className="map-view-controls"><label>Horizontal axis<select value={mapXAxis} onChange={event=>setMapXAxis(event.target.value as MatchAxis)} aria-label="Set map horizontal axis">{mapAxes.map(axis=><option key={axis.value} value={axis.value}>{axis.label}</option>)}</select><ChevronDown size={13}/></label><button type="button" className="button button-outline button-small" aria-pressed={topMatchesOnly} onClick={toggleMapFocus}>{topMatchesOnly?`Show all ${results.length}`:'Focus top 8'}</button></div><MatchMap selected={selected} onSelect={dev=>setSelectedId(dev.id)} project={selectedProject} xAxis={mapXAxis} profiles={mapProfiles}/><div className="map-view-bottom"><span>Higher {mapAxisLabels[mapXAxis].toLowerCase()} <ArrowRight size={12}/></span><span>More project history match <ArrowRight size={12}/></span></div><div className="map-results-row">{mapProfiles.slice(0,4).map(dev=><button key={dev.id} onClick={()=>setSelectedId(dev.id)} className={selectedId===dev.id?'map-result-selected':''}><img src={`https://images.unsplash.com/${dev.avatar}?auto=format&fit=crop&w=72&q=70`} alt=""/><span><strong>{dev.name}</strong><small>{dev.specialty}</small></span><b>{dev.match}%</b></button>)}</div></div>}
        {view==='table' && <div className="developer-table-wrap"><table className="developer-table"><thead><tr><th>Developer</th><th>Match</th><th>Rating</th><th>Experience</th><th>Rate / hr</th><th>Availability</th><th></th></tr></thead><tbody>{visibleResults.map(d=><tr key={d.id} className={selectedId===d.id?'table-selected':''}><td><div className="table-person"><img src={`https://images.unsplash.com/${d.avatar}?auto=format&fit=crop&w=80&q=70`} alt=""/><span><button className="table-person-button" type="button" aria-pressed={selectedId===d.id} onClick={()=>setSelectedId(d.id)}>{d.name}</button><small>{d.role}</small></span></div></td><td><strong className="table-match">{d.match}%</strong></td><td>★ {d.rating}</td><td>{d.experience} yrs</td><td>₹{d.rate.toLocaleString('en-IN')}</td><td>{d.availability}</td><td><Link href={`/developers/${d.id}?project=${selectedProject.id}`} aria-label={`Open ${d.name} profile`}><ArrowRight size={15}/></Link></td></tr>)}</tbody></table></div>}
        {view!=='map'&&<div className="result-pagination"><span>Showing <strong>{results.length ? (currentPage - 1) * PAGE_SIZE + 1 : 0}–{Math.min(currentPage * PAGE_SIZE, results.length)}</strong> of {results.length} developers</span><div className="result-page-buttons"><button type="button" disabled={currentPage===1} onClick={()=>setCurrentPage(page=>Math.max(1,page-1))}>Previous</button>{Array.from({length:pageCount},(_,index)=>index+1).map(page=><button type="button" key={page} className={currentPage===page?'page-number':''} aria-label={`Page ${page}`} aria-current={currentPage===page?'page':undefined} onClick={()=>setCurrentPage(page)}>{page}</button>)}<button type="button" disabled={currentPage===pageCount} onClick={()=>setCurrentPage(page=>Math.min(pageCount,page+1))}>Next <ArrowRight size={12}/></button></div></div>}
      </section>
      <aside className="match-aside"><div className="aside-card map-card"><div className="aside-heading"><div><span className="section-kicker"><span className="kicker-square"/> MATCH INTELLIGENCE</span><h3>Project match map</h3><p className="map-project-label">{selectedProject.title}</p></div><button aria-label="Match map information" onClick={()=>setShowMatchInfo(true)}><CircleHelp size={15}/></button></div><MatchMap selected={selected} onSelect={dev=>setSelectedId(dev.id)} project={selectedProject} xAxis={mapXAxis} profiles={mapProfiles}/><p className="map-explainer">Select a profile point to compare details. The map plots {mapAxisLabels[mapXAxis].toLowerCase()} against project-history fit for {selectedProject.title}.</p></div><SelectedExplanation dev={selected} project={selectedProject} onInvite={()=>setInvite(selected)} onInfo={()=>setShowMatchInfo(true)}/></aside>
    </div>
    <div className="discover-disclaimer">FORGE match scores compare the selected sample brief with profile information using weighted, explainable estimates. They are not guarantees of project outcomes.</div>
  </div>{invite && <InviteModal dev={invite} activeProject={selectedProject} projectOptions={projectOptions} close={()=>setInvite(null)}/>}{showMatchInfo&&<Modal title="How match scores work" onClose={()=>setShowMatchInfo(false)}><div className="match-info-dialog"><p>FORGE recalculates each profile against the selected sample brief using five weighted, explainable signals.</p><ul><li>Technical fit against priority skills · 34%</li><li>Relevant project history · 22%</li><li>Experience level · 18%</li><li>Budget compatibility · 14%</li><li>Availability · 12%</li></ul><small>Profiles and project briefs are illustrative prototype data, not live recommendations or a hiring guarantee.</small></div></Modal>}</main>
}
