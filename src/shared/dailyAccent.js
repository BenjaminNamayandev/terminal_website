// Picks a vibrant accent color that changes once per local day and publishes it
// as --daily-accent* CSS tokens. index.css maps those onto --accent /
// --accent-hover / --accent-fill per theme, and everything else derives from
// them, so the whole site re-themes from this one hue.

const GOLDEN_ANGLE = 137.508 // spreads consecutive days across the hue wheel
const ACCENT_SAT = 74
const ACCENT_LIGHT = 63

// The light theme can't use the dark theme's accent for text: at 63% lightness
// yellows and greens sit around 1.3:1 on light paper. Instead it keeps the hue
// and deepens it just until it clears a contrast target against that paper.
const LIGHT_BG = [0xfb, 0xf8, 0xf1] // keep in sync with --bg under [data-theme='light']
const DEEP_SAT = 88
const DEEP_CONTRAST = 4.6 // WCAG AA for body text is 4.5
const DEEP_HOVER_CONTRAST = 6.5

function hslToRgb(h, s, l) {
  const sat = s / 100
  const light = l / 100
  const a = sat * Math.min(light, 1 - light)
  const channel = (n) => {
    const k = (n + h / 30) % 12
    return Math.round(255 * (light - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))))
  }

  return [channel(0), channel(8), channel(4)]
}

function rgbToHex(rgb) {
  return `#${rgb.map((value) => value.toString(16).padStart(2, '0')).join('')}`.toUpperCase()
}

function luminance(rgb) {
  const [r, g, b] = rgb.map((value) => {
    const c = value / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

// Lightest shade of `hue` (no lighter than the dark-theme accent) that still
// reaches `target` contrast against the light paper.
function deepShade(hue, target) {
  let lo = 0
  let hi = ACCENT_LIGHT
  for (let i = 0; i < 24; i += 1) {
    const mid = (lo + hi) / 2
    if (contrast(hslToRgb(hue, DEEP_SAT, mid), LIGHT_BG) >= target) lo = mid
    else hi = mid
  }
  return rgbToHex(hslToRgb(hue, DEEP_SAT, lo))
}

export function getDailyAccent(date = new Date()) {
  const localMs = date.getTime() - date.getTimezoneOffset() * 60000
  const dayIndex = Math.floor(localMs / 86400000)
  const hue = ((dayIndex * GOLDEN_ANGLE) % 360 + 360) % 360

  return {
    hue,
    accent: `hsl(${hue.toFixed(1)} ${ACCENT_SAT}% ${ACCENT_LIGHT}%)`,
    accentHover: `hsl(${hue.toFixed(1)} 78% 74%)`,
    accentDeep: deepShade(hue, DEEP_CONTRAST),
    accentDeepHover: deepShade(hue, DEEP_HOVER_CONTRAST),
    hex: rgbToHex(hslToRgb(hue, ACCENT_SAT, ACCENT_LIGHT)),
  }
}

export function applyDailyAccent(date = new Date()) {
  const { accent, accentHover, accentDeep, accentDeepHover } = getDailyAccent(date)
  const root = document.documentElement
  root.style.setProperty('--daily-accent', accent)
  root.style.setProperty('--daily-accent-hover', accentHover)
  root.style.setProperty('--daily-accent-deep', accentDeep)
  root.style.setProperty('--daily-accent-deep-hover', accentDeepHover)
}

function drawDailyFaviconDataUrl(hue) {
  const size = 64
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (!ctx) return null

  const accent = `hsl(${hue.toFixed(1)} ${ACCENT_SAT}% ${ACCENT_LIGHT}%)`

  const r = 12
  ctx.beginPath()
  ctx.moveTo(r, 0)
  ctx.arcTo(size, 0, size, size, r)
  ctx.arcTo(size, size, 0, size, r)
  ctx.arcTo(0, size, 0, 0, r)
  ctx.arcTo(0, 0, size, 0, r)
  ctx.closePath()
  ctx.fillStyle = '#2b2c31'
  ctx.fill()

  ctx.fillStyle = accent
  ctx.font = '700 42px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('ß', size / 2, size / 2 + 3)

  return canvas.toDataURL('image/png')
}

export function applyDailyFavicon(date = new Date()) {
  if (typeof document === 'undefined') return
  const { hue } = getDailyAccent(date)
  const href = drawDailyFaviconDataUrl(hue)
  if (!href) return

  let link = document.querySelector("link[rel~='icon']")
  if (!link) {
    link = document.createElement('link')
    link.rel = 'icon'
    document.head.appendChild(link)
  }
  link.type = 'image/png'
  link.href = href
}
