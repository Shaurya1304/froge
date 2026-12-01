import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import NewProjectPage from '@/components/forge/new-project-workspace'
import { auth } from '@/lib/auth'

export default async function ProtectedNewProjectPage() {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session?.user) redirect('/sign-in?next=%2Fprojects%2Fnew')

  return <NewProjectPage />
}
