import { headers } from 'next/headers'
import DeveloperDiscoveryPage from '@/components/forge/developer-discovery'
import { auth } from '@/lib/auth'
import { matchProjects } from '@/lib/project-matching'
import { getProjectsForUser } from '@/lib/projects'

type DevelopersPageProps = {
  searchParams: Promise<{ project?: string | string[]; demo?: string | string[] }>
}

export default async function DevelopersPage({ searchParams }: DevelopersPageProps) {
  const params = await searchParams
  const requestedProjectId = typeof params.project === 'string' ? params.project : undefined
  const session = await auth.api.getSession({ headers: await headers() })
  const projects = session?.user ? await getProjectsForUser(session.user.id) : matchProjects
  const demoProject = params.demo === '1' && requestedProjectId
    ? matchProjects.find(project => project.id === requestedProjectId)
    : undefined
  const projectOptions = demoProject && !projects.some(project => project.id === demoProject.id || ('slug' in project && project.slug === demoProject.id))
    ? [...projects, demoProject]
    : projects

  return <DeveloperDiscoveryPage projects={projectOptions} />
}
