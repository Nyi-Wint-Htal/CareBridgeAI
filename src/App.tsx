import { useRouter } from './lib/router'
import { AppStoreProvider } from './state/AppStore'
import { SessionStoreProvider } from './state/SessionStore'
import { ToastProvider } from './components/Toast'
import { AppShell } from './components/AppShell'
import { Landing } from './pages/Landing'
import { Onboarding } from './pages/Onboarding'
import { Dashboard } from './pages/Dashboard'
import { AppointmentPrep } from './pages/AppointmentPrep'
import { Assistant } from './pages/Assistant'
import { Explainer } from './pages/Explainer'
import { Notes } from './pages/Notes'
import { SettingsPage } from './pages/Settings'
import { Privacy } from './pages/Privacy'

function Router() {
  const { route, navigate } = useRouter()

  if (route === 'landing') return <Landing navigate={navigate} />
  if (route === 'welcome') return <Onboarding navigate={navigate} />

  return (
    <AppShell route={route} navigate={navigate}>
      {route === 'dashboard' && <Dashboard navigate={navigate} />}
      {route === 'prep' && <AppointmentPrep navigate={navigate} />}
      {route === 'assistant' && <Assistant />}
      {route === 'explainer' && <Explainer navigate={navigate} />}
      {route === 'notes' && <Notes navigate={navigate} />}
      {route === 'settings' && <SettingsPage navigate={navigate} />}
      {route === 'privacy' && <Privacy navigate={navigate} />}
    </AppShell>
  )
}

export default function App() {
  return (
    <AppStoreProvider>
      <ToastProvider>
        <SessionStoreProvider>
          <Router />
        </SessionStoreProvider>
      </ToastProvider>
    </AppStoreProvider>
  )
}
