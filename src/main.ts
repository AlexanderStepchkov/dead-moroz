import { slice } from './content/slice'
import { title } from './content/title'
import { createRun, ticksPerSecond, type PauseReason } from './run/run'
import { createView } from './view/glade'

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

function direction() {
  const down = (letter: string, arrow: string) => Number(held.has(letter) || held.has(arrow))
  return {
    x: down('KeyD', 'ArrowRight') - down('KeyA', 'ArrowLeft'),
    y: down('KeyS', 'ArrowDown') - down('KeyW', 'ArrowUp'),
  }
}

window.addEventListener('keydown', event => {
  if (!run || run.view.pauseReason || event.ctrlKey || event.metaKey || event.altKey) return
  if (event.code === 'Escape') pause('escape')
  if (/^(Key[WASD]|Arrow(Up|Down|Left|Right))$/.test(event.code)) {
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

function frame(now: number) {
  if (!manual && run?.frame(now, direction())) render()
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
