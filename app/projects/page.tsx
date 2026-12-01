import { headers } from 'next/headers'
import Link from 'next/link'
import { WorkspaceShell } from '@/components/forge/shared'
import ProjectLibrary from '@/components/forge/project-library'
import { auth } from '@/lib/auth'
import { matchProjects } from '@/lib/project-matching'
import { getProjectsForUser } from '@/lib/projects'

export const metadata = {
  title: 'My Projects',
  description: 'Edit project briefs and keep developer matching aligned with your latest requirements.',
}

type ProjectsPageProps = {
  searchParams: Promise<{ project?: string | string[] }>
}

export default async function ProjectsPage({ searchParams }: ProjectsPageProps) {
  const params = await searchParams
  const activeProjectId = typeof params.project === 'string' ? params.project : undefined
  const session = await auth.api.getSession({ headers: await headers() })
  const projects = session?.user ? await getProjectsForUser(session.user.id) : matchProjects.map(project => ({ ...project, slug: project.id }))

  return <WorkspaceShell active="Projects"><main className="projects-index-page">
    <div className="breadcrumbs"><Link href="/">Workspace</Link><span>/</span><strong>My projects</strong></div>
    <ProjectLibrary projects={projects} activeProjectId={activeProjectId} canEdit={Boolean(session?.user)} />
  </main></WorkspaceShell>
}
