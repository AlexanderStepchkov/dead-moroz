import { expect, test } from 'vitest'
import { moroz } from '../src/content/moroz'

test('опора Деда Мороза в игровом масштабе совпадает с кадрами T03', () => {
  const { anchor, scale } = moroz
  expect([anchor.x * scale, anchor.y * scale]).toEqual([24, 74])
})
