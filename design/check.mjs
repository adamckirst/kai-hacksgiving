// Measures every state of the gallery on a phone, and photographs it.
//
//   npx vite --config design/vite.config.ts          (in one terminal)
//   PLAYWRIGHT_BROWSERS_PATH=.playwright node design/check.mjs
//
// The rules are the PRD's U6 to U8, at 375 px wide:
//   - no sideways scroll; status badges at least 14 px, other text at least 16 px; no link, button or field under 44 px;
//   - exactly one filled violet button: the screen's one action;
//   - none of the words the screens never say.
// It prints what fails and exits 1; with nothing to report it exits 0.
import { chromium } from '@playwright/test'
import { mkdirSync } from 'node:fs'

const base = process.argv[2] ?? 'http://127.0.0.1:18560/'
const shots = new URL('./shots/', import.meta.url).pathname
mkdirSync(shots, { recursive: true })

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 375, height: 812 }, deviceScaleFactor: 1.5 })
await page.goto(base)
const states = await page.locator('main a').evaluateAll((links) => links.map((link) => link.getAttribute('href').slice(2)))

let failures = 0
for (const state of states) {
  await page.goto(base + '#/' + state)
  await page.reload()
  await page.waitForTimeout(600)
  if (state === 'welcome' || state.startsWith('welcome/')) {
    await page.locator('.welcome-headline').evaluate(async (heading) => {
      await document.fonts.ready
      await Promise.all(heading.getAnimations({ subtree: true }).map((animation) => animation.finished))
    })
  }
  const issues = await page.evaluate(() => {
    const issues = []
    const banned = document.body.innerText.match(/\b(AI|LLM|entity|extract|prompt|token)\b/i)
    if (banned) issues.push('a word the screens never say: ' + banned[0])
    if (document.documentElement.scrollWidth > innerWidth) issues.push('sideways scroll')
    for (const el of document.querySelectorAll('body *')) {
      if (!el.getClientRects().length || el.closest('svg')) continue
      const ownText = [...el.childNodes].some((node) => node.nodeType === Node.TEXT_NODE && node.textContent.trim())
      if (ownText && parseFloat(getComputedStyle(el).fontSize) < (el.matches('span[data-status-badge="true"]:not([role]):not([tabindex])') ? 14 : 16)) issues.push('small text: ' + el.textContent.trim().slice(0, 40))
    }
    for (const el of document.querySelectorAll('a,button,input,select,textarea,summary')) {
      if (el.hasAttribute('data-headlessui-focus-guard')) continue // the kit's unseen focus keepers
      if (!el.getClientRects().length) continue
      const box = el.getBoundingClientRect()
      if (box.width < 44 || box.height < 44) issues.push(`small target (${Math.round(box.width)}×${Math.round(box.height)}): ` + (el.textContent.trim() || el.getAttribute('aria-label') || el.id).slice(0, 40))
    }
    const probe = document.createElement('span')
    probe.style.backgroundColor = 'var(--color-violet-600)'
    document.body.append(probe)
    const violet = getComputedStyle(probe).backgroundColor
    probe.remove()
    const filled = [...document.querySelectorAll('a,button')].filter((el) => getComputedStyle(el).backgroundColor === violet)
    if (filled.length !== (document.querySelector('[data-main-actions="0"]') ? 0 : 1)) issues.push(`${filled.length} filled violet buttons: ` + filled.map((el) => el.textContent.trim()).join(' | '))
    return issues
  })
  // A picture of the whole screen: make the phone as tall as the page, so the dock sits at its foot.
  const height = await page.evaluate(() => document.documentElement.scrollHeight)
  await page.setViewportSize({ width: 375, height: Math.max(812, height) })
  await page.screenshot({ path: `${shots}${state.replaceAll('/', '-')}.png` })
  await page.setViewportSize({ width: 375, height: 812 })
  console.log(issues.length ? 'FAIL' : 'ok  ', state, issues.length ? '\n      ' + issues.join('\n      ') : '')
  failures += issues.length
}
await browser.close()
console.log(failures ? `\n${failures} things to fix` : `\nAll ${states.length} states pass.`)
process.exit(failures ? 1 : 0)
