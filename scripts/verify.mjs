/**
 * Verification for the portfolio.
 *
 * Run against local Wrangler dev preview (default :8787):
 *   npm run preview &
 *   npm run verify
 *
 * Or specify a custom server URL:
 *   BASE_URL=http://127.0.0.1:4173 npm run verify
 */
import { chromium } from 'playwright'
import { access, readFile } from 'node:fs/promises'

const PREVIEW = process.env.BASE_URL ?? 'http://127.0.0.1:8787'
const DOMAIN = 'https://anmolsinghchhetri.com.np'
const COLS = 13
const ROWS = 13
const COUNT = COLS * ROWS

const results = []
function check(name, pass, detail = '') {
  results.push({ name, pass })
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`)
}

async function launchBrowser() {
  if (process.env.CHROMIUM_PATH) {
    return chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
  }
  try {
    return await chromium.launch()
  } catch (err) {
    for (const candidate of ['/usr/sbin/chromium', '/usr/bin/chromium', '/usr/bin/google-chrome']) {
      let exists = false
      try {
        await access(candidate)
        exists = true
      } catch {
        exists = false
      }
      if (exists) {
        return chromium.launch({ executablePath: candidate })
      }
    }
    throw err
  }
}

const readTransforms = (page) =>
  page.evaluate(() => [...document.querySelectorAll('.dot')].map((d) => d.style.transform))

const browser = await launchBrowser()

try {
  // ---- A. Production home page & Talonflame boot ---------------------------
  const page = await browser.newPage({
    viewport: { width: 1280, height: 900 },
    colorScheme: 'dark',
  })
  const errors = []
  page.on('pageerror', (e) => errors.push(`home pageerror: ${e.message}`))
  page.on('console', (m) => m.type() === 'error' && errors.push(`home console: ${m.text()}`))

  // Fast local loads skip the splash intro automatically so Hero is ready immediately.
  const fetchedThreeOnFastLoad = []
  page.on('request', (req) => {
    if (req.url().includes('three.module')) fetchedThreeOnFastLoad.push(req.url())
  })
  await page.goto(`${PREVIEW}/`, { waitUntil: 'networkidle' })
  // Allow the post-boot hero name scramble (~450ms) and delay check to settle.
  await page.waitForTimeout(750)
  const fastLoadLoaderVisible = await page.evaluate(() => Boolean(document.querySelector('.talon-loader')))
  check(
    'fast page load skips blocking splash and avoids fetching 3D bundle eagerly',
    !fastLoadLoaderVisible && fetchedThreeOnFastLoad.length === 0,
    `loaderVisible=${fastLoadLoaderVisible}, threeRequests=${fetchedThreeOnFastLoad.length}`,
  )

  const shape = await page.evaluate(() => {
    const dots = [...document.querySelectorAll('.dot')]
    const grid = document.querySelector('.dot-grid')
    const heroAvatar = document.querySelector('.hero-avatar-frame img')
    return {
      count: dots.length,
      columns: getComputedStyle(grid).gridTemplateColumns.split(' ').length,
      rows: new Set(dots.map((d) => Math.round(d.getBoundingClientRect().top))).size,
      fixed: getComputedStyle(grid).position === 'fixed',
      heading: document.querySelector('h1')?.textContent,
      avatarSrc: heroAvatar?.getAttribute('src') ?? '',
      avatarLoaded: Boolean(heroAvatar && heroAvatar.complete && heroAvatar.naturalWidth > 0),
      heroProfileImgs: document.querySelectorAll('.hero img[src*="profile"]').length,
      flipControls: document.querySelectorAll('.avatar-flip-btn, .hint-flip-btn').length,
      hudRings: document.querySelectorAll('.hud-ring-outer, .hud-ring-inner').length,
      fuiRings: document.querySelectorAll('.fui-ring').length,
      projects: [...document.querySelectorAll('.project h3')].map((h) => h.textContent),
      theme: document.documentElement.getAttribute('data-theme'),
      badge: document.querySelector('.status-pill')?.textContent ?? '',
      dossierText: document.querySelector('.dossier-footer')?.textContent ?? '',
      footerButtons: document.querySelectorAll('footer button').length,
      footerText: document.querySelector('footer')?.textContent ?? '',
    }
  })

  check('grid renders 13 x 13 = 169 dots', shape.count === COUNT, `${shape.count} dots`)
  check(
    'grid lays out as 13 columns x 13 rows',
    shape.columns === COLS && shape.rows === ROWS,
    `${shape.columns} cols x ${shape.rows} rows`,
  )
  check('grid is a fixed fullscreen backdrop', shape.fixed, 'position: fixed')
  check('follows user dark OS color scheme', shape.theme === 'dark', `theme="${shape.theme}"`)
  check('hero settles to exact headline', shape.heading === 'Anmol Singh Chhetri', `h1 "${shape.heading}"`)
  check(
    'hero pill & footer drop location, Ex-Cybanext subline, middot triad, and replay buttons',
    !shape.badge.includes('Kathmandu') &&
      !shape.badge.includes('Open to') &&
      !shape.badge.includes('·') &&
      shape.badge === 'Blue Team Security Analyst' &&
      !shape.dossierText.includes('Ex-Cybanext') &&
      shape.footerButtons === 0 &&
      !shape.footerText.includes('react + vite'),
    `pill="${shape.badge}"`,
  )
  check(
    'hero renders avatar-only character inside 3-ring target reticle (no flip)',
    shape.avatarSrc.includes('avatar') &&
      shape.avatarLoaded &&
      shape.heroProfileImgs === 0 &&
      shape.flipControls === 0 &&
      shape.hudRings === 2 &&
      shape.fuiRings === 3,
    `${shape.avatarSrc} (${shape.fuiRings} rings, flip=${shape.flipControls})`,
  )
  check(
    'four projects render with recruiter-safe naming',
    shape.projects.length === 4 &&
      shape.projects[0] === 'Network Intrusion Detection System' &&
      shape.projects.includes('Input-Event Logger (Educational)'),
    shape.projects.join(' | '),
  )

  const dossierTools = await page.evaluate(() =>
    [...document.querySelectorAll('.dossier-pill')].map((el) => el.textContent),
  )
  check(
    'portrait footer displays SIEM pills cleanly',
    dossierTools.join('|') === 'Splunk|Elastic|Wazuh',
    dossierTools.join(' · '),
  )

  // Verify smooth wheel scrolling eases over frames rather than jumping, then #top restores 0.
  await page.mouse.wheel(0, 500)
  await page.waitForTimeout(40)
  const wheelMid = await page.evaluate(() => window.scrollY)
  await page.waitForTimeout(650)
  const wheelSettled = await page.evaluate(() => window.scrollY)
  check(
    'wheel scrolling interpolates smoothly over frames',
    wheelMid > 10 && wheelMid < 470 && wheelSettled >= 475,
    `mid@40ms=${Math.round(wheelMid)}px, settled=${Math.round(wheelSettled)}px`,
  )

  await page.click('.nav-logo')
  await page.waitForTimeout(750)
  const backAtTop = await page.evaluate(() => window.scrollY)
  check('nav logo smoothly scrolls back to top', backAtTop <= 5, `scrollY=${Math.round(backAtTop)}px`)

  // ---- B. Static grid, interactive controls, theme toggle, reveal ----------
  const first = await readTransforms(page)
  await page.waitForTimeout(900)
  const second = await readTransforms(page)
  check(
    'dot grid is static (no animation)',
    first.length === COUNT && first.every((t, i) => t === second[i]),
    `${first.length} dots static`,
  )

  await page.click('.theme-toggle')
  await page.waitForFunction(() => document.documentElement.getAttribute('data-theme') === 'light')
  const dropletMounted = await page.evaluate(
    () =>
      Boolean(document.querySelector('.theme-droplet-wave')) ||
      document.documentElement.classList.contains('theme-transitioning'),
  )
  await page.waitForFunction(
    () =>
      !document.querySelector('.theme-droplet-wave') &&
      !document.documentElement.classList.contains('theme-transitioning'),
    { timeout: 2000 },
  )
  const toggledTheme = await page.evaluate(() => ({
    attr: document.documentElement.getAttribute('data-theme'),
    saved: localStorage.getItem('asc_theme_mode'),
  }))
  check(
    'theme toggle animates droplet transition, switches to light mode, and persists',
    toggledTheme.attr === 'light' && toggledTheme.saved === 'light' && dropletMounted,
    `theme="${toggledTheme.attr}", droplet=${dropletMounted}`,
  )
  await page.click('.theme-toggle')
  await page.waitForFunction(
    () =>
      document.documentElement.getAttribute('data-theme') === 'dark' &&
      !document.querySelector('.theme-droplet-wave') &&
      !document.documentElement.classList.contains('theme-transitioning'),
    { timeout: 2000 },
  )

  await page.click('[aria-label="Filter projects"] button:has-text("Network IDS")')
  const filteredCount = await page.locator('.project').count()
  check('project category filter narrows rendered cards', filteredCount === 1, `${filteredCount} card`)
  await page.click('[aria-label="Filter projects"] button:has-text("All")')

  await page.evaluate(() => document.querySelector('#experience').scrollIntoView({ block: 'start' }))
  await page.waitForTimeout(700)
  const revealed = await page.evaluate(() => ({
    expIn: document.querySelector('#experience').classList.contains('in'),
    gridFaded: document.querySelector('.dot-grid')?.classList.contains('is-faded'),
  }))
  check(
    'scroll reveal activates sections and dot grid fades past hero',
    revealed.expIn && revealed.gridFaded,
    '#experience.in + .dot-grid.is-faded',
  )

  const content = await page.evaluate(() => ({
    jobs: [...document.querySelectorAll('#experience .job h3')].map((h) => h.textContent),
    orgs: [...document.querySelectorAll('#experience .job-org')].map((p) => p.textContent),
    periods: [...document.querySelectorAll('#experience .job-period')].map((s) => s.textContent),
    aboutPhotoLoaded: Boolean(
      document.querySelector('.about-photo-box img')?.getAttribute('src')?.includes('profile') &&
        document.querySelector('.about-photo-box img')?.complete &&
        document.querySelector('.about-photo-box img')?.naturalWidth > 0,
    ),
    certVisuals: document.querySelectorAll('.cert-plaque, .cert-real-img').length,
    certRealCount: document.querySelectorAll('.cert-real-img').length,
    certLinks: [...document.querySelectorAll('.cert-list li a')].map((a) => a.href),
    tinkering: [...document.querySelectorAll('.tinker-list li a')].map((a) => a.href),
  }))
  check('about editorial section loads full portrait photo', content.aboutPhotoLoaded)
  check(
    'experience timeline lists Oasis Infobyte, Cybanext role, and ongoing research',
    content.jobs.length === 3 &&
      content.jobs[0] === 'Security Analyst' &&
      content.orgs[0].includes('Oasis Infobyte') &&
      content.periods[0] === 'Dec 2026 – Present' &&
      content.jobs[1] === 'Security Analyst' &&
      content.orgs[1].includes('Cybanext Technologies') &&
      content.periods[1] === 'Aug 2026 – Nov 2026' &&
      content.jobs[2] === 'Security Researcher',
    `${content.orgs[0]} | ${content.orgs[1]} | ${content.jobs[2]}`,
  )
  check(
    'cert showcase renders real cert images + plaques and links all three verified credentials',
    content.certVisuals === 6 &&
      content.certRealCount === 3 &&
      content.certLinks.some((h) => h.includes('hackviser.com/verify')) &&
      content.certLinks.some((h) => h.includes('labs.cyberwarfare.live/credential')) &&
      content.certLinks.some((h) => h.includes('infoseclabs.io/verify')),
    `${content.certRealCount} real + ${content.certVisuals - content.certRealCount} plaques, ${content.certLinks.length} verified`,
  )
  check(
    'tinkering row links both hobby repos',
    content.tinkering.some((h) => h.endsWith('/hourglass')) &&
      content.tinkering.some((h) => h.endsWith('/Sylph')),
    content.tinkering.join(' | '),
  )

  // Check OS light theme preference adaptation cleanly before manual override.
  const osLightPage = await browser.newPage({
    viewport: { width: 1280, height: 900 },
    colorScheme: 'light',
  })
  await osLightPage.goto(`${PREVIEW}/`, { waitUntil: 'networkidle' })
  const osLightTheme = await osLightPage.evaluate(() => ({
    attr: document.documentElement.getAttribute('data-theme'),
    saved: localStorage.getItem('asc_theme_mode'),
  }))
  check(
    'adapts automatically to user light OS color scheme without overwriting storage',
    osLightTheme.attr === 'light' && osLightTheme.saved === null,
    `attr="${osLightTheme.attr}"`,
  )
  await osLightPage.close()

  // Wait for first-visit 6s SOC sweep to complete cleanly or invoke manually & verify persistence across reload.
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  const sweepPrereqs = await page.evaluate(() => ({
    hasGlobalFn: typeof window.spawnSecurityActivity === 'function',
    hasReplayFn: typeof window.replayTalonLoader === 'function',
    floatingTriggerCount: document.querySelectorAll('.sweep-trigger').length,
    seenFlag: localStorage.getItem('asc_soc_sweep_seen'),
  }))
  await page.evaluate(() => window.spawnSecurityActivity())
  await page.waitForSelector('.sweep-hud[data-phase="spawn"]', { timeout: 1500 })
  await page.waitForTimeout(120)
  const spawnSync = await page.evaluate(() => {
    const f = document.querySelector('.tc-float')
    return {
      spawnedBug: Boolean(document.querySelector('.sweep-bug-svg')),
      companionVisible: Boolean(document.querySelector('.tc-root.is-visible')),
      companionAnim: f?.getAttribute('data-anim') ?? '',
      hasLookX: Boolean(f?.style.getPropertyValue('--look-x')),
    }
  })
  await page.waitForSelector('.sweep-hud[data-phase="alert"]', { timeout: 2000 })
  const alertGeometry = await page.evaluate(() => {
    const detail = document.querySelector('.sweep-hud-detail')?.textContent ?? ''
    const badge = document.querySelector('.sweep-hud-badge')?.textContent ?? ''
    const actor = document.querySelector('.sweep-actor')?.getBoundingClientRect()
    const avatar = document.querySelector('.hero-avatar-frame')?.getBoundingClientRect()
    const hud = document.querySelector('.sweep-hud')?.getBoundingClientRect()
    const chibi = document.querySelector('.tc-launcher')?.getBoundingClientRect()
    const overlapsAvatar = Boolean(
      actor &&
        avatar &&
        actor.left < avatar.right &&
        actor.right > avatar.left &&
        actor.top < avatar.bottom &&
        actor.bottom > avatar.top,
    )
    const overlapsChibi = Boolean(
      hud &&
        chibi &&
        hud.left < chibi.right &&
        hud.right > chibi.left &&
        hud.top < chibi.bottom &&
        hud.bottom > chibi.top,
    )
    return {
      hasIp: detail.includes('IP '),
      hasEmDash: detail.includes('—') || badge.includes('—'),
      overlapsAvatar,
      overlapsChibi,
      companionAnim: document.querySelector('.tc-float')?.getAttribute('data-anim') ?? '',
    }
  })
  await page.waitForSelector('.sweep-hud[data-phase="contain"]', { timeout: 2500 })
  await page.waitForTimeout(260)
  const containSync = await page.evaluate(() => {
    const bug = document.querySelector('.sweep-bug')
    const canvas = document.querySelector('.tc-fx-canvas')
    return {
      companionAnim: document.querySelector('.tc-float')?.getAttribute('data-anim') ?? '',
      bugVisible: Boolean(bug && parseFloat(getComputedStyle(bug).opacity) > 0.5),
      canvasSized: Boolean(canvas && canvas.width > 0 && canvas.height > 0),
    }
  })
  await page.waitForSelector('.sweep-hud[data-phase="secure"]', { timeout: 3000 })
  const secureSync = await page.evaluate(() => ({
    secureText: document.querySelector('.sweep-hud-badge')?.textContent ?? '',
    hasVictoryTag: Boolean(document.querySelector('.tc-tag')),
  }))
  await page.waitForSelector('.sweep-hud', { state: 'detached', timeout: 3000 })
  await page.waitForTimeout(100)
  const postSweepCombat = await page.evaluate(() =>
    document.querySelector('.tc-root')?.getAttribute('data-combat'),
  )
  check(
    '6s SOC sweep syncs chibi watch -> charge -> flamethrower -> pop without overlap',
    sweepPrereqs.hasGlobalFn &&
      sweepPrereqs.hasReplayFn &&
      sweepPrereqs.floatingTriggerCount === 0 &&
      sweepPrereqs.seenFlag === '1' &&
      spawnSync.spawnedBug &&
      spawnSync.companionVisible &&
      spawnSync.companionAnim === 'watch' &&
      spawnSync.hasLookX &&
      alertGeometry.hasIp &&
      !alertGeometry.hasEmDash &&
      !alertGeometry.overlapsAvatar &&
      !alertGeometry.overlapsChibi &&
      alertGeometry.companionAnim === 'flamethrower-charge' &&
      containSync.companionAnim === 'flamethrower-blast' &&
      containSync.bugVisible &&
      containSync.canvasSized &&
      secureSync.secureText.includes('SYSTEM SECURE') &&
      secureSync.hasVictoryTag &&
      postSweepCombat === null,
    `spawn=${spawnSync.companionAnim}(look=${spawnSync.hasLookX}), alert=${alertGeometry.companionAnim}(avatarOverlap=${alertGeometry.overlapsAvatar},chibiOverlap=${alertGeometry.overlapsChibi}), contain=${containSync.companionAnim}(bug=${containSync.bugVisible},canvas=${containSync.canvasSized}), tag=${secureSync.hasVictoryTag}, seen=${sweepPrereqs.seenFlag}, post=${postSweepCombat}`,
  )

  await page.click('.tc-launcher')
  await page.waitForSelector('.tc-bubble.open', { timeout: 1500 })
  const bubbleOk = await page.evaluate(() => {
    const r = document.querySelector('.tc-bubble')?.getBoundingClientRect()
    return Boolean(r && r.right <= window.innerWidth && r.left >= 0 && r.top >= 0)
  })
  await page.keyboard.press('Escape')
  await page.waitForTimeout(100)
  const bubbleClosed = await page.evaluate(
    () => !document.querySelector('.tc-bubble')?.classList.contains('open'),
  )
  check(
    'chibi companion opens speech bubble on click and closes on Escape',
    bubbleOk && bubbleClosed,
    `inBounds=${bubbleOk}, closed=${bubbleClosed}`,
  )

  // Verify refreshing the page does NOT auto-spawn the bug a second time.
  await page.reload({ waitUntil: 'networkidle' })
  await page.waitForTimeout(1800)
  const respawnedOnRefresh = await page.evaluate(() => Boolean(document.querySelector('.sweep-hud')))
  check('bug sweep does not re-trigger automatically on page refresh', !respawnedOnRefresh)

  const contact = await page.evaluate(() => ({
    heading: document.querySelector('#contact h2')?.textContent ?? '',
    panelText: document.querySelector('.contact-panel')?.textContent ?? '',
    iconCount: document.querySelectorAll('.contact-icons .contact-icon-btn').length,
    hasForm: Boolean(
      document.querySelector('#contact-name') &&
        document.querySelector('#contact-email') &&
        document.querySelector('#contact-message') &&
        document.querySelector('.contact-submit'),
    ),
  }))
  check(
    'contact section renders icon links + inline form and omits Domain/Location',
    contact.heading === 'Built for threat detection and SOC operations.' &&
      !contact.panelText.includes('Kirtipur') &&
      !contact.panelText.includes('Domain') &&
      contact.iconCount === 4 &&
      contact.hasForm,
    `icons=${contact.iconCount}, form=${contact.hasForm}`,
  )

  await page.click('.contact-submit')
  const validationText = await page.textContent('.contact-status--error')
  check(
    'contact form validates required inputs cleanly before submitting',
    Boolean(validationText && validationText.includes('name')),
    validationText ?? 'none',
  )

  const apiGet = await fetch(`${PREVIEW}/api/contact`)
  const apiBad = await fetch(`${PREVIEW}/api/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'A', email: 'bad', message: 'short' }),
  })
  const apiHoneypot = await fetch(`${PREVIEW}/api/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Bot',
      email: 'bot@example.com',
      message: 'Spam payload with enough length',
      website: 'https://spam.invalid',
    }),
  })
  const apiValid = await fetch(`${PREVIEW}/api/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Verifier',
      email: 'verifier@example.com',
      message: 'Testing Cloudflare Worker /api/contact endpoint.',
    }),
  })
  const validJson = await apiValid.json().catch(() => ({}))
  check(
    'Worker /api/contact enforces method, validation, honeypot, and mail status',
    apiGet.status === 405 &&
      apiBad.status === 400 &&
      apiHoneypot.status === 200 &&
      (apiValid.status === 200 || (apiValid.status === 503 && validJson.code === 'MAILER_UNCONFIGURED')),
    `GET=${apiGet.status}, bad=${apiBad.status}, hp=${apiHoneypot.status}, valid=${apiValid.status}`,
  )

  // Programmatic replay of 3D WebGL Flame Charge loader, verify canvas & HUD, then test skip control.
  await page.evaluate(() => window.replayTalonLoader())
  await page.waitForSelector('.talon-loader', { state: 'visible', timeout: 2000 })
  await page.waitForTimeout(450)
  const loaderState = await page.evaluate(() => {
    const loader = document.querySelector('.talon-loader')
    const canvas = document.querySelector('.talon-webgl canvas')
    const rect = canvas?.getBoundingClientRect()
    return {
      phase: loader?.getAttribute('data-phase') ?? '',
      fallback: loader?.getAttribute('data-fallback') ?? null,
      hasCanvas: Boolean(rect && rect.width > 0 && rect.height > 0),
      readout: document.querySelector('.talon-rig-readout')?.textContent ?? '',
    }
  })
  await page.click('.talon-skip')
  await page.waitForSelector('.talon-loader', { state: 'detached', timeout: 2500 })
  check(
    'Talonflame Flame Charge v3 loader mounts 3D canvas/HUD and skips cleanly',
    (loaderState.hasCanvas || loaderState.fallback === 'true') &&
      loaderState.phase.length > 0 &&
      loaderState.readout.length > 0,
    `${loaderState.hasCanvas ? '3D WebGL' : 'CSS fallback'} · phase=${loaderState.phase}`,
  )

  // Verify slow/delayed browser load automatically summons the Flame Charge loader, then clears once loaded.
  const slowPage = await browser.newPage({ viewport: { width: 1280, height: 900 } })
  slowPage.on('pageerror', (e) => errors.push(`slow pageerror: ${e.message}`))
  await slowPage.route('**/assets/avatar-character*.jpg', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 900))
    await route.continue()
  })
  await slowPage.goto(`${PREVIEW}/`, { waitUntil: 'domcontentloaded' })
  await slowPage.waitForSelector('.talon-loader', { state: 'visible', timeout: 2000 })
  await slowPage.waitForSelector('.talon-loader', { state: 'detached', timeout: 8500 })
  check('delayed browser load triggers Flame Charge loader until page completes', true)
  await slowPage.close()

  // ---- C. SPA routing & 3D 404 cube ----------------------------------------
  const deep = await browser.newPage({ viewport: { width: 1280, height: 900 } })
  deep.on('pageerror', (e) => errors.push(`deep pageerror: ${e.message}`))
  deep.on('console', (m) => m.type() === 'error' && errors.push(`deep console: ${m.text()}`))

  const res = await deep.goto(`${PREVIEW}/projects/network-ids`, { waitUntil: 'networkidle' })
  await deep.waitForSelector('.talon-loader', { state: 'detached', timeout: 8500 })
  const deepState = await deep.evaluate(() => {
    const codeEl = document.querySelector('.code-panel pre code')
    const codeBg = codeEl ? getComputedStyle(codeEl).backgroundColor : ''
    return {
      title: document.title,
      h1: document.querySelector('h1')?.textContent,
      archSteps: document.querySelectorAll('.arch-step').length,
      hasSnippet: Boolean(codeEl?.textContent),
      snippetBgTransparent: codeBg === 'rgba(0, 0, 0, 0)' || codeBg === 'transparent',
      repo: document.querySelector('.detail .cta-row a')?.href ?? '',
    }
  })
  check('deep link responds 200', res.status() === 200, `HTTP ${res.status()}`)
  check(
    'case-study page updates title and renders readable snippet + architecture',
    deepState.h1 === 'Network Intrusion Detection System' &&
      deepState.title.includes('Network Intrusion Detection System') &&
      deepState.archSteps === 4 &&
      deepState.hasSnippet &&
      deepState.snippetBgTransparent,
    `title="${deepState.title}"`,
  )
  check(
    'project page links the source repo',
    deepState.repo === 'https://github.com/anmol-chhetri-G/python-intrusion-detection-system',
    deepState.repo,
  )

  await deep.goto(`${PREVIEW}/projects/nope`, { waitUntil: 'networkidle' })
  const nfSlug = await deep.evaluate(() => document.querySelector('h1')?.textContent)
  check('unknown slug renders a friendly page', nfSlug === 'Project not found', `h1 "${nfSlug}"`)

  await deep.goto(`${PREVIEW}/totally/unknown/route`, { waitUntil: 'networkidle' })
  const nfRoute = await deep.evaluate(() => ({
    h1: document.querySelector('h1')?.textContent,
    cubeWalls: document.querySelectorAll('.nf-wall').length,
    stamps: document.querySelectorAll('.nf-stamp').length,
  }))
  check(
    'unknown route renders 3D 404 cube and friendly heading',
    nfRoute.h1 === 'Page not found' && nfRoute.cubeWalls === 6 && nfRoute.stamps === 20,
    `${nfRoute.cubeWalls} walls, ${nfRoute.stamps} stamps`,
  )

  // ---- D. Mobile viewport 375x812 check ------------------------------------
  const mobile = await browser.newPage({ viewport: { width: 375, height: 812 } })
  mobile.on('pageerror', (e) => errors.push(`mobile pageerror: ${e.message}`))
  mobile.on('console', (m) => m.type() === 'error' && errors.push(`mobile console: ${m.text()}`))

  await mobile.goto(`${PREVIEW}/`, { waitUntil: 'networkidle' })
  await mobile.waitForSelector('.talon-loader', { state: 'detached', timeout: 8500 })
  const mobileLayout = await mobile.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
    burgerVisible: getComputedStyle(document.querySelector('.nav-burger')).display !== 'none',
  }))
  check(
    'mobile 375x812 has zero horizontal overflow and shows drawer toggle',
    mobileLayout.scrollWidth <= mobileLayout.clientWidth && mobileLayout.burgerVisible,
    `${mobileLayout.scrollWidth}/${mobileLayout.clientWidth}px`,
  )
  await mobile.click('.nav-burger')
  const drawerOpen = await mobile.evaluate(() =>
    document.querySelector('#mobile-nav-drawer')?.classList.contains('open'),
  )
  check('mobile drawer opens on menu toggle click', Boolean(drawerOpen))

  await mobile.evaluate(() => window.spawnSecurityActivity())
  await mobile.waitForSelector('.sweep-hud[data-phase="alert"]', { timeout: 2500 })
  const mobileSync = await mobile.evaluate(() => {
    const hud = document.querySelector('.sweep-hud')?.getBoundingClientRect()
    const chibi = document.querySelector('.tc-launcher')?.getBoundingClientRect()
    const overlapsChibi = Boolean(
      hud &&
        chibi &&
        hud.left < chibi.right &&
        hud.right > chibi.left &&
        hud.top < chibi.bottom &&
        hud.bottom > chibi.top,
    )
    return {
      chibiSize: chibi ? `${Math.round(chibi.width)}x${Math.round(chibi.height)}` : 'missing',
      overlapsChibi,
      overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
    }
  })
  check(
    'mobile 375x812 stacks SOC HUD above 52x52 chibi with no overlap or overflow',
    !mobileSync.overlapsChibi && !mobileSync.overflow && mobileSync.chibiSize === '52x52',
    `chibi=${mobileSync.chibiSize}, overlap=${mobileSync.overlapsChibi}`,
  )

  // ---- E. Deploy artifacts, HTTP OG asset & security headers ---------------
  let redirects = null
  try {
    redirects = await readFile(new URL('../dist/client/_redirects', import.meta.url), 'utf8')
  } catch {
    redirects = null
  }
  check(
    'dist/client/ has no _redirects (would fail Workers deploy)',
    redirects === null,
    redirects === null ? 'absent' : JSON.stringify(redirects.trim()),
  )

  const workerEntry = await readFile(new URL('../dist/portfolio/index.js', import.meta.url), 'utf8')
  check('dist/portfolio/index.js Worker bundle is generated', workerEntry.includes('/api/contact'))

  const headersFile = await readFile(new URL('../dist/client/_headers', import.meta.url), 'utf8')
  check(
    'dist/client/_headers ships CSP and security headers',
    headersFile.includes('Content-Security-Policy') &&
      headersFile.includes('X-Content-Type-Options: nosniff'),
  )

  const robots = await readFile(new URL('../dist/client/robots.txt', import.meta.url), 'utf8')
  const sitemap = await readFile(new URL('../dist/client/sitemap.xml', import.meta.url), 'utf8')
  check('dist/client/robots.txt points to custom domain sitemap', robots.includes(`${DOMAIN}/sitemap.xml`))
  check(
    'dist/client/sitemap.xml lists all project URLs on custom domain',
    ['network-ids', 'steganography', 'keylogger', 'password-manager'].every((slug) =>
      sitemap.includes(`${DOMAIN}/projects/${slug}`),
    ),
    `${(sitemap.match(/<url>/g) ?? []).length} urls`,
  )

  const ogRes = await fetch(`${PREVIEW}/og-image.jpg`)
  const ogBytes = new Uint8Array(await ogRes.arrayBuffer())
  const head = await page.evaluate(() => ({
    canonical: document.querySelector('link[rel="canonical"]')?.href ?? '',
    ogUrl: document.querySelector('meta[property="og:url"]')?.content ?? '',
    ogImage: document.querySelector('meta[property="og:image"]')?.content ?? '',
    twitterCard: document.querySelector('meta[name="twitter:card"]')?.content ?? '',
  }))
  check(
    'OG image serves over HTTP as a real JPEG',
    ogRes.ok &&
      (ogRes.headers.get('content-type') ?? '').includes('image/jpeg') &&
      ogBytes[0] === 0xff &&
      ogBytes[1] === 0xd8 &&
      ogBytes.length > 10000,
    `${(ogBytes.length / 1024).toFixed(0)} KB HTTP ${ogRes.status}`,
  )
  check(
    'canonical, OG, and Twitter summary_large_image use custom domain',
    head.canonical === `${DOMAIN}/` &&
      head.ogUrl === `${DOMAIN}/` &&
      head.ogImage === `${DOMAIN}/og-image.jpg` &&
      head.twitterCard === 'summary_large_image',
    head.canonical,
  )

  check('production console is clean across all viewports', errors.length === 0, errors.join(' | '))
} finally {
  await browser.close()
}

const failed = results.filter((r) => !r.pass)
console.log(`\n${results.length - failed.length}/${results.length} checks passed`)
process.exit(failed.length ? 1 : 0)
