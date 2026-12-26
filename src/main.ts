import { moroz } from './content/moroz'
import { slice } from './content/slice'
import { title } from './content/title'
import { createRun, ticksPerSecond, type PauseReason } from './run/run'
import { createView } from './view/glade'

const titleHero = document.querySelector<HTMLImageElement>('main img')!
titleHero.alt = title.heroAlt
titleHero.src = moroz.url
titleHero.width = moroz.width * moroz.scale
titleHero.height = moroz.height * moroz.scale
titleHero.style.left = `${(moroz.width / 2 - moroz.anchor.x) * moroz.scale}px`

const menu = document.querySelector('main')!
const stage = document.querySelector('section')!
const pauseMenu = document.querySelector('aside')!
const resume = pauseMenu.querySelector('button')!
const clock = document.querySelector('header time')!
const startClock = menu.querySelector('time')!
const held = new Set<string>()
let run: ReturnType<typeof createRun> | undefined
let manual = false

function timeAt(seconds: number) {
  return new Date((seconds - slice.durationSec) * 1000).toISOString().slice(11, 19)
}

startClock.setAttribute('aria-label', title.startLabel)
startClock.textContent = timeAt(0)
menu.querySelector('p')!.textContent = title.goal
const draw = createView(stage.querySelector('canvas')!)
let displayedSecond = -1
function render() {
  if (!run) return
  const { hero, tick } = run.view
  draw(hero)
  const seconds = Math.floor(tick / ticksPerSecond)
  if (displayedSecond !== seconds) {
    clock.textContent = timeAt(seconds)
    displayedSecond = seconds
  }
}

function start(seed: number) {
  held.clear()
  run = createRun(seed)
  menu.hidden = true
  stage.hidden = false
  pauseMenu.hidden = true
  render()
}

function pause(reason: PauseReason) {
  held.clear()
  if (!run || run.view.pauseReason) return
  run.pause(reason)
  pauseMenu.hidden = false
  resume.focus()
}

menu.querySelector('button')!.onclick = () => start(42)
resume.onclick = () => {
  held.clear()
  run?.resume()
  pauseMenu.hidden = true
}

const movement = {
  right: ['KeyD', 'ArrowRight'],
  left: ['KeyA', 'ArrowLeft'],
  down: ['KeyS', 'ArrowDown'],
  up: ['KeyW', 'ArrowUp'],
}
const movementCodes = new Set(Object.values(movement).flat())

function direction() {
  const down = (codes: string[]) => Number(codes.some(code => held.has(code)))
  return {
    x: down(movement.right) - down(movement.left),
    y: down(movement.down) - down(movement.up),
  }
}

window.addEventListener('keydown', event => {
  if (!run || run.view.pauseReason || event.ctrlKey || event.metaKey || event.altKey) return
  if (event.code === 'Escape' && !event.repeat) pause('escape')
  if (movementCodes.has(event.code)) {
    event.preventDefault()
    if (!event.repeat) held.add(event.code)
  }
})
window.addEventListener('keyup', event => held.delete(event.code))
window.addEventListener('blur', () => pause('blur'))
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause('hidden')
})

if (import.meta.env.DEV && new URLSearchParams(location.search).get('debug') === 'manual') {
  manual = true
  const { installDebug } = await import('./debug')
  installDebug(start, () => run, direction, render)
}

if (import.meta.env.DEV && new URLSearchParams(location.search).get('debug') === 'art') {
  const { showSample } = await import('./view/art')
  menu.hidden = true
  await showSample(stage, titleHero, timeAt)
}

function frame(now: number) {
  if (!manual && run?.frame(now, direction)) render()
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
