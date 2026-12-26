import { field, type Direction } from '../run/run'

const ink = '#17283d'
const snow = '#fff8e6'

export function paintGlade(ctx: CanvasRenderingContext2D) {
  const { width, height, hud } = field
  const sky = ctx.createRadialGradient(550, 340, 60, 640, 420, 720)
  sky.addColorStop(0, '#d6e9ed')
  sky.addColorStop(.8, '#a5c6d4')
  sky.addColorStop(1, '#7397b1')
  ctx.fillStyle = sky
  ctx.fillRect(0, hud, width, height - hud)

  // Два ряда леса на краях открытки.
  for (const side of [0, width]) {
    ctx.save()
    ctx.translate(side, hud)
    if (side) ctx.scale(-1, 1)
    for (let i = 0; i < 17; i++) {
      ctx.save()
      ctx.translate(i % 2 ? 4 : 24, i * 42)
      const scale = .65 + (i * 7 % 5) / 10
      ctx.scale(scale, scale)
      ctx.fillStyle = i % 2 ? '#254762' : '#648fa5'
      ctx.fill(new Path2D('M0 -74 L19 -36 L11 -39 L28 -12 L17 -15 L36 6 Q0 18 -36 6 L-17 -15 L-28 -12 L-11 -39 L-19 -36 Z'))
      ctx.fillStyle = '#e1f0f4'
      ctx.fill(new Path2D('M0 -74 L16 -42 L0 -50 L-16 -42 Z M-22 -21 L0 -37 L22 -21 L0 -27 Z'))
      ctx.restore()
    }
    ctx.restore()
  }
  ctx.strokeStyle = '#ffe1a0'
  ctx.strokeRect(9.5, hud + 9.5, width - 19, height - hud - 19)
}

function paintMoroz(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = '#17283d44'
  ctx.beginPath()
  ctx.ellipse(2, 0, 24, 7, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.lineJoin = 'round'
  ctx.lineWidth = 2
  ctx.strokeStyle = ink
  function shape(data: string, color: string) {
    const path = new Path2D(data)
    ctx.fillStyle = color
    ctx.fill(path)
    ctx.stroke(path)
  }

  shape('M-13 -6 H13 V1 H-13 Z', ink)
  shape('M-10 -46 L-22 -28 L-15 -24 L-21 -5 Q0 0 21 -5 L15 -30 L23 -30 V-40 L10 -46Z', '#0962af')
  shape('M-20 -12 Q0 -7 20 -12 L22 -5 Q0 1 -22 -5 Z', snow)
  shape('M-13 -50 Q-15 -68 0 -69 Q15 -68 13 -50 Z', '#147cc7')
  shape('M-12 -51 H12 V-40 L0 -20 L-12 -40 Z', snow)
  shape('M-10 -53 H10 V-45 Q0 -37 -10 -45 Z', '#ffc29b')
  shape('M-14 -57 Q0 -61 14 -57 V-51 H-14 Z', snow)
  ctx.fillStyle = ink
  ctx.fillRect(-6, -49, 3, 3)
  ctx.fillRect(3, -49, 3, 3)
  shape('M20 -55 H23 V-2 H20 Z', '#ffd476')
  ctx.translate(21, -60)
  for (let i = 0; i < 3; i++) {
    ctx.rotate(Math.PI / 3)
    ctx.strokeStyle = ink
    ctx.lineWidth = 4
    const ray = new Path2D('M0 -9 V9')
    ctx.stroke(ray)
    ctx.strokeStyle = snow
    ctx.lineWidth = 2
    ctx.stroke(ray)
  }
}

export function createView(canvas: HTMLCanvasElement) {
  canvas.width = field.width
  canvas.height = field.height
  const ctx = canvas.getContext('2d')!
  const backdrop = canvas.cloneNode() as HTMLCanvasElement
  paintGlade(backdrop.getContext('2d')!)
  return (hero: Readonly<Direction>) => {
    ctx.drawImage(backdrop, 0, 0)
    ctx.save()
    ctx.translate(hero.x, hero.y)
    paintMoroz(ctx)
    ctx.restore()
  }
}
