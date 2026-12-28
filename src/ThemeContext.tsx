import { createContext, useContext, useState, useLayoutEffect, type ReactNode } from 'react'

type Theme = 'light' | 'dark'
const ThemeContext = createContext<{theme: Theme, toggleTheme: () => void} | null>(null)

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(() => {
    try { return localStorage.getItem('vijay-theme') === 'light' ? 'light' : 'dark' }
    catch { return 'dark' }
  })
  useLayoutEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', theme === 'dark')
    root.classList.toggle('light', theme === 'light')
    try { localStorage.setItem('vijay-theme', theme) } catch { /* Storage is optional. */ }
  }, [theme])
  return <ThemeContext.Provider value={{ theme, toggleTheme: () => setTheme(t => t === 'dark' ? 'light' : 'dark') }}>{children}</ThemeContext.Provider>
}
export function useTheme() {
  const value = useContext(ThemeContext)
  if (!value) throw new Error('Missing theme provider')
  return value
}
