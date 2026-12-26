const ink = '#17283d'
const gold = '#ffd46a'
const ivory = '#fff9e5'
const red = '#d73932'

export function brushes(ctx: CanvasRenderingContext2D) {
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'

  function at(x: number, y: number, draw: () => void, scale = 1) {
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(scale, scale)
    draw()
    ctx.restore()
  }

  function shape(data: string | Path2D, fill: string, stroke = ink, width = 2) {
    const path = typeof data === 'string' ? new Path2D(data) : data
    ctx.fillStyle = fill
    ctx.fill(path)
    ctx.strokeStyle = stroke
    ctx.lineWidth = width
    ctx.stroke(path)
  }

  function ring(radius: number, fill: string, stroke = ink, width = 2) {
    const path = new Path2D()
    path.arc(0, 0, radius, 0, Math.PI * 2)
    shape(path, fill, stroke, width)
  }

  function elf() {
    shape('M-11 0L-5 -10H5L11 0H4L0 -5L-4 0Z', ink)
    shape('M-13 -6L-6 -20H6L12 -7L5 -4L0 -7L-5 -4Z', red)
    shape('M-10 -19L-19 -28L-8 -25H9L18 -28L10 -18L0 -12Z', '#96332c')
    shape('M-9 -23L-2 -20L-4 -17ZM9 -23L2 -20L4 -17Z', gold, gold, 1)
    shape('M-12 -25Q-6 -37 11 -42L6 -34L11 -25Z', red)
    shape('M-13 -23L-12 -28Q0 -32 11 -28L13 -23Q0 -27 -13 -23Z', ivory)
    at(11, -40, () => ring(3, gold))
    shape('M-3 -12H4V-8H-3Z', gold, ink, 1)
  }

  function deer() {
    shape('M-19 -22L-7 -17L-22 0H-29L-18 -10ZM14 -23L21 -16L31 -6H23L10 -13Z', ink)
    shape('M-21 -24L-34 -35L-21 -32Q-10 -44 19 -33L29 -22L19 -13L5 -17L-5 -4H-12L-4 -19Z', '#a94a29')
    shape('M-18 -33Q-6 -41 10 -34L4 -29Z', '#ffb55c', ink, 1)
    shape('M8 -36L17 -16L23 -19L15 -37Z', red)
    at(17, -16, () => ring(4, gold))
    const antlers = 'M23 -30L6 -46L-10 -49M6 -46L2 -59M15 -38L15 -52M25 -30L31 -49L27 -59M31 -49L42 -56M28 -40L42 -43'
    shape(antlers, 'transparent', ink, 7)
    shape(antlers, 'transparent', ivory, 3)
    shape('M23 -29L11 -34L17 -24L23 -17L38 -10L42 -18L31 -34Z', '#d37432')
    shape('M24 -26L32 -24L29 -21Z', ivory)
    at(40, -15, () => ring(5, red))
  }

  function fir() {
    shape('M-9 0V-43H9V0Z', '#75452d')
    for (const [y, size] of [[-98, 1], [-122, .78], [-141, .54]]) {
      at(0, y, () => {
        shape('M0 0Q-21 42 -68 79L-37 76L-43 85L-12 80L0 91L15 80L45 85L37 76L68 79Q21 42 0 0Z', '#124656', ink, 3)
        shape('M0 4L-53 70L-18 58L0 71L14 58L47 68Z', '#208078')
        shape('M0 2L-43 56L-20 46L-24 55L0 41L18 52L14 43L37 53Z', '#cde9ea')
        shape('M-42 65Q0 93 42 65', 'transparent', gold, 3)
      }, size)
    }
    at(0, -139, () => shape('M0 -16L5 -5L17 -5L8 3L11 15L0 8L-11 15L-8 3L-17 -5L-5 -5Z', gold))
    at(-32, -43, () => ring(8, red, gold, 3))
  }

  function boss() {
    shape('M-38 0L-31 -51L-52 -61L-43 -78L-19 -84L-12 -105L24 -112L15 -99L23 -83L47 -76L52 -55L31 -49L40 0L9 -4L0 -15L-11 -4Z', '#422538')
    shape('M-23 -81L-37 -101L-12 -88H12L37 -101L23 -81L0 -44Z', ink)
    shape('M-16 -79L-4 -73L-7 -68ZM16 -79L4 -73L7 -68Z', gold, red)
    shape('M-41 -35L-78 -35V-48H-66V-70H-54V-48H-41Z', red, ink, 4)
    shape('M-27 -41H27V-31H-27Z', red)
  }

  function toy(ball: boolean) {
    ring(34, '#fff5d4', ink, 3)
    ring(30, '#fff5d4', gold, 5)
    shape('M-5 -14V-21H5V-14Z', gold)
    if (ball) {
      at(0, 3, () => ring(17, red))
      shape('M-13 3L-4 0L0 -10L4 0L13 3L4 6L0 16L-4 6Z', ivory, gold, 1)
    } else {
      shape('M0 24L-13 -6L-6 -15H6L13 -6Z', '#218bca', ink, 3)
      shape('M0 15L-8 -6L0 -12Z', ivory, ivory, 1)
    }
  }
  return { at, shape, ring, fir, elf, deer, boss, toy }
}
