import type { createRun, Direction } from './run/run'

type Run = ReturnType<typeof createRun>

export type GameDebug = {
  restart(seed: number, scenario?: 'start'): void
  getState(): ReturnType<Run['getState']>
  step(count: number, input?: Direction): number
}

export function installDebug(
  start: (seed: number) => void,
  current: () => Run | undefined,
  direction: () => Direction,
  render: () => void,
) {
  const debug: GameDebug = {
    restart(seed, scenario = 'start') {
      if (scenario !== 'start') throw new Error('Unknown glade scenario')
      start(seed)
    },
    getState() {
      const run = current()
      if (!run) throw new Error('Сначала начните забег')
      return run.getState()
    },
    step(count, input = direction()) {
      const steps = current()?.step(count, input) ?? 0
      render()
      return steps
    },
  }
  Object.assign(window, { __GAME_DEBUG__: debug })
}
