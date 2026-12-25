import { slice } from './content/slice'

// Нулевая отметка UTC — полночь. Часовой пояс игрока на начало забега не влияет.
const start = new Date(-slice.durationSec * 1000)
document.querySelector('time')!.textContent = start.toLocaleTimeString('ru-RU', {
  timeZone: 'UTC',
})
