// Builds docs/demo.mp4: narration first (macOS `say`), then a scripted screen
// recording timed against it, then ffmpeg to mux and finish.
//
//   node scripts/demo-video.mjs
//   node scripts/demo-video.mjs --voice "Ava (Premium)" --rate 168
//
// Requires: Chrome (via playwright-core), ffmpeg, and the dev server on :5173.
import { chromium } from 'playwright-core'
import { execFile } from 'node:child_process'
import { mkdir, writeFile, readFile, rm } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import { scenes } from './demo/scenes.mjs'
import { titleCard, endCard } from './demo/cards.mjs'

const run = promisify(execFile)
const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '..')
const out = path.join(here, 'demo', 'out')
const audioDir = path.join(out, 'audio')
const cardsDir = path.join(out, 'cards')
const appUrl = process.env.DEMO_URL ?? 'http://localhost:5173/'
const WIDTH = 1920
const HEIGHT = 1200
const LEAD = 700

const arg = (name, fallback) => {
  const index = process.argv.indexOf(`--${name}`)
  return index === -1 ? fallback : process.argv[index + 1]
}
const tts = arg('tts', 'edge')
const voice = arg('voice', tts === 'say' ? 'Samantha' : 'en-US-AvaNeural')
const rate = arg('rate', tts === 'say' ? '172' : '-4%')
const edgeTts = process.env.EDGE_TTS ?? `${process.env.HOME}/.local/bin/edge-tts`
const takesDir = arg('audio-dir', null)

const log = (...parts) => console.log(...parts)

// ------------------------------------------------------------------ narration

/** Trim the silence these engines leave at both ends so scene timing is speech only. */
const trim = (input, output) =>
  run('ffmpeg', [
    '-y', '-loglevel', 'error', '-i', input,
    '-af',
    'silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.05,' +
      'areverse,silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.08,areverse',
    '-ar', '48000', '-ac', '1', '-c:a', 'pcm_s16le', output
  ])

async function speak(text, output, index) {
  if (takesDir) {
    const take = ['wav', 'mp3', 'm4a', 'aiff', 'aif']
      .map(ext => path.join(takesDir, `s${index}.${ext}`))
      .find(existsSync)
    if (take) {
      await trim(take, output)
      log(`  ${String(index).padStart(2, '0')} take ${path.basename(take)}`)
      return
    }
  }

  if (tts === 'say') {
    const aiff = `${output}.aiff`
    await run('say', ['-v', voice, '-r', String(rate), '-o', aiff, text])
    await trim(aiff, output)
    return
  }

  if (tts === 'edge') {
    const mp3 = `${output}.mp3`
    await run(edgeTts, ['--voice', voice, `--rate=${rate}`, '--text', text, '--write-media', mp3])
    await trim(mp3, output)
    return
  }

  throw new Error(`unknown --tts ${tts}, use "edge" or "say"`)
}

async function synthesise() {
  await mkdir(audioDir, { recursive: true })
  const durations = []

  for (const [index, scene] of scenes.entries()) {
    const wav = path.join(audioDir, `s${index}.wav`)
    await speak(scene.narration, wav, index)
    const { stdout } = await run('ffprobe', [
      '-v',
      'error',
      '-show_entries',
      'format=duration',
      '-of',
      'default=nw=1:nk=1',
      wav
    ])
    const duration = Number(stdout.trim())
    durations.push(duration)
    log(`  ${String(index).padStart(2, '0')} ${scene.id.padEnd(9)} ${duration.toFixed(2)}s`)
  }

  return durations
}

async function buildTrack(durations) {
  const parts = []
  const silence = path.join(audioDir, 'lead.wav')
  await run('ffmpeg', [
    '-y', '-loglevel', 'error',
    '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=mono',
    '-t', String(LEAD / 1000), '-c:a', 'pcm_s16le', silence
  ])
  parts.push(silence)

  const timeline = []
  let cursor = LEAD / 1000
  for (const [index, scene] of scenes.entries()) {
    const gap = (scene.gap ?? 1000) / 1000
    const padded = path.join(audioDir, `p${index}.wav`)
    await run('ffmpeg', [
      '-y', '-loglevel', 'error',
      '-i', path.join(audioDir, `s${index}.wav`),
      '-af', `apad=whole_dur=${(durations[index] + gap).toFixed(3)}`,
      '-c:a', 'pcm_s16le', padded
    ])
    parts.push(padded)
    timeline.push({ scene, start: cursor, end: cursor + durations[index] + gap })
    cursor += durations[index] + gap
  }

  const listFile = path.join(audioDir, 'list.txt')
  await writeFile(listFile, parts.map(part => `file '${part}'`).join('\n'))
  const track = path.join(out, 'narration.wav')
  await run('ffmpeg', [
    '-y', '-loglevel', 'error',
    '-f', 'concat', '-safe', '0', '-i', listFile,
    '-c:a', 'pcm_s16le', track
  ])

  return { track, timeline, total: cursor }
}

// -------------------------------------------------------------------- browser

const overlayCss = `
  #__cursor {
    position: fixed; left: 0; top: 0; width: 20px; height: 20px; margin: -10px 0 0 -10px;
    border-radius: 50%; background: rgba(255,255,255,.95);
    border: 1.5px solid rgba(22,24,26,.9);
    box-shadow: 0 3px 10px rgba(0,0,0,.28);
    pointer-events: none; z-index: 2147483647;
    transition: transform 70ms linear, width 120ms ease, height 120ms ease, margin 120ms ease;
  }
  #__cursor.is-down { width: 15px; height: 15px; margin: -7.5px 0 0 -7.5px; }
  #__cursor:after {
    content: ''; position: absolute; inset: -14px; border-radius: 50%;
    border: 2px solid rgba(22,24,26,.55); opacity: 0; transform: scale(.4);
  }
  #__cursor.is-click:after { animation: __ripple 520ms ease-out; }
  @keyframes __ripple {
    0% { opacity: .65; transform: scale(.4); }
    100% { opacity: 0; transform: scale(1.35); }
  }
  #__cap {
    position: fixed; left: 340px; bottom: 40px; z-index: 2147483646;
    max-width: 760px; padding: 13px 18px 14px;
    border-radius: 10px; background: rgba(22,24,26,.95); color: #fff;
    font: 400 17px/1.45 -apple-system, BlinkMacSystemFont, 'Segoe UI', Inter, Roboto, sans-serif;
    box-shadow: 0 16px 40px -18px rgba(0,0,0,.6);
    opacity: 0; transform: translateY(8px);
    transition: opacity 260ms ease, transform 260ms ease;
    pointer-events: none;
  }
  #__cap.is-on { opacity: 1; transform: translateY(0); }
  #__cap b {
    display: block; font-size: 10px; font-weight: 600; letter-spacing: .22em;
    text-transform: uppercase; color: rgba(255,255,255,.55); margin-bottom: 6px;
  }
  #__veil {
    position: fixed; inset: 0; z-index: 2147483645; background: #f4f2ee;
    opacity: 0; pointer-events: none; transition: opacity 260ms ease;
  }
`

async function installOverlays(page, options = {}) {
  const showCursor = options.cursor !== false
  await page.evaluate(([css, showCursor]) => {
    if (document.getElementById('__cursor')) return
    const style = document.createElement('style')
    style.textContent = css
    document.head.appendChild(style)

    const cursor = document.createElement('div')
    cursor.id = '__cursor'
    if (!showCursor) cursor.style.display = 'none'
    document.body.appendChild(cursor)

    const veil = document.createElement('div')
    veil.id = '__veil'
    document.body.appendChild(veil)

    const cap = document.createElement('div')
    cap.id = '__cap'
    document.body.appendChild(cap)

    let x = innerWidth / 2
    let y = innerHeight / 2
    const paint = () => {
      cursor.style.transform = `translate(${x}px, ${y}px)`
    }
    addEventListener('mousemove', event => {
      x = event.clientX
      y = event.clientY
      paint()
    }, true)
    addEventListener('mousedown', () => cursor.classList.add('is-down'), true)
    addEventListener('mouseup', () => cursor.classList.remove('is-down'), true)
    addEventListener('click', () => {
      cursor.classList.add('is-click')
      setTimeout(() => cursor.classList.remove('is-click'), 540)
    }, true)

    window.__cap = (kicker, text) => {
      if (!kicker && !text) {
        cap.classList.remove('is-on')
        return
      }
      cap.innerHTML = `${kicker ? `<b>${kicker}</b>` : ''}${text ?? ''}`
      requestAnimationFrame(() => cap.classList.add('is-on'))
    }
    window.__veil = on => {
      veil.style.opacity = on ? '1' : '0'
    }
    paint()
  }, [overlayCss, showCursor])
}

function createHelpers(page, originRef) {
  const h = {
    page,
    _cap: [null, null],
    wait: ms => page.waitForTimeout(ms),
    async until(ms) {
      const target = originRef.t0 + ms
      const delta = target - Date.now()
      if (delta > 0) await page.waitForTimeout(delta)
    },
    async caption(kicker, text) {
      h._cap = [kicker, text]
      await page.evaluate(([k, t]) => window.__cap?.(k, t), [kicker, text]).catch(() => {})
    },
    async reapplyCaption() {
      await page.evaluate(([k, t]) => window.__cap?.(k, t), h._cap).catch(() => {})
    },
    async moveTo(locator, fx = 0.5, fy = 0.5, steps = 24) {
      const box = await locator.first().boundingBox()
      if (!box) return
      await page.mouse.move(box.x + box.width * fx, box.y + box.height * fy, { steps })
    },
    async click(locator) {
      const target = locator.first()
      const box = await target.boundingBox()
      if (box) await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 18 })
      await page.waitForTimeout(80)
      // Playwright's click re-checks the hit target, so a covered button fails loudly
      // instead of silently doing nothing.
      await target.click({ timeout: 6000 })
    },
    async type(locator, text, delay = 45) {
      await locator.type(text, { delay })
    },
    async drag(source, target) {
      const from = await source.first().boundingBox()
      if (!from) throw new Error('drag source missing')

      let tx
      let ty
      if (target.pageX !== undefined) {
        // Keep the drop inside both the page and the visible canvas: the page can
        // be taller than the viewport.
        const box = await page.locator('.ls-page').first().boundingBox()
        const canvas = await page.locator('.ls-canvas').first().boundingBox()
        const left = Math.max(box.x, canvas.x) + 48
        const right = Math.min(box.x + box.width, canvas.x + canvas.width) - 48
        const top = Math.max(box.y, canvas.y) + 48
        const bottom = Math.min(box.y + box.height, canvas.y + canvas.height) - 72
        tx = left + (right - left) * target.pageX
        ty = top + (bottom - top) * target.pageY
      } else {
        tx = from.x + from.width / 2 + (target.dx ?? 0)
        ty = from.y + from.height / 2 + (target.dy ?? 0)
      }

      await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2, { steps: 10 })
      await page.mouse.down()
      await page.mouse.move(from.x + from.width / 2 + 14, from.y + from.height / 2 + 6, { steps: 6 })
      await page.mouse.move(tx, ty, { steps: 30 })
      await page.waitForTimeout(140)
      await page.mouse.up()
    },
    async cover() {
      await page.evaluate(() => window.__veil?.(true))
      await page.waitForTimeout(300)
    },
    async uncover() {
      await page.evaluate(() => window.__veil?.(false))
      await page.waitForTimeout(320)
    },
    async exported() {
      await Promise.race([
        originRef.download.then(value => value),
        new Promise(resolve => setTimeout(resolve, 6000))
      ])
    },
    async showExport() {
      await h.cover()
      await page.goto(`file://${originRef.exportFile}`)
      await installOverlays(page)
      await page.mouse.move(1840, 1150)
      await page.evaluate(() => {
        const style = document.createElement('style')
        style.textContent = `
          html { background: #ececeb; }
          body { margin: 0; display: flex; justify-content: center; padding: 56px 0; background: #ececeb; }
          .leafset-page { box-shadow: 0 24px 60px -30px rgba(0,0,0,.45); }
        `
        document.head.appendChild(style)
      })
      await page.waitForTimeout(400)
      await h.uncover()
      await h.reapplyCaption()
    }
  }
  return h
}

async function record(timeline, total) {
  const browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--hide-scrollbars', '--force-device-scale-factor=1']
  })

  // Warm the dev server in a throwaway context so the recorded run starts fast.
  const warm = await browser.newContext({ viewport: { width: WIDTH, height: HEIGHT } })
  const warmPage = await warm.newPage()
  await warmPage.goto(appUrl, { waitUntil: 'load' })
  await warmPage.waitForSelector('.ls-block', { timeout: 20000 }).catch(() => {})
  await warm.close()

  const originRef = { t0: 0, download: Promise.resolve(null), exportFile: '' }
  await mkdir(path.join(out, 'video'), { recursive: true })

  const ctxT0 = Date.now()
  const context = await browser.newContext({
    viewport: { width: WIDTH, height: HEIGHT },
    deviceScaleFactor: 1,
    recordVideo: { dir: path.join(out, 'video'), size: { width: WIDTH, height: HEIGHT } },
    acceptDownloads: true
  })
  const page = await context.newPage()

  let resolveDownload
  originRef.download = new Promise(resolve => {
    resolveDownload = resolve
  })
  page.on('download', async download => {
    try {
      const file = path.join(out, 'export.html')
      await download.saveAs(file)
      originRef.exportFile = file
    } catch {
      // keep going, the preview scene will report a missing file
    } finally {
      resolveDownload(true)
    }
  })

  await mkdir(cardsDir, { recursive: true })
  const titleFile = path.join(cardsDir, 'title.html')
  await writeFile(titleFile, titleCard())
  await writeFile(path.join(cardsDir, 'end.html'), endCard())

  await page.goto(`file://${titleFile}`)
  await installOverlays(page, { cursor: false })
  await page.waitForTimeout(900)

  originRef.t0 = Date.now()
  const h = createHelpers(page, originRef)
  log(`\nrecording, audio delay ${originRef.t0 - ctxT0}ms`)

  const drift = []
  const prepare = async scene => {
    if (scene.kind === 'card') {
      const file = path.join(cardsDir, `${scene.card}.html`)
      if (page.url() === `file://${file}`) return
      await h.cover()
      await page.goto(`file://${file}`)
      await installOverlays(page, { cursor: false })
      await h.uncover()
      return
    }
    if (scene.kind === 'app') {
      if (page.url().startsWith(appUrl)) return
      await h.cover()
      await page.goto(appUrl, { waitUntil: 'load' })
      await page.waitForSelector('.ls-block', { timeout: 20000 }).catch(() => {})
      await installOverlays(page)
      await h.uncover()
      await h.reapplyCaption()
    }
  }

  for (const step of timeline) {
    // Load the next page during the breath that follows the previous line, not
    // at the top of this iteration, or a card would vanish the moment it starts.
    await h.until(Math.max(0, step.start * 1000 - 900))
    await prepare(step.scene)
    await h.until(step.start * 1000)

    const late = Date.now() - (originRef.t0 + step.start * 1000)
    if (late > 250) drift.push(`${step.scene.id} +${Math.round(late)}ms`)

    if (step.scene.kicker) await h.caption(step.scene.kicker, step.scene.caption)
    else await h.caption(null, null)

    if (step.scene.run) await step.scene.run(h)
  }

  await h.until(total * 1000)
  await page.waitForTimeout(900)
  const video = page.video()
  await context.close()
  const videoFile = await video.path()
  await browser.close()

  if (drift.length) log(`  late scenes: ${drift.join(', ')}`)
  return { videoFile, delay: originRef.t0 - ctxT0, exportFile: originRef.exportFile }
}

// --------------------------------------------------------------------- ffmpeg

const stamp = seconds => {
  const whole = Math.max(0, seconds)
  const hours = Math.floor(whole / 3600)
  const minutes = Math.floor((whole % 3600) / 60)
  const secs = Math.floor(whole % 60)
  const ms = Math.round((whole - Math.floor(whole)) * 1000)
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')},${String(ms).padStart(3, '0')}`
}

const wrap = (text, width = 74) => {
  const words = text.split(' ')
  const lines = []
  let line = ''
  for (const word of words) {
    if (line && (line + ' ' + word).length > width) {
      lines.push(line)
      line = word
    } else {
      line = line ? `${line} ${word}` : word
    }
  }
  if (line) lines.push(line)
  return lines.join('\n')
}

function subtitles(timeline, delayMs) {
  const shift = delayMs / 1000
  return timeline
    .map((step, index) => {
      const start = step.start + shift
      const end = Math.max(start + 1.2, step.end + shift - 0.15)
      return `${index + 1}\n${stamp(start)} --> ${stamp(end)}\n${wrap(step.scene.narration)}\n`
    })
    .join('\n')
}

async function compose(videoFile, track, delayMs, totalSeconds, timeline) {
  const { stdout } = await run('ffprobe', [
    '-v', 'error',
    '-select_streams', 'v:0',
    '-show_entries', 'stream=width,height,r_frame_rate,duration',
    '-show_entries', 'format=duration',
    '-of', 'json',
    videoFile
  ])
  const probe = JSON.parse(stdout)
  const videoDuration = Number(probe.format.duration)
  const fadeOutStart = Math.max(0, videoDuration - 0.9)
  const audioDelay = Math.max(0, Math.round(delayMs))

  const target = path.join(root, 'docs', 'demo.mp4')
  const srt = path.join(root, 'docs', 'demo.srt')
  await writeFile(srt, subtitles(timeline, audioDelay))
  const filter = [
    `[0:v]fps=30,scale=${WIDTH}:${HEIGHT}:flags=lanczos,format=yuv420p,` +
      `fade=t=in:st=0:d=0.6,fade=t=out:st=${fadeOutStart.toFixed(2)}:d=0.9[v]`,
    `[1:a]loudnorm=I=-16:TP=-1.5:LRA=11,adelay=${audioDelay}|${audioDelay},` +
      `apad,atrim=0:${videoDuration.toFixed(2)}[a]`
  ].join(';')

  await run('ffmpeg', [
    '-y', '-loglevel', 'error',
    '-i', videoFile,
    '-i', track,
    '-i', srt,
    '-filter_complex', filter,
    '-map', '[v]', '-map', '[a]', '-map', '2:s',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-pix_fmt', 'yuv420p',
    '-c:a', 'aac', '-b:a', '160k', '-ar', '48000',
    '-c:s', 'mov_text', '-metadata:s:s:0', 'language=eng',
    '-movflags', '+faststart',
    '-shortest',
    target
  ])

  const poster = path.join(root, 'docs', 'demo.jpg')
  await run('ffmpeg', [
    '-y', '-loglevel', 'error',
    '-ss', String(Math.max(2, totalSeconds * 0.18)),
    '-i', target, '-frames:v', '1', '-q:v', '3', poster
  ])

  return { target, poster, videoDuration, srt }
}

// ------------------------------------------------------------------------ run

const started = Date.now()
log(`narration · ${tts} · ${voice} · ${rate}`)
const durations = await synthesise()

if (process.argv.includes('--narration-only')) {
  log(`\naudio in ${path.relative(root, audioDir)}`)
  process.exit(0)
}
const { track, timeline, total } = await buildTrack(durations)
log(`\ntimeline ${total.toFixed(1)}s across ${scenes.length} scenes`)

const { videoFile, delay, exportFile } = await record(timeline, total)
log(`\nvideo ${path.relative(root, videoFile)}`)

if (!exportFile) log('  warning: no exported HTML captured, preview scene will fail')

const result = await compose(videoFile, track, delay, total, timeline)
log(`\nwrote ${path.relative(root, result.target)} (${result.videoDuration.toFixed(1)}s)`)
log(`poster ${path.relative(root, result.poster)}`)
log(`subtitles ${path.relative(root, result.srt)}`)
log(`took ${((Date.now() - started) / 1000).toFixed(1)}s`)

if (process.env.KEEP_RAW !== '1') {
  await rm(path.join(out, 'video'), { recursive: true, force: true })
  if (!existsSync(path.join(root, 'docs', 'demo.mp4'))) process.exitCode = 1
}
