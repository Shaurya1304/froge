'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'
import { ArrowRight, BriefcaseBusiness, Check, Clock3, Edit3, Save, Sparkles, Users, X } from 'lucide-react'
import { Modal } from '@/components/forge/shared'
import { updateProject } from '@/app/projects/actions'
import type { ProjectEntry } from '@/lib/project-matching'

type ProjectDraft = {
  title: string
  summary: string
  prioritySkills: string
  contextSignals: string
  targetExperienceYears: string
  maxHourlyRate: string
  startWindowWeeks: string
}

function toDraft(project: ProjectEntry): ProjectDraft {
  return {
    title: project.title,
    summary: project.summary,
    prioritySkills: project.prioritySkills.join(', '),
    contextSignals: project.contextSignals.join(', '),
    targetExperienceYears: String(project.targetExperienceYears),
    maxHourlyRate: String(project.maxHourlyRate),
    startWindowWeeks: String(project.startWindowWeeks),
  }
}

function splitList(value: string) {
  return [...new Set(value.split(',').map(item => item.trim()).filter(Boolean))]
}

export default function ProjectLibrary({ projects: initialProjects, activeProjectId, canEdit }: {
  projects: ProjectEntry[]
  activeProjectId?: string
  canEdit: boolean
}) {
  const router = useRouter()
  const [projects, setProjects] = useState(initialProjects)
  const [editingProject, setEditingProject] = useState<ProjectEntry | null>(null)
  const [draft, setDraft] = useState<ProjectDraft | null>(null)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [savedTitle, setSavedTitle] = useState('')
  const activeProject = projects.find(project => project.id === activeProjectId || project.slug === activeProjectId)

  const openEditor = (project: ProjectEntry) => {
    setEditingProject(project)
    setDraft(toDraft(project))
    setSaveError('')
    setSavedTitle('')
  }

  const closeEditor = () => {
    if (saving) return
    setEditingProject(null)
    setDraft(null)
    setSaveError('')
  }

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!editingProject || !draft) return
    setSaving(true)
    setSaveError('')
    try {
      const updated = await updateProject(editingProject.id, {
        title: draft.title,
        summary: draft.summary,
        prioritySkills: splitList(draft.prioritySkills),
        contextSignals: splitList(draft.contextSignals),
        targetExperienceYears: Number(draft.targetExperienceYears),
        maxHourlyRate: Number(draft.maxHourlyRate),
        startWindowWeeks: Number(draft.startWindowWeeks),
      })
      setProjects(current => current.map(project => project.id === updated.id ? updated : project))
      setSavedTitle(updated.title)
      setEditingProject(null)
      setDraft(null)
      router.refresh()
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : 'Could not save this project. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  return <>
    <header className="project-index-header">
      <div>
        <span className="section-kicker"><span className="kicker-square" /> YOUR PROJECT WORKSPACE</span>
        <h1>My projects</h1>
        <p>{canEdit ? 'Edit a brief once and keep its developer matching signals in sync.' : 'Browse the sample project briefs and their matching talent.'}</p>
      </div>
      <Link className="button button-blue" href="/projects/new"><BriefcaseBusiness size={15} /> Start a new brief <ArrowRight size={14} /></Link>
    </header>

    {activeProject && <div className="project-current-banner" role="status">
      <span className="project-current-icon"><Sparkles size={15} /></span>
      <div><small>ACTIVE IN DEVELOPER MATCHING</small><strong>{activeProject.title}</strong></div>
      <Link href={`/developers?project=${activeProject.id}`}>Continue matching <ArrowRight size={13} /></Link>
    </div>}
    {savedTitle && <p className="project-save-notice" role="status"><Check size={14} /> Saved “{savedTitle}”. Matching uses the updated brief.</p>}

    <div className="project-library-summary"><span><BriefcaseBusiness size={15} /> {projects.length} projects</span><span><Users size={15} /> Shared with developer matching</span></div>
    <section className="projects-library-grid" aria-label="Project briefs">
      {projects.map((project, index) => {
        const isActive = activeProject?.id === project.id
        return <article className={`project-library-card ${isActive ? 'project-library-card-active' : ''}`} key={project.id}>
          <div className="project-library-card-top"><span className="project-index">{String(index + 1).padStart(2, '0')}</span><span className="project-sample-badge">{canEdit ? 'Your brief' : 'Sample brief'}</span></div>
          <div className="project-library-copy"><h2>{project.title}</h2><p>{project.summary}</p></div>
          <div className="project-library-metrics">
            <div><small>Rate target</small><strong>Up to ₹{project.maxHourlyRate.toLocaleString('en-IN')} / hr</strong></div>
            <div><small>Experience</small><strong>{project.targetExperienceYears}+ years</strong></div>
            <div><small><Clock3 size={12} /> Start window</small><strong>Within {project.startWindowWeeks} weeks</strong></div>
          </div>
          <div className="project-library-skills"><span>PRIORITY SKILLS</span><div>{project.prioritySkills.slice(0, 4).map(skill => <span key={skill}>{skill}</span>)}{project.prioritySkills.length > 4 && <span>+{project.prioritySkills.length - 4}</span>}</div></div>
          <div className="project-library-footer">
            <div className="project-library-actions">
              <Link className="button button-outline button-small" href={`/developers?project=${project.id}`}>{isActive ? 'View matching' : 'Find developers'} <ArrowRight size={13} /></Link>
              {canEdit
                ? <button type="button" className="button button-quiet button-small" onClick={() => openEditor(project)}><Edit3 size={13} /> Edit</button>
                : <Link className="button button-quiet button-small" href={`/sign-in?next=${encodeURIComponent(`/projects?project=${project.id}`)}`}>Sign in to edit</Link>}
            </div>
            {isActive && <small className="project-active-label"><Sparkles size={12} /> Active match</small>}
          </div>
        </article>
      })}
    </section>
    <p className="project-library-note">{canEdit ? 'Edits save to your account and update developer matching.' : 'Starter briefs are samples. Sign in to save project edits to your account.'}</p>

    {editingProject && draft && <Modal title={`Edit ${editingProject.title}`} onClose={closeEditor}>
      <form className="project-edit-form" onSubmit={handleSave}>
        <p>Changes are saved to your account and reused by developer matching.</p>
        <label htmlFor="edit-project-title">Project title</label>
        <input id="edit-project-title" value={draft.title} maxLength={80} onChange={event => setDraft(current => current ? { ...current, title: event.target.value } : current)} required />
        <label htmlFor="edit-project-summary">Brief summary</label>
        <textarea id="edit-project-summary" value={draft.summary} maxLength={600} rows={3} onChange={event => setDraft(current => current ? { ...current, summary: event.target.value } : current)} required />
        <label htmlFor="edit-project-skills">Priority skills</label>
        <input id="edit-project-skills" value={draft.prioritySkills} onChange={event => setDraft(current => current ? { ...current, prioritySkills: event.target.value } : current)} aria-describedby="edit-project-skills-help" required />
        <small id="edit-project-skills-help">Separate skills with commas.</small>
        <label htmlFor="edit-project-signals">Related work keywords</label>
        <input id="edit-project-signals" value={draft.contextSignals} onChange={event => setDraft(current => current ? { ...current, contextSignals: event.target.value } : current)} aria-describedby="edit-project-signals-help" required />
        <small id="edit-project-signals-help">These keywords help explain project-history fit. Separate with commas.</small>
        <div className="project-edit-numbers">
          <div><label htmlFor="edit-project-budget">Hourly target (₹)</label><input id="edit-project-budget" type="number" min={300} max={500000} step={100} value={draft.maxHourlyRate} onChange={event => setDraft(current => current ? { ...current, maxHourlyRate: event.target.value } : current)} required /></div>
          <div><label htmlFor="edit-project-experience">Experience target (years)</label><input id="edit-project-experience" type="number" min={1} max={40} value={draft.targetExperienceYears} onChange={event => setDraft(current => current ? { ...current, targetExperienceYears: event.target.value } : current)} required /></div>
          <div><label htmlFor="edit-project-start">Start window (weeks)</label><input id="edit-project-start" type="number" min={0} max={52} value={draft.startWindowWeeks} onChange={event => setDraft(current => current ? { ...current, startWindowWeeks: event.target.value } : current)} required /></div>
        </div>
        {saveError && <p className="project-edit-error" role="alert">{saveError}</p>}
        <div className="project-edit-actions"><button type="button" className="button button-outline" onClick={closeEditor} disabled={saving}><X size={14} /> Cancel</button><button type="submit" className="button button-blue" disabled={saving}>{saving ? 'Saving…' : 'Save project'} <Save size={14} /></button></div>
      </form>
    </Modal>}
  </>
}
