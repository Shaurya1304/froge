'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowRight, Check, LockKeyhole, ShieldCheck, Sparkles } from 'lucide-react'
import { authClient } from '@/lib/auth-client'
import { Logo } from '@/components/forge/shared'

type ClientAuthFormProps = {
  mode: 'sign-in' | 'sign-up'
  nextPath: string
}

export function ClientAuthForm({ mode, nextPath }: ClientAuthFormProps) {
  const router = useRouter()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const isSignUp = mode === 'sign-up'

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setIsSubmitting(true)

    try {
      const result = isSignUp
        ? await authClient.signUp.email({ name: name.trim(), email: email.trim(), password })
        : await authClient.signIn.email({ email: email.trim(), password })

      if (result.error) {
        setError('We couldn’t continue with those details. Check your email and password, then try again.')
        return
      }

      router.replace(nextPath)
      router.refresh()
    } catch {
      setError('We couldn’t complete your request. Please try again in a moment.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const accountLink = `${isSignUp ? '/sign-in' : '/sign-up'}?next=${encodeURIComponent(nextPath)}`

  return (
    <main className="client-auth-page">
      <div className="client-auth-card">
        <section className="client-auth-main" aria-labelledby="client-auth-title">
          <div className="client-auth-brand-row">
            <Logo />
            <span className="client-auth-label">CLIENT WORKSPACE</span>
          </div>

          <div className="client-auth-content">
            <span className="client-auth-eyebrow"><LockKeyhole size={13} /> PRIVATE CLIENT PORTAL</span>
            <h1 id="client-auth-title">{isSignUp ? 'Start with a clear plan.' : 'Welcome back.'}</h1>
            <p className="client-auth-intro">
              {isSignUp
                ? 'Create your account to shape a project brief and keep your next steps in one place.'
                : 'Sign in to continue shaping your project and pick up where you left off.'}
            </p>

            <form className="client-auth-form" onSubmit={handleSubmit}>
              {isSignUp && (
                <div className="client-auth-field">
                  <label htmlFor="client-name">Your name</label>
                  <input
                    autoComplete="name"
                    id="client-name"
                    maxLength={100}
                    onChange={(event) => setName(event.target.value)}
                    required
                    value={name}
                  />
                </div>
              )}
              <div className="client-auth-field">
                <label htmlFor="client-email">Email address</label>
                <input
                  autoComplete="email"
                  id="client-email"
                  onChange={(event) => setEmail(event.target.value)}
                  required
                  type="email"
                  value={email}
                />
              </div>
              <div className="client-auth-field">
                <label htmlFor="client-password">Password</label>
                <input
                  autoComplete={isSignUp ? 'new-password' : 'current-password'}
                  id="client-password"
                  maxLength={128}
                  minLength={8}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  type="password"
                  value={password}
                />
                {isSignUp && <small>Use at least 8 characters.</small>}
              </div>

              {error && <p className="client-auth-error" role="alert">{error}</p>}

              <button className="client-auth-submit" disabled={isSubmitting} type="submit">
                {isSubmitting ? 'Please wait…' : isSignUp ? 'Create client account' : 'Sign in'}
                {!isSubmitting && <ArrowRight size={16} />}
              </button>
            </form>

            <p className="client-auth-switch">
              {isSignUp ? 'Already have a client account?' : 'New to FORGE?'}{' '}
              <Link href={accountLink}>{isSignUp ? 'Sign in' : 'Create an account'}</Link>
            </p>
            <div className="client-auth-privacy"><ShieldCheck size={15} /><span>Your sign-in is protected with an encrypted session.</span></div>
          </div>
        </section>

        <aside className="client-auth-aside" aria-label="About the client workspace">
          <div className="client-auth-aside-mark"><span><Sparkles size={17} /></span><span>FORGE CLIENTS</span></div>
          <div className="client-auth-aside-copy">
            <p className="client-auth-aside-kicker">A BETTER WAY TO BUILD</p>
            <h2>Good software starts with the right questions.</h2>
            <p>Turn your idea into a clear brief, align on scope, and move forward with confidence.</p>
            <ul>
              <li><Check size={15} /> Keep goals and requirements organized</li>
              <li><Check size={15} /> Review the brief before you commit</li>
              <li><Check size={15} /> Find the right people for the work</li>
            </ul>
          </div>
          <div className="client-auth-aside-foot"><span className="client-auth-aside-dot" /> Your project workspace, in one place</div>
        </aside>
      </div>
    </main>
  )
}
