/**
 * Geometry for the stack of squares.
 *
 * Every solid is a real square prism: its corners are rotated around the vertical
 * axis by `yaw`, then projected orthographically. `tilt` is the sine of the camera
 * elevation, so 0.518 gives the drawing's isometric view and a small value looks at
 * the squares almost edge-on. All output is in CSS pixels.
 */

export const TAU = Math.PI * 2
export const REST_TILT = 101 / 195

export type Box = { width: number; height: number }
export type Slot = { x: number; y: number; scale: number }

export type Pose = {
  cx: number
  tilt: number
  /** Half diagonal and thickness of the squares. */
  radius: number
  thickness: number
  /** Screen y of the top face centre: top, middle, bottom square. */
  slabs: [number, number, number]
  cube: { base: number; radius: number; height: number }
  /** Where each label's line sits: left edge, right edge, y. */
  labels: { left: number; right: number; y: number }[]
}

export type OpenPose = Pose & { panelTop: number; panelMax: number }

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v))
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2)

export const isCompact = (width: number) => width < 1200

/** The resting pose: the original 600 x 468 drawing, scaled into its slot. */
export function closedPose(slot: Slot, labelWidths: number[]): Pose {
  const s = slot.scale
  const X = (v: number) => slot.x + v * s
  const Y = (v: number) => slot.y + v * s
  const low = 368 + 52 / s // keeps the lower labels clear of the bottom square
  const left = (i: number, y: number) => ({ left: X(18), right: X(18) + labelWidths[i], y: Y(y) })
  const right = (i: number, y: number) => ({ left: X(582) - labelWidths[i], right: X(582), y: Y(y) })
  return {
    cx: X(300),
    tilt: REST_TILT,
    radius: 195 * s,
    thickness: 23 * s,
    slabs: [Y(189), Y(255), Y(321)],
    cube: { base: Y(173), radius: 57 * s, height: 48 * s },
    labels: [right(0, 77), left(1, 77), left(2, low), right(3, low)],
  }
}

/** The opened pose: squares pulled apart with room for a panel between them. */
export function openPose(stage: Box, above: 1 | 2, panelHeight: number, labelWidths: number[]): OpenPose {
  const { width, height } = stage
  const compact = isCompact(width)
  const short = height < 640
  const k = short ? (compact ? 0.6 : 0.7) : compact ? 0.8 : 1
  const radius = compact ? Math.min(width / 2 - 10, 400) : Math.min(width / 2 - 200, 500)
  const depth = clamp(height * (short ? 0.062 : 0.075), 26, 62)
  const tilt = depth / radius
  const thickness = 20 * k
  const spacing = thickness + 28 * k
  const cube = { radius: 46 * k, height: 44 * k }

  let top = Math.max(8 + cube.radius * tilt + cube.height + 6, depth + 8)
  let bottom = height - (compact ? 72 : 20) - depth - thickness
  const upperSpan = (above - 1) * spacing
  const lowerSpan = (2 - above) * spacing
  const tip = 24 * k // how far the upper square's front corner reaches over the panel

  const room = bottom - lowerSpan - (top + upperSpan + depth + thickness - tip)
  const spare = Math.max(0, room - panelHeight) / 2
  top += spare
  bottom -= spare

  const slabs: Pose['slabs'] =
    above === 1 ? [top, bottom - spacing, bottom] : [top, top + spacing, bottom]
  const base = top - 6

  const inset = 40
  const side = (i: number, isLeft: boolean, y: number) => ({
    left: isLeft ? inset : width - inset - labelWidths[i],
    right: isLeft ? inset + labelWidths[i] : width - inset,
    y,
  })
  const cell = (width - 16) / 4
  const labels = compact
    ? [0, 1, 2, 3].map(i => ({ left: 8 + cell * i, right: 8 + cell * (i + 1), y: height - 10 }))
    : [
        side(0, false, base - cube.height / 2),
        side(1, true, slabs[0] + thickness / 2),
        side(2, true, slabs[1] + thickness / 2),
        side(3, false, slabs[2] + thickness / 2),
      ]

  return {
    cx: width / 2,
    tilt,
    radius,
    thickness,
    slabs,
    cube: { base, ...cube },
    labels,
    panelTop: top + upperSpan + depth + thickness - tip,
    panelMax: Math.max(160, room),
  }
}

export function mixPose(a: Pose, b: Pose, t: number): Pose {
  const m = (x: number, y: number) => lerp(x, y, t)
  return {
    cx: m(a.cx, b.cx),
    tilt: m(a.tilt, b.tilt),
    radius: m(a.radius, b.radius),
    thickness: m(a.thickness, b.thickness),
    slabs: [m(a.slabs[0], b.slabs[0]), m(a.slabs[1], b.slabs[1]), m(a.slabs[2], b.slabs[2])],
    cube: {
      base: m(a.cube.base, b.cube.base),
      radius: m(a.cube.radius, b.cube.radius),
      height: m(a.cube.height, b.cube.height),
    },
    labels: a.labels.map((l, i) => ({
      left: m(l.left, b.labels[i].left),
      right: m(l.right, b.labels[i].right),
      y: m(l.y, b.labels[i].y),
    })),
  }
}

export type Pt = [number, number]
const f = (n: number) => n.toFixed(2)
const poly = (pts: Pt[]) => `M${pts.map(p => `${f(p[0])} ${f(p[1])}`).join('L')}Z`
const line = (a: Pt, b: Pt) => `M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}`
const between = (a: Pt, b: Pt, t: number): Pt => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)]

export type Prism = {
  top: string
  inset: string
  band: string
  grid: string
  marks: string
  /** Up to two side faces can face the camera. `light` runs 0 (left) to 1 (right). */
  sides: { d: string; light: number }[]
  /** Outermost corners on screen, where the leader lines attach. */
  leftmost: Pt
  rightmost: Pt
}

export function prism(
  cx: number, cy: number, radius: number, height: number, tilt: number, yaw: number,
  opts: { inset: number; grid?: number; marks?: boolean },
): Prism {
  const corners = [0, 1, 2, 3].map((k): Pt => {
    const a = yaw + (k * Math.PI) / 2
    return [cx + Math.cos(a) * radius, cy + Math.sin(a) * radius * tilt]
  })
  const centre: Pt = [cx, cy]
  const down = (p: Pt, v: number): Pt => [p[0], p[1] + height * v]

  const sides: Prism['sides'] = []
  let band = ''
  let marks = ''
  for (let k = 0; k < 4; k++) {
    const normal = yaw + Math.PI / 4 + (k * Math.PI) / 2
    if (Math.sin(normal) <= 0.0001) continue
    const l = corners[(k + 1) % 4]
    const r = corners[k]
    sides.push({ d: poly([l, r, down(r, 1), down(l, 1)]), light: clamp(Math.cos(normal) * 0.7071 + 0.5) })
    band += line(down(l, 0.56), down(r, 0.56))
    if (opts.marks) {
      const mark = (u0: number, u1: number, v: number) => line(down(between(l, r, u0), v), down(between(l, r, u1), v))
      marks += k % 2 ? mark(0.175, 0.49, 0.24) + mark(0.175, 0.37, 0.37) : mark(0.175, 0.81, 0.755) + mark(0.175, 0.81, 0.63)
    }
  }

  let grid = ''
  const n = opts.grid ?? 0
  for (let i = 1; i < n; i++) {
    const t = i / n
    grid += line(between(corners[0], corners[1], t), between(corners[3], corners[2], t))
    grid += line(between(corners[1], corners[2], t), between(corners[0], corners[3], t))
  }

  const byX = [...corners].sort((a, b) => a[0] - b[0])
  return {
    top: poly(corners),
    inset: poly(corners.map(c => between(centre, c, opts.inset))),
    band, grid, marks, sides,
    leftmost: byX[0],
    rightmost: byX[3],
  }
}

type RGB = [number, number, number]
const rgb = (hex: string): RGB => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)) as RGB
export const mixColor = (a: RGB, b: RGB, t: number) =>
  `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], t))).join(' ')})`
export const mixRgb = (a: RGB, b: RGB, t: number) => a.map((v, i) => lerp(v, b[i], t)) as RGB

export const palette = {
  slab: { top: rgb('#e5e6da'), left: rgb('#d5d8ca'), right: rgb('#e0e2d6') },
  slabTop: { top: rgb('#eeeee3'), left: rgb('#dcdfd1'), right: rgb('#e5e7db') },
  signal: { top: rgb('#ff916f'), left: rgb('#ee502d'), right: rgb('#ff7954') },
}
