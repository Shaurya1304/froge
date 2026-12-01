'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowRight, Bell, BriefcaseBusiness, ChevronDown, CreditCard, FileText, Home, Menu, MessageSquare, Search, Settings, X, Zap } from 'lucide-react'
import { authClient } from '@/lib/auth-client'

export function Logo({ light = false }: { light?: boolean }) {
  return <Link href="/" className={`brand ${light ? 'brand-light' : ''}`} aria-label="FORGE home"><span className="brand-mark"><span /></span><span>FORGE</span></Link>
}

export function SiteHeader({ dark = false, active = '', dashboard = false }: { dark?: boolean; active?: string; dashboard?: boolean }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [menu, setMenu] = useState<'profile' | 'notifications' | 'pricing' | null>(null)
  const [searchOpen, setSearchOpen] = useState(false)
  const { data: session } = authClient.useSession()
  const profileName = session?.user.name?.trim() || session?.user.email?.split('@')[0]
  const displayName = profileName || 'Your account'
  const profileInitials = profileName?.split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0]).join('').toUpperCase() || 'U'
  const avatarUrl = session?.user.image?.trim()
  const nav = dashboard
    ? [['Home', '/'], ['Find Developers', '/developers'], ['My Projects', '/projects'], ['How It Works', '/#how-it-works']]
    : [['How It Works', '/#how-it-works'], ['For Clients', '/projects/new'], ['For Developers', '/developers']]
  return <header className={`site-header ${dark ? 'site-header-dark' : ''}`}>
    <div className="header-inner"><Logo light={dark} />
      <nav className="desktop-nav" aria-label="Main navigation">
        {nav.map(([label, href]) => <Link key={label} className={active === label ? 'nav-active' : ''} href={href}>{label}</Link>)}
        {dashboard ? <button className={`nav-menu ${menu === 'pricing' ? 'nav-active' : ''}`} aria-expanded={menu === 'pricing'} onClick={() => setMenu(menu === 'pricing' ? null : 'pricing')}>Pricing</button> : <><button className={`nav-menu ${menu === 'pricing' ? 'nav-active' : ''}`} aria-expanded={menu === 'pricing'} onClick={() => setMenu(menu === 'pricing' ? null : 'pricing')}>Pricing</button><button className="nav-menu" aria-expanded={menu === 'profile'} onClick={() => setMenu(menu === 'profile' ? null : 'profile')}>Resources <ChevronDown size={13} /></button></>}
      </nav>
      <div className="header-actions">
        <button className="icon-button header-search" aria-label="Search" onClick={() => setSearchOpen(!searchOpen)}><Search size={17} /></button>
        {dark ? <><Link className="login-link" href="/sign-in">Client sign in</Link><Link className="button button-blue button-small" href="/projects/new">Get started <span>↗</span></Link></> : <>
          <button className="icon-button" aria-label="Notifications" aria-expanded={menu === 'notifications'} onClick={() => setMenu(menu === 'notifications' ? null : 'notifications')}><Bell size={17} /><i className="notification-dot" /></button>
          <button className="user-chip" aria-expanded={menu === 'profile'} onClick={() => setMenu(menu === 'profile' ? null : 'profile')}>{avatarUrl ? <img src={avatarUrl} alt="" /> : <span className="user-avatar-fallback" aria-hidden="true">{profileInitials || 'U'}</span>}<span>{displayName}</span><ChevronDown size={13} /></button>
        </>}
        <button className="mobile-menu-button" aria-label={mobileOpen ? 'Close menu' : 'Open menu'} aria-expanded={mobileOpen} onClick={() => setMobileOpen(!mobileOpen)}>{mobileOpen ? <X size={21} /> : <Menu size={21} />}</button>
      </div>
      {menu && <div className="header-popover">{menu === 'notifications' ? <><strong>Notifications</strong><p>Your shortlist is ready to review.</p><p>Arjun Mehta updated his availability.</p></> : menu === 'pricing' ? <><strong>Scope-first pricing</strong><p>Project estimates follow the requirements and milestones in your brief.</p><Link href="/projects/new">Build a project brief <ArrowRight size={13}/></Link></> : <><Link href="/developers">Talent network</Link><Link href="/#how-it-works">How FORGE works</Link><Link href="/projects/new">Project workspace</Link></>}</div>}
      {searchOpen && <div className="header-search-pop"><Search size={16} /><input autoFocus aria-label="Search FORGE" placeholder="Search developers, skills, projects…" onKeyDown={(event) => { if (event.key === 'Enter') window.location.href = '/developers' }} /><Link href="/developers">Browse talent</Link></div>}
    </div>
    {mobileOpen && <nav className="mobile-nav" aria-label="Mobile navigation">{nav.map(([label, href]) => <Link key={label} href={href} onClick={() => setMobileOpen(false)}>{label}</Link>)}{dashboard ? <button className="mobile-nav-action" onClick={()=>{setMenu('pricing');setMobileOpen(false)}}>Pricing</button> : <><button className="mobile-nav-action" onClick={()=>{setMenu('pricing');setMobileOpen(false)}}>Pricing</button><Link href="/developers" onClick={() => setMobileOpen(false)}>Find developers</Link><Link href="/sign-in" onClick={() => setMobileOpen(false)}>Client sign in</Link><Link href="/projects/new" onClick={() => setMobileOpen(false)}>Start a project</Link></>}</nav>}
  </header>
}

export function WorkspaceShell({ children, active = 'Projects' }: { children: ReactNode; active?: string }) {
  const [open, setOpen] = useState(false)
  const [notice, setNotice] = useState<'payments' | 'settings' | 'help' | 'profile' | 'notifications' | null>(null)
  const [signOutError, setSignOutError] = useState<string | null>(null)
  const [isSigningOut, setIsSigningOut] = useState(false)
  const router = useRouter()
  const { data: session } = authClient.useSession()
  const displayName = session?.user.name?.trim() || 'Client account'
  const profileInitial = displayName === 'Client account' ? 'C' : displayName.charAt(0).toUpperCase()
  const profileEmail = session?.user.email
  const handleSignOut = async () => {
    setSignOutError(null)
    setIsSigningOut(true)
    try {
      const { error } = await authClient.signOut()
      if (error) {
        setSignOutError('Could not sign out. Please try again.')
        return
      }
      setNotice(null)
      router.replace('/')
      router.refresh()
    } catch {
      setSignOutError('Could not sign out. Please try again.')
    } finally {
      setIsSigningOut(false)
    }
  }
  const items = [
    { label: 'Overview', href: '/', icon: Home },
    { label: 'New project', href: '/projects/new', icon: Zap },
    { label: 'Projects', href: '/projects', icon: BriefcaseBusiness },
    { label: 'Find developers', href: '/developers', icon: Search },
    { label: 'Messages', href: '/developers', icon: MessageSquare },
    { label: 'Contracts', href: '/projects/ai-document-assistant/specification', icon: FileText },
    { label: 'Payments', href: '#payments', icon: CreditCard },
  ]
  const noticeText = notice === 'payments' ? 'Payments are not connected in this frontend prototype. No transactions or charges are processed.' : notice === 'settings' ? 'Workspace settings are represented here as a prototype.' : notice === 'help' ? 'Describe your project in the conversation. FORGE will capture confirmed details and keep open questions visible as you go.' : notice === 'notifications' ? 'You’re all caught up. New project and hiring updates will appear here.' : `${displayName} · Client workspace`
  return <div className="workspace-layout">
    <aside className={`workspace-sidebar ${open ? 'sidebar-open' : ''}`}>
      <div className="sidebar-brand-row"><Logo /><button className="sidebar-close" aria-label="Close navigation" onClick={() => setOpen(false)}><X size={18} /></button></div>
      <button type="button" className="workspace-switch" aria-expanded={notice === 'profile'} onClick={() => { setSignOutError(null); setNotice(notice === 'profile' ? null : 'profile') }}><span className="workspace-avatar">{profileInitial}</span><span><strong>{displayName}</strong><small>Client workspace</small></span><ChevronDown size={14} /></button>
      <button className="button button-blue sidebar-new" onClick={() => window.location.href = '/projects/new'}><span>＋</span> New project</button>
      <div className="sidebar-label">WORKSPACE</div>
      <nav className="sidebar-nav" aria-label="Workspace navigation">{items.slice(2).map(({ label, href, icon: Icon }) => label === 'Payments' ? <button key={label} type="button" onClick={() => setNotice('payments')}><Icon size={16} />{label}</button> : <Link key={label} href={href} className={active === label ? 'sidebar-active' : ''} onClick={() => setOpen(false)}><Icon size={16} />{label}{label === 'Messages' && <span className="sidebar-count">2</span>}</Link>)}</nav>
      <div className="sidebar-label sidebar-label-spaced">DISCOVER</div>
      <nav className="sidebar-nav"><Link href="/developers"><Search size={16} />Find developers</Link><Link href="/#how-it-works"><Zap size={16} />How it works</Link></nav>
      <div className="sidebar-bottom"><button type="button" onClick={() => setNotice('settings')}><Settings size={16} /> Settings</button><button type="button" className="sidebar-help" onClick={() => setNotice('help')}><span className="help-icon">?</span><span><strong>Need a hand?</strong><small>Open project guidance</small></span></button></div>
    </aside>
    {open && <button className="sidebar-scrim" aria-label="Close navigation" onClick={() => setOpen(false)} />}
    <div className="workspace-main"><div className="workspace-mobilebar"><button aria-label="Open navigation" onClick={() => setOpen(true)}><Menu size={19} /></button><Logo /><div className="mobilebar-actions"><button aria-label="Notifications" onClick={() => setNotice('notifications')}><Bell size={17} /></button></div></div>{children}</div>
    {notice && <Modal title={notice === 'payments' ? 'Payments' : notice === 'settings' ? 'Workspace settings' : notice === 'help' ? 'Project guidance' : notice === 'notifications' ? 'Notifications' : 'Client workspace'} onClose={() => setNotice(null)}>{notice === 'profile' ? <div className="profile-modal-copy"><p>{noticeText}</p>{profileEmail && <p className="profile-modal-email">{profileEmail}</p>}{signOutError && <p className="profile-modal-error" role="alert">{signOutError}</p>}<button className="button button-quiet" type="button" disabled={isSigningOut} onClick={handleSignOut}>{isSigningOut ? 'Signing out…' : 'Sign out'}</button></div> : <div className="notice-modal-copy"><p>{noticeText}</p>{notice === 'help' && <Link className="button button-blue" href="/projects/new" onClick={() => setNotice(null)}>Continue project brief <ArrowRight size={14}/></Link>}</div>}</Modal>}
  </div>
}

export function Reveal({ children, className = '', delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const node = ref.current
    if (!node) return
    node.classList.add('reveal-pending')
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        node.classList.add('reveal-visible')
        node.classList.remove('reveal-pending')
        observer.unobserve(node)
      }
    }, { threshold: 0.1, rootMargin: '0px 0px -36px 0px' })
    observer.observe(node)
    return () => observer.disconnect()
  }, [])
  return <div ref={ref} className={`reveal ${className}`} style={{ '--reveal-delay': `${delay}ms` } as React.CSSProperties}>{children}</div>
}

export function Modal({ title, children, onClose }: { title: string; children: ReactNode; onClose: () => void }) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  return <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}><section className="modal-panel" role="dialog" aria-modal="true" aria-labelledby="modal-title"><button className="modal-close" aria-label="Close dialog" onClick={onClose}><X size={18} /></button><h2 id="modal-title">{title}</h2>{children}</section></div>
}

export function Stat({ value, label }: { value: string; label: string }) { return <div className="stat-block"><strong>{value}</strong><span>{label}</span></div> }
