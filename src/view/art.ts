import { postcard } from './postcard'
import './art.css'

export async function showSample(stage: HTMLElement, image: HTMLImageElement, timeAt: (seconds: number) => string) {
  await image.decode()
  const ctx = stage.querySelector('canvas')!.getContext('2d')!
  const scene = new URLSearchParams(location.search).get('scene')
  const ball = scene === 'carry' ? 'carried' : scene === 'pulse' ? 'delivered' : 'ground'
  const elapsed = { ground: 0, carried: 3, delivered: 6 }[ball]
  postcard(ctx, image, ball, scene === 'crowd')
  const header = stage.querySelector('header')!
  const clock = header.querySelector('time')!
  clock.textContent = timeAt(85 + elapsed)
  header.className = 'sample'
  header.innerHTML = `
    <div>Жизнь <progress aria-label="Здоровье" value="4" max="5"></progress> 4/5<br>
      Ур. 4 <progress aria-label="Опыт" value="18" max="30"></progress> 18/30</div>
    <div>Рывок · ${elapsed ? 'готов' : '2 с'}<br><b>Пробел</b></div>
    <div>Игрушки · ${12 - elapsed} с</div>
    <div>Метель · 75%<br><progress aria-label="Заряд метели" value="75" max="100"></progress> <b>Q</b></div>
    <div>Посох II · Шар ${ball === 'delivered' ? 'II' : 'I'}<br>Звук выкл. · Esc</div>`
  header.children[2].prepend(clock)
  stage.hidden = false
}
