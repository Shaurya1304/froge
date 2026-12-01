import type { Metadata } from 'next'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { ClientAuthForm } from '@/components/forge/client-auth-form'
import { auth } from '@/lib/auth'
import { getSafeNextPath } from '@/lib/auth-redirect'

export const metadata: Metadata = {
  title: 'Client sign in',
  description: 'Sign in to your FORGE client workspace.',
}

type SignInPageProps = {
  searchParams: Promise<{ next?: string | string[] }>
}

export default async function SignInPage({ searchParams }: SignInPageProps) {
  const params = await searchParams
  const nextPath = getSafeNextPath(typeof params.next === 'string' ? params.next : undefined)
  const session = await auth.api.getSession({ headers: await headers() })

  if (session?.user) redirect(nextPath)

  return <ClientAuthForm mode="sign-in" nextPath={nextPath} />
}
