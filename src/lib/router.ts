import { useCallback, useEffect, useState } from 'react'

export type Route =
  | 'landing'
  | 'welcome'
  | 'dashboard'
  | 'prep'
  | 'assistant'
  | 'explainer'
  | 'notes'
  | 'settings'
  | 'privacy'

export const PATHS: Record<Route, string> = {
  landing: '/',
  welcome: '/welcome',
  dashboard: '/app',
  prep: '/app/prep',
  assistant: '/app/assistant',
  explainer: '/app/explainer',
  notes: '/app/notes',
  settings: '/app/settings',
  privacy: '/app/privacy',
}

export function routeFromPath(pathname: string): Route {
  const clean = pathname.replace(/\/+$/, '') || '/'
  const hit = (Object.keys(PATHS) as Route[]).find((r) => PATHS[r] === clean)
  return hit ?? (clean.startsWith('/app') ? 'dashboard' : 'landing')
}

export type Navigate = (route: Route, opts?: { replace?: boolean }) => void

/** Minimal History-API router. Vercel rewrites unknown paths to index.html. */
export function useRouter() {
  const [route, setRoute] = useState<Route>(() => routeFromPath(window.location.pathname))

  useEffect(() => {
    const onPop = () => setRoute(routeFromPath(window.location.pathname))
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  const navigate = useCallback<Navigate>((next, opts) => {
    const path = PATHS[next]
    if (window.location.pathname !== path) {
      if (opts?.replace) window.history.replaceState(null, '', path)
      else window.history.pushState(null, '', path)
    }
    setRoute(next)
    window.scrollTo({ top: 0 })
  }, [])

  return { route, navigate }
}
