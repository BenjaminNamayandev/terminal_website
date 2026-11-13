import { FiMoon, FiSun } from 'react-icons/fi'

import { setTheme, useTheme } from '../theme.js'

function ThemeToggle() {
  const theme = useTheme()
  const isLight = theme === 'light'
  const Icon = isLight ? FiMoon : FiSun

  return (
    <button
      type="button"
      className="topnav-link theme-toggle"
      aria-label="Light mode"
      aria-pressed={isLight}
      title={isLight ? 'Switch to dark mode' : 'Switch to light mode'}
      onClick={() => setTheme(isLight ? 'dark' : 'light')}
    >
      <Icon aria-hidden="true" />
    </button>
  )
}

export default ThemeToggle
