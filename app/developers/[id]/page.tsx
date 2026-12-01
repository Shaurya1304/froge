import { headers } from 'next/headers'
import DeveloperProfilePage from '@/components/forge/developer-profile'
import { auth } from '@/lib/auth'
import { matchProjects } from '@/lib/project-matching'
import { getProjectsForUser } from '@/lib/projects'

export default async function DeveloperProfileRoute({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const session = await auth.api.getSession({ headers: await headers() })
  const projects = session?.user ? await getProjectsForUser(session.user.id) : matchProjects

  return <DeveloperProfilePage id={id} projects={projects} />
}
