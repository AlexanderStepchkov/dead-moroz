import { expect, test } from 'vitest'
import { slice } from '../src/content/slice'

test('в забеге на 150 секунд Satan Claus выходит за 30 секунд до полуночи', () => {
  expect(slice.durationSec).toBe(150)
  expect(slice.durationSec - slice.bossAtSec).toBe(30)
})
