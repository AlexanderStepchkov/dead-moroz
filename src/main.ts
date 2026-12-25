import { moroz } from './content/moroz'
import { slice } from './content/slice'
import { title } from './content/title'

// Нулевая отметка UTC — полночь. Часовой пояс игрока на начало забега не влияет.
const start = new Date(-slice.durationSec * 1000)
const clock = document.querySelector('time')!
clock.setAttribute('aria-label', title.startLabel)
clock.textContent = start.toLocaleTimeString('ru-RU', { timeZone: 'UTC' })
document.querySelector('main p')!.textContent = title.goal

const hero = document.querySelector<HTMLImageElement>('main img')!
hero.alt = title.heroAlt
hero.src = moroz.url
hero.width = moroz.width * moroz.scale
hero.height = moroz.height * moroz.scale
hero.style.left = `${(moroz.width / 2 - moroz.anchor.x) * moroz.scale}px`
