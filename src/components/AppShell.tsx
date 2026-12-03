import { useEffect, type ReactNode } from 'react'
import { BookOpen, CalendarHeart, House, Moon, NotebookPen, MessageCircleHeart, Settings, ShieldCheck, Sun, type LucideIcon } from 'lucide-react'
import type { Navigate, Route } from '../lib/router'
import { useApp } from '../state/AppStore'
import { Logo } from './Common'
import { cx } from './ui'

type NavItem = { route: Route; label: string; short: string; icon: LucideIcon; tone: string }

export const NAV: NavItem[] = [
  { route: 'dashboard', label: 'Home', short: 'Home', icon: House, tone: 'mint' },
  { route: 'prep', label: 'Appointment Prep', short: 'Prep', icon: CalendarHeart, tone: 'sun' },
  { route: 'assistant', label: 'AI Assistant', short: 'Ask Pip', icon: MessageCircleHeart, tone: 'lilac' },
  { route: 'explainer', label: 'Medical Explainer', short: 'Explain', icon: BookOpen, tone: 'sky' },
  { route: 'notes', label: 'Health Notes', short: 'Notes', icon: NotebookPen, tone: 'coral' },
]
const SECONDARY: NavItem[] = [
  { route: 'settings', label: 'Settings', short: 'Settings', icon: Settings, tone: 'mint' },
  { route: 'privacy', label: 'Privacy & Data', short: 'Privacy', icon: ShieldCheck, tone: 'mint' },
]

export function AppShell({ route, navigate, children }: { route: Route; navigate: Navigate; children: ReactNode }) {
  const { resolvedTheme, toggleTheme, play } = useApp()

  // Move focus to the page title on navigation so screen readers announce the new page.
  useEffect(() => {
    const el = document.querySelector<HTMLElement>('[data-page-title]')
    if (el && document.activeElement !== el) el.focus({ preventScroll: true })
    const label = [...NAV, ...SECONDARY].find((n) => n.route === route)?.label
    document.title = label && route !== 'dashboard' ? `${label} · CareBridge AI` : 'CareBridge AI'
  }, [route])

  const go = (r: Route) => {
    play('tap')
    navigate(r)
  }

  const themeButton = (
    <button
      type="button"
      className="icon-btn theme-btn"
      onClick={toggleTheme}
      aria-label={resolvedTheme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
      title={resolvedTheme === 'dark' ? 'Light theme' : 'Dark theme'}
    >
      {resolvedTheme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
    </button>
  )

  return (
    <div className="shell">
      <a href="#main" className="skip-link">
        Skip to content
      </a>

      <aside className="sidebar" aria-label="Main">
        <Logo onClick={() => navigate('landing')} />
        <nav className="side-nav" aria-label="Features">
          {NAV.map((n) => (
            <NavButton key={n.route} item={n} active={route === n.route} onClick={() => go(n.route)} />
          ))}
        </nav>
        <nav className="side-nav side-nav--secondary" aria-label="Account and privacy">
          {SECONDARY.map((n) => (
            <NavButton key={n.route} item={n} active={route === n.route} onClick={() => go(n.route)} />
          ))}
        </nav>
        <div className="sidebar-foot">
          <div className="sidebar-local">
            <ShieldCheck size={18} aria-hidden="true" />
            <span>Notes stay in this browser. Nothing is sent to AI unless you ask.</span>
          </div>
          <div className="sidebar-foot-row">
            {themeButton}
            <span className="sidebar-foot-hint">{resolvedTheme === 'dark' ? 'Night mode' : 'Day mode'}</span>
          </div>
        </div>
      </aside>

      <header className="mobile-top">
        <Logo compact onClick={() => navigate('landing')} />
        <div className="mobile-top-actions">
          {themeButton}
          <button
            type="button"
            className={cx('icon-btn', route === 'privacy' && 'is-active')}
            onClick={() => go('privacy')}
            aria-label="Privacy and data"
            aria-current={route === 'privacy' ? 'page' : undefined}
          >
            <ShieldCheck size={20} />
          </button>
          <button
            type="button"
            className={cx('icon-btn', route === 'settings' && 'is-active')}
            onClick={() => go('settings')}
            aria-label="Settings"
            aria-current={route === 'settings' ? 'page' : undefined}
          >
            <Settings size={20} />
          </button>
        </div>
      </header>

      <main id="main" className="main" tabIndex={-1}>
        <div className="page" key={route}>
          {children}
        </div>
        <footer className="app-footer">
          <span>CareBridge AI · Prototype · Not a medical device</span>
          <button type="button" className="link-btn" onClick={() => navigate('privacy')}>
            Privacy & data
          </button>
        </footer>
      </main>

      <nav className="tabbar" aria-label="Features">
        {NAV.map((n) => {
          const Icon = n.icon
          const active = route === n.route
          return (
            <button
              key={n.route}
              type="button"
              className={cx('tab', `tone-${n.tone}`, active && 'is-active')}
              aria-current={active ? 'page' : undefined}
              onClick={() => go(n.route)}
            >
              <span className="tab-icon">
                <Icon size={22} aria-hidden="true" />
              </span>
              <span className="tab-label">{n.short}</span>
            </button>
          )
        })}
      </nav>
    </div>
  )
}

function NavButton({ item, active, onClick }: { item: NavItem; active: boolean; onClick: () => void }) {
  const Icon = item.icon
  return (
    <button type="button" className={cx('nav-item', `tone-${item.tone}`, active && 'is-active')} aria-current={active ? 'page' : undefined} onClick={onClick}>
      <span className="nav-icon">
        <Icon size={20} aria-hidden="true" />
      </span>
      {item.label}
    </button>
  )
}
