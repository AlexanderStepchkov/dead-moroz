export const field = { width: 1280, height: 720, hud: 64 } as const
export const ticksPerSecond = 60
const speed = 180
const footprint = { side: 32, above: 72, radius: 16 }

export type PauseReason = 'escape' | 'blur' | 'hidden'
export type Direction = { x: number, y: number }

export function createRun(seed: number) {
  const hero = { x: field.width / 2, y: (field.height + field.hud) / 2 }
  const state = {
    seed, tick: 0, hero, droppedTicks: 0,
    phase: 'playing' as const,
    pauseReason: null as PauseReason | null,
    lastDirection: { x: 0, y: 0 },
  }
  let origin: number | undefined
  let accounted = 0

  function move(input: Direction) {
    const length = Math.hypot(input.x, input.y)
    if (!length) return
    const scale = speed / ticksPerSecond / length
    const { x, y } = hero
    hero.x = Math.max(footprint.side, Math.min(field.width - footprint.side, x + input.x * scale))
    hero.y = Math.max(field.hud + footprint.above, Math.min(field.height - footprint.radius, y + input.y * scale))
    const dx = hero.x - x
    const dy = hero.y - y
    const distance = Math.hypot(dx, dy)
    if (distance) state.lastDirection = { x: dx / distance, y: dy / distance }
  }

  function step(count: number, input: Direction | ((tick: number) => Direction)) {
    if (state.pauseReason || !Number.isSafeInteger(count) || count < 0) return 0
    for (let i = 0; i < count; i++) {
      move(typeof input === 'function' ? input(state.tick) : input)
      state.tick++
    }
    return count
  }

  function frame(nowMs: number, input: (tick: number) => Direction) {
    if (state.pauseReason) return 0
    origin ??= nowMs
    // Считаем целые шаги от начала серии кадров, без накопления ошибок округления.
    const due = Math.floor((nowMs - origin) * ticksPerSecond / 1000 + 1e-8)
    const elapsed = due - accounted
    accounted = due
    const count = Math.min(elapsed, 5)
    state.droppedTicks += elapsed - count
    return step(count, input)
  }

  return {
    frame, step,
    view: state as { readonly [K in keyof typeof state]: Readonly<(typeof state)[K]> },
    getState: () => structuredClone(state),
    pause(reason: PauseReason) {
      state.pauseReason ??= reason
      origin = undefined
      accounted = 0
    },
    resume() {
      state.pauseReason = null
    },
  }
}
