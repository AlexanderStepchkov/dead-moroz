import { expect, test } from 'vitest'
import { createRun } from '../src/run/run'

const right = { x: 1, y: 0 }

test('за две секунды на 30, 60 и 120 Гц герой проходит тот же маршрут, что и по шагам', () => {
  const up = { x: 0, y: -1 }
  const manual = createRun(42)
  manual.step(60, right)
  manual.step(60, up)
  expect(manual.getState()).toMatchObject({ seed: 42, tick: 120, hero: { x: 820, y: 212 } })
  for (const hz of [30, 60, 120]) {
    const run = createRun(42)
    for (let i = 0; i <= hz * 2; i++) {
      run.frame(i * 1000 / hz, () => i <= hz ? right : up)
    }
    expect(run.getState()).toEqual(manual.getState())
  }
})

test('после задержки выполняются только пять шагов, пауза сбрасывает остаток кадра', () => {
  const run = createRun(7)
  run.frame(0, () => right)
  run.frame(1015, () => right)
  expect(run.getState()).toMatchObject({ tick: 5, droppedTicks: 55 })
  run.pause('blur')
  const paused = run.getState()
  expect(run.step(10, right)).toBe(0)
  run.frame(5015, () => right)
  expect(run.getState()).toEqual(paused)
  run.resume()
  run.frame(9000, () => right)
  run.frame(9010, () => right)
  expect(run.getState().tick).toBe(5)
  run.frame(9020, () => right)
  expect(run.getState().tick).toBe(6)
})

test('изменение снимка не сдвигает героя, диагональ сохраняет скорость', () => {
  const run = createRun(42)
  const copy = run.getState()
  copy.hero.x = 0
  run.step(60, { x: 1, y: 1 })
  const { x, y } = run.getState().hero
  expect(x - 640).toBeCloseTo(y - 392)
  expect(Math.hypot(x - 640, y - 392)).toBeCloseTo(180)
})

test('в каждом углу фигура и круг у ног остаются между панелью и краями', () => {
  for (const x of [-1, 1]) {
    for (const y of [-1, 1]) {
      const run = createRun(42)
      run.step(400, { x, y })
      expect(run.getState().hero).toEqual({ x: x < 0 ? 32 : 1248, y: y < 0 ? 136 : 704 })
    }
  }
})

test('нажатие в стену не заменяет последнее движение вдоль границы', () => {
  const run = createRun(42)
  run.step(300, right)
  run.step(1, { x: 1, y: -1 })
  run.step(1, right)
  expect(run.getState().lastDirection).toEqual({ x: 0, y: -1 })
})

test('поворот между двумя шагами одного кадра совпадает с ручным маршрутом', () => {
  for (const hz of [30, 60, 120]) {
    const run = createRun(42)
    for (let i = 0; i <= hz / 30; i++) {
      run.frame(i * 1000 / hz, tick => tick === 0 ? right : { x: 0, y: -1 })
    }
    expect(run.getState().hero).toEqual({ x: 643, y: 389 })
  }
})
