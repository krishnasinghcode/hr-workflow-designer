import { create } from 'zustand'

export type Theme = 'light' | 'dark' | 'midnight'

interface ThemeState {
  theme: Theme
  setTheme: (theme: Theme) => void
}

function applyTheme(theme: Theme) {
  const root = document.documentElement
  root.setAttribute('data-theme', theme)
  try { localStorage.setItem('hr-wf-theme', theme) } catch { /* ignore */ }
}

export const useThemeStore = create<ThemeState>((set) => ({
  theme: 'light',
  setTheme: (theme) => {
    applyTheme(theme)
    set({ theme })
  },
}))

// Call once on boot to restore saved theme
export function initTheme() {
  try {
    const saved = localStorage.getItem('hr-wf-theme') as Theme | null
    const theme: Theme = saved ?? 'light'
    applyTheme(theme)
    useThemeStore.setState({ theme })
  } catch {
    applyTheme('light')
  }
}
