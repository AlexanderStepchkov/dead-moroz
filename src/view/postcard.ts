import { moroz } from '../content/moroz'
import { brushes } from './figures'
import { paintGlade } from './glade'

type Point = [number, number]

function positions(crowd: boolean) {
  const elves: Point[] = [[345, 244], [525, 470], [791, 307], [932, 539], [385, 566]]
  if (crowd) {
    let seed = 42
    const jitter = () => {
      seed = seed * 16807 % 2147483647
      return seed % 45 - 22
    }
    // Пять групп по ходу подхода к ёлке.
    for (const [x, y] of [[280, 285], [512, 490], [805, 240], [858, 566], [526, 215]]) {
      for (let i = 0; i < 11; i++) {
        elves.push([x + i % 4 * 50 + jitter() - 75, y + Math.floor(i / 4) * 46 + jitter()])
      }
    }
    elves.pop() // 59 эльфов и один олень
  }
  return elves.sort((a, b) => a[1] - b[1])
}

export function postcard(ctx: CanvasRenderingContext2D, image: HTMLImageElement, ball: 'ground' | 'carried' | 'delivered', crowd: boolean) {
  const { at, shape, ring, fir, elf, deer, boss, toy } = brushes(ctx)
  const elves = positions(crowd)
  const tree: Point = [640, 392]
  const hero: Point = ball === 'carried' ? [434, 300] : [659, 378]
  const stag: Point = [297, 422]
  const claus: Point = [1060, 239]
  const ink = '#17283d'
  const ice = '#faffff'
  const gold = '#ffd46a'

  paintGlade(ctx)
  for (const x of [100, 1180]) {
    for (const y of [91, 692]) {
      at(x, y, () => {
        if (x > 640) ctx.scale(-1, 1)
        if (y > 400) ctx.scale(1, -1)
        shape('M-43 70V-11H198L64 -5L35 3H-21L-34 15Z', '#28526a', gold)
        shape('M-33 34Q-34 -7 18 -6Q-4 -5 -6 10L-24 5Z', gold, '#28526a')
        for (let i = 0; i < 4; i++) {
          at(25 + i * 24, -4, () => shape('M0 -8L7 0L0 8L-7 0Z', gold, '#316079'), 1 - i * .15)
        }
      })
    }
  }

  function shadow([x, y]: Point, radius: number) {
    ctx.beginPath()
    ctx.ellipse(x + 3, y, radius, radius / 4, 0, 0, Math.PI * 2)
    ctx.fillStyle = '#17283d48'
    ctx.fill()
  }
  for (const point of elves) shadow(point, 16)
  shadow(tree, 65)
  shadow(stag, 35)
  shadow(claus, 52)
  shadow(hero, 24)

  at(...tree, () => ring(77, '#fffae535', '#fff8cc', 5))
  for (const [x, y] of [[403, 372], [456, 333], [776, 460], [806, 478], [823, 462], [336, 542]]) {
    at(x, y, () => shape('M0 -9L6 0L0 9L-6 0Z', '#67eaff', '#20567c'))
  }
  at(...tree, fir)
  if (ball === 'delivered') at(621, 318, () => ring(8, '#d73932', gold, 3))
  at(...claus, boss)
  for (const point of elves) at(...point, elf)
  at(...stag, deer)

  if (ball === 'delivered') {
    at(...tree, () => {
      ring(156, '#fff8cc38', gold, 8)
      ring(150, 'transparent', ice, 4)
      for (let i = 0; i < 12; i++) {
        ctx.rotate(Math.PI / 6)
        at(0, -177, () => {
          for (let ray = 0; ray < 3; ray++) {
            ctx.rotate(Math.PI / 3)
            shape('M0 -8V8', 'transparent', ice, 3)
          }
        })
      }
    })
  } else at(...hero, () => {
    ring(98, '#ffffff15', '#298cc6', 7)
    ring(98, 'transparent', ice, 4)
    for (let i = 0; i < 12; i++) {
      ctx.rotate(Math.PI / 6)
      shape('M0 -114L5 -98L0 -90L-5 -98Z', ice, '#298cc6')
    }
  })

  at(...stag, () => {
    ctx.rotate(-.12)
    shape('M51 -14H265V-24L303 0L265 24V14H51Z', '#d7393266', ink, 3)
    for (let x = 76; x < 270; x += 41) {
      at(x, 0, () => shape('M-10 -10H0L12 0L0 10H-10L1 0Z', '#e3392b'))
    }
  })
  at(892, 385, () => {
    const seal = new Path2D()
    for (let i = 0; i < 48; i++) {
      const angle = Math.PI * i / 24
      const r = i % 2 ? 66 : 76
      seal.lineTo(Math.cos(angle) * r, Math.sin(angle) * r)
    }
    seal.closePath()
    shape(seal, '#c73a35', ink, 3)
    ring(58, '#ecd4c9', ink, 3)
    ring(48, 'transparent', '#c73a35', 3)
    ctx.rotate(-.22)
    shape('M-60 -14H60V14H-60Z', '#b02a29')
    ctx.fillStyle = ice
    ctx.font = 'bold 18px Georgia'
    ctx.textAlign = 'center'
    ctx.fillText('ОТМЕНЕНО', 0, 6, 112)
  })
  if (ball === 'carried') at(hero[0], hero[1] - 97, () => toy(true), .55)
  else if (ball === 'ground') at(143, 291, () => toy(true))
  at(1112, 511, () => toy(false))

  at(...hero, () => {
    ctx.scale(moroz.scale, moroz.scale)
    ctx.shadowColor = ice
    for (const [x, y] of [[-3, 0], [3, 0], [0, -3], [0, 3]]) {
      ctx.shadowOffsetX = x
      ctx.shadowOffsetY = y
      ctx.drawImage(image, -moroz.anchor.x, -moroz.anchor.y)
    }
  })
}
