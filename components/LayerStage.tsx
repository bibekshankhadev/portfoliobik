'use client'

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { hero, person, sections, type AboutTab, type Project, type SectionId } from '@/lib/content'
import {
  TAU, clamp, closedPose, easeInOut, isCompact, lerp, mixColor, mixPose, mixRgb, openPose, palette, prism,
  type Prism, type Pt, type Slot,
} from '@/lib/scene'
import Icon from './Icon'
import { AboutPanel, ContactPanel, HomePanel, WorksPanel, primary, secondary } from './Panels'

const SPIN_MS = 2600
/** Fraction of the spin after which the details appear in the gap. */
const REVEAL_AT = 0.6
const QUARTER = TAU / 4

const indexOf = (id: SectionId | null) => sections.findIndex(s => s.id === id)

/** Links to parts of the previous one-page site still land in the right place. */
const aliases: Record<string, { section: SectionId; tab?: AboutTab }> = {
  projects: { section: 'works' },
  journey: { section: 'about', tab: 'journey' },
  stack: { section: 'about', tab: 'stack' },
}
const hashName = () => window.location.hash.slice(1)
const fromHash = (): SectionId | null =>
  sections.find(s => s.id === hashName())?.id ?? aliases[hashName()]?.section ?? null

/** Animation state. Lives in a ref because it changes every frame. */
const createEngine = () => ({
  yaw: 0, yawFrom: 0, yawTo: 0,
  open: 0, openFrom: 0, openTo: 0,
  // 0: one square above the panel. 1: two squares above it (Contact).
  split: 0, splitFrom: 0, splitTo: 0,
  spinning: false,
  start: 0,
  revealed: true,
  active: -1,
  hover: -1,
  heat: [0, 0, 0, 0],
  lift: [0, 0, 0, 0],
  sway: 0, swayTo: 0,
  panelHeight: 0, panelHeightTo: 0,
  last: 0,
  frame: 0,
  slot: { x: 0, y: 0, scale: 1 } as Slot,
  stage: { width: 0, height: 0 },
  labelWidths: [0, 0, 0, 0],
})

function SlabShape({ index }: { index: number }) {
  return (
    <g data-solid={index} data-hit={index} stroke="#30332b" strokeWidth="1.25" strokeLinejoin="round" className="cursor-pointer">
      <path data-part="side0" />
      <path data-part="side1" />
      <path data-part="hatch0" fill="url(#hatch)" stroke="none" />
      <path data-part="hatch1" fill="url(#hatch)" stroke="none" />
      <path data-part="band" fill="none" strokeWidth=".65" />
      <path data-part="top" />
      <path data-part="inset" fill="none" stroke="#7c8072" strokeWidth=".7" />
      <path data-part="grid" fill="none" stroke="#858779" strokeWidth=".75" opacity=".65" />
    </g>
  )
}

function CubeShape() {
  return (
    <>
      <path data-cube-shadow="" fill="#30332b" opacity=".13" />
      <g data-solid="cube" data-hit="0" stroke="#24261e" strokeWidth="1.35" strokeLinejoin="round" className="cursor-pointer">
        <path data-part="side0" />
        <path data-part="side1" />
        <path data-part="marks" fill="none" strokeWidth=".7" opacity=".65" />
        <path data-part="top" />
        <path data-part="inset" fill="none" strokeWidth=".65" opacity=".7" />
        <text data-part="text" fill="#191b18" stroke="none" textAnchor="middle" dominantBaseline="central" className="font-mono font-semibold select-none">.NET</text>
      </g>
    </>
  )
}

export default function LayerStage() {
  const [active, setActive] = useState<SectionId | null>(null)
  const [revealed, setRevealed] = useState(false)
  const [compact, setCompact] = useState(false)
  const [ready, setReady] = useState(false)
  const [hovered, setHovered] = useState(-1)
  const [project, setProject] = useState<Project | null>(null)
  const [tab, setTab] = useState<AboutTab>('story')

  const stage = useRef<HTMLDivElement>(null)
  const slot = useRef<HTMLDivElement>(null)
  const engine = useRef<ReturnType<typeof createEngine>>(null)
  engine.current ??= createEngine()
  const kick = useRef<() => void>(() => {})
  const moveFocus = useRef(false)

  /** Spin the stack and open it on a section, or close it when `id` is null. */
  const go = useCallback((id: SectionId | null, spinAgain = false) => {
    const e = engine.current!
    const next = indexOf(id)
    if (next === e.active && !spinAgain) return
    const direction = next >= e.active ? 1 : -1
    e.active = next
    e.yawFrom = e.yaw
    e.yawTo = Math.round(e.yaw / QUARTER) * QUARTER + direction * TAU
    e.openFrom = e.open
    e.openTo = id ? 1 : 0
    e.splitFrom = e.split
    e.splitTo = id ? (id === 'contact' ? 1 : 0) : e.split
    // A stack that is still closed has no visible split, so start it where it will end.
    if (id && e.open < 0.01) e.splitFrom = e.splitTo
    e.spinning = true
    e.start = performance.now()
    e.revealed = false
    e.swayTo = 0
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) e.start -= SPIN_MS
    setActive(id)
    setRevealed(false)
    setProject(null)
    if (id) window.scrollTo({ top: 0 })
    kick.current()
  }, [])

  // The URL hash is the source of truth, so links, Back and shared URLs all work.
  useEffect(() => {
    const sync = () => {
      const alias = aliases[hashName()]
      if (alias?.tab) setTab(alias.tab)
      go(fromHash())
    }
    sync()
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [go])

  const close = useCallback(() => {
    const e = engine.current!
    const label = stage.current?.querySelector<HTMLElement>(`[data-label="${e.active}"]`)
    if (window.location.hash) window.location.hash = ''
    label?.focus({ preventScroll: true })
  }, [])

  useEffect(() => {
    if (!active) return
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key !== 'Escape') return
      if (project) setProject(null)
      else close()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [active, project, close])

  // Once the details appear, move focus there if the visitor asked for them.
  useEffect(() => {
    if (!revealed || !active || !moveFocus.current) return
    moveFocus.current = false
    // Wait until the panel is actually visible; hidden elements cannot take focus.
    const timer = setTimeout(() => document.getElementById(`panel-${active}`)?.focus({ preventScroll: true }), 60)
    return () => clearTimeout(timer)
  }, [revealed, active])

  useLayoutEffect(() => {
    const root = stage.current!
    const e = engine.current!
    const parts = (g: Element) =>
      Object.fromEntries([...g.querySelectorAll('[data-part]')].map(p => [p.getAttribute('data-part')!, p])) as Record<string, SVGElement>
    const solids = [...root.querySelectorAll('[data-solid]')].map(g => ({
      g: g as SVGGElement,
      kind: g.getAttribute('data-solid')!,
      front: !!g.closest('[data-layer="front"]'),
      p: parts(g),
    }))
    const shadow = root.querySelector('[data-cube-shadow]')!
    const frame = root.querySelector<SVGGElement>('[data-frame]')!
    const labels = [...root.querySelectorAll<HTMLElement>('[data-label]')]
    const leaders = [...root.querySelectorAll<SVGGElement>('[data-leader]')]
    const panels = [...root.querySelectorAll<HTMLElement>('[data-panel]')]

    const paint = (p: Record<string, SVGElement>, shape: Prism, colors: { top: [number, number, number]; left: [number, number, number]; right: [number, number, number] }) => {
      p.top.setAttribute('d', shape.top)
      p.top.setAttribute('fill', mixColor(colors.top, colors.top, 0))
      p.inset.setAttribute('d', shape.inset)
      for (const i of [0, 1]) {
        const side = shape.sides[i]
        p[`side${i}`].setAttribute('d', side?.d ?? '')
        if (side) p[`side${i}`].setAttribute('fill', mixColor(colors.left, colors.right, side.light))
        const hatch = p[`hatch${i}`]
        if (hatch) {
          hatch.setAttribute('d', side?.d ?? '')
          hatch.setAttribute('opacity', side ? (1 - side.light).toFixed(2) : '0')
        }
      }
    }

    const draw = () => {
      const { width } = e.stage
      if (!width) return
      const narrow = isCompact(width)
      const rest = closedPose(e.slot, e.labelWidths)
      const one = openPose(e.stage, 1, e.panelHeight, e.labelWidths)
      const two = openPose(e.stage, 2, e.panelHeight, e.labelWidths)
      const pose = mixPose(rest, mixPose(one, two, e.split), e.open)
      const yaw = e.yaw + e.sway * (1 - e.open)
      const { signal } = palette

      const slabs = pose.slabs.map((y, i) => {
        // Opened squares stay put on hover so they never slide over the panel.
        const lifted = y - e.lift[i + 1] * 7 * (1 - e.open)
        return prism(pose.cx, lifted, pose.radius, pose.thickness, pose.tilt, yaw, { inset: 180 / 195, grid: i === 0 ? 8 : 0 })
      })
      const cubeTop = pose.cube.base - pose.cube.height - e.lift[0] * 7 * (1 - e.open)
      const cube = prism(pose.cx, cubeTop, pose.cube.radius, pose.cube.height, pose.tilt, yaw, { inset: 46 / 57, marks: true })

      for (const { g, kind, front, p } of solids) {
        if (kind === 'cube') {
          paint(p, cube, signal)
          p.marks.setAttribute('d', cube.marks)
          p.text.setAttribute('x', pose.cx.toFixed(2))
          p.text.setAttribute('y', cubeTop.toFixed(2))
          p.text.setAttribute('font-size', (pose.cube.radius * 0.263).toFixed(2))
          // Seen edge-on there is no room on the top face for the wordmark.
          p.text.setAttribute('opacity', clamp(1 - e.open * 2).toFixed(2))
          continue
        }
        const i = Number(kind) - 1
        if (i === 1) g.style.display = front === e.split > 0.5 ? '' : 'none'
        const shape = slabs[i]
        const base = i === 0 ? palette.slabTop : palette.slab
        const heat = e.heat[i + 1]
        paint(p, shape, {
          top: mixRgb(base.top, signal.top, heat),
          left: mixRgb(base.left, signal.left, heat),
          right: mixRgb(base.right, signal.right, heat),
        })
        p.band.setAttribute('d', shape.band)
        p.grid.setAttribute('d', shape.grid)
      }
      shadow.setAttribute('d', prism(pose.cx, lerp(pose.slabs[0] - 10 * e.slot.scale, pose.slabs[0], e.open), pose.cube.radius * 1.3, 0, pose.tilt, yaw, { inset: 1 }).top)

      frame.setAttribute('transform', `translate(${e.slot.x} ${e.slot.y}) scale(${e.slot.scale})`)
      frame.setAttribute('opacity', clamp(1 - e.open * 1.6).toFixed(3))

      pose.labels.forEach((l, i) => {
        labels[i].style.width = `${(l.right - l.left).toFixed(2)}px`
        labels[i].style.transform = `translate(${l.left.toFixed(2)}px, ${l.y.toFixed(2)}px) translateY(-100%)`

        const isLeft = i === 1 || i === 2
        const shape = i === 0 ? cube : slabs[i - 1]
        const corner = isLeft ? shape.leftmost : shape.rightmost
        const a: Pt = [corner[0], corner[1] + (i === 0 ? 0.12 * pose.cube.height : 0.5 * pose.thickness)]
        const y = l.y
        let route: Pt[]
        if (i === 0) {
          const bend = Math.max(a[0] + 4, l.left - Math.abs(a[1] - y) * 0.8)
          route = [a, [bend, a[1]], [Math.max(l.left, bend), y], [l.right, y]]
        } else {
          const inward = isLeft ? 1 : -1
          const outer = isLeft ? l.left : l.right
          const inner = isLeft ? l.right : l.left
          const x = outer // run down the outside of the label, never through its text
          const cut = Math.min(16, Math.abs(y - a[1]))
          route = [a, [x + inward * cut, a[1]], [x, a[1] + Math.sign(y - a[1]) * cut], [x, y]]
          leaders[i].children[2].setAttribute('d', Math.abs(y - a[1]) < 1 ? '' : `M${outer} ${y}L${inner} ${y}`)
        }
        leaders[i].children[0].setAttribute('d', `M${route.map(p => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`).join('L')}`)
        leaders[i].children[1].setAttribute('cx', a[0].toFixed(2))
        leaders[i].children[1].setAttribute('cy', a[1].toFixed(2))
        leaders[i].setAttribute('opacity', narrow ? clamp(1 - e.open * 2).toFixed(2) : '1')
      })

      const target = e.active === 3 ? two : one
      for (const panel of panels) {
        if (Number(panel.dataset.panel) !== e.active) continue
        panel.style.top = `${target.panelTop.toFixed(1)}px`
        panel.style.maxHeight = `${target.panelMax.toFixed(1)}px`
      }
    }

    const tick = (now: number) => {
      const dt = Math.min(64, now - e.last || 16)
      e.last = now
      let busy = false

      if (e.spinning) {
        const t = clamp((now - e.start) / SPIN_MS)
        e.yaw = lerp(e.yawFrom, e.yawTo, easeInOut(t))
        const settle = clamp(t / 0.75)
        // Already open: the squares close partway and part again around the new details.
        const dip = e.openTo ? 0.55 * e.openFrom * Math.sin(Math.PI * settle) ** 2 : 0
        e.open = clamp(lerp(e.openFrom, e.openTo, easeInOut(settle)) - dip)
        e.split = lerp(e.splitFrom, e.splitTo, easeInOut(settle))
        if (!e.revealed && t >= REVEAL_AT) {
          e.revealed = true
          setRevealed(true)
        }
        if (t >= 1) {
          e.spinning = false
          e.yaw = e.yawTo % TAU
        }
        busy = true
      }

      const follow = (from: number, to: number, ms: number, epsilon: number) => {
        if (Math.abs(to - from) < epsilon) return to
        busy = true
        return lerp(from, to, 1 - Math.exp(-dt / ms))
      }
      for (let i = 0; i < 4; i++) {
        e.heat[i] = follow(e.heat[i], e.active === i ? 1 : 0, 260, 0.004)
        e.lift[i] = follow(e.lift[i], e.hover === i ? 1 : 0, 90, 0.004)
      }
      e.sway = follow(e.sway, e.swayTo, 220, 0.0005)
      e.panelHeight = follow(e.panelHeight, e.panelHeightTo, 130, 0.4)

      draw()
      e.frame = busy ? requestAnimationFrame(tick) : 0
    }
    kick.current = () => {
      if (e.frame) return
      e.last = performance.now()
      e.frame = requestAnimationFrame(tick)
    }

    const measure = () => {
      const box = root.getBoundingClientRect()
      const s = slot.current!.getBoundingClientRect()
      e.stage = { width: box.width, height: Math.max(420, window.innerHeight - (box.top + window.scrollY)) }
      e.slot = { x: s.left - box.left, y: s.top - box.top, scale: s.width / 600 }
      e.labelWidths = labels.map(l => l.querySelector<HTMLElement>('[data-measure]')!.offsetWidth)
      root.style.setProperty('--open-height', `${e.stage.height}px`)
      const content = panels.find(p => Number(p.dataset.panel) === e.active)
      if (content) {
        const body = content.querySelector<HTMLElement>('[data-body]')!
        e.panelHeightTo = body.offsetHeight + (content.offsetHeight - content.querySelector<HTMLElement>('[data-scroll]')!.offsetHeight)
      }
      setCompact(isCompact(box.width))
      // While idle, repaint before the browser does so resizing never shows a stale frame.
      if (!e.frame) draw()
      kick.current()
    }

    const observer = new ResizeObserver(measure)
    observer.observe(root)
    observer.observe(slot.current!)
    labels.forEach(l => observer.observe(l.querySelector('[data-measure]')!))
    panels.forEach(p => observer.observe(p.querySelector('[data-body]')!))
    window.addEventListener('resize', measure)
    measure()
    setReady(true)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', measure)
      cancelAnimationFrame(e.frame)
      e.frame = 0
    }
  }, [])

  // Each section has its own content height, so size the gap for the new one.
  useLayoutEffect(() => {
    if (!active) return
    document.querySelector(`#panel-${active} [data-scroll]`)?.scrollTo(0, 0)
    window.dispatchEvent(new Event('resize'))
  }, [active])

  const hover = (i: number) => {
    engine.current!.hover = i
    setHovered(i)
    kick.current()
  }

  const choose = (i: number) => {
    const { id } = sections[i]
    moveFocus.current = true
    // Same link twice does not change the hash, but should still spin.
    if (fromHash() === id) go(id, true)
    else window.location.hash = id
  }

  const hitProps = {
    onClick: (ev: React.MouseEvent) => {
      const hit = (ev.target as Element).closest('[data-hit]')
      if (hit) choose(Number(hit.getAttribute('data-hit')))
    },
    onPointerOver: (ev: React.PointerEvent) => {
      const hit = (ev.target as Element).closest('[data-hit]')
      if (hit && ev.pointerType === 'mouse') hover(Number(hit.getAttribute('data-hit')))
    },
    onPointerOut: () => hover(-1),
  }

  const onPointerMove = (ev: React.PointerEvent) => {
    const e = engine.current!
    if (ev.pointerType !== 'mouse' || e.active >= 0 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const box = stage.current!.getBoundingClientRect()
    e.swayTo = clamp((ev.clientX - box.left - e.slot.x - 300 * e.slot.scale) / box.width, -0.5, 0.5) * 0.5
    kick.current()
  }

  // Links inside the panels should move focus along with the spin.
  const onLinkClick = (ev: React.MouseEvent) => {
    if ((ev.target as Element).closest('a[href^="#"]')) moveFocus.current = true
  }

  const isOpen = active !== null
  const svg = 'pointer-events-none absolute inset-0 size-full overflow-hidden'

  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip print:hidden" onClickCapture={onLinkClick}>
      <header className="border-b border-line">
        <div className="mx-auto flex min-h-[76px] w-full max-w-[1312px] items-center justify-between gap-5 px-5 sm:px-9 lg:px-14">
          <a href="#" className="inline-flex min-h-11 items-center gap-3 font-bold tracking-tight" aria-label={`${person.name}, back to start`}>
            <span className="grid size-9 shrink-0 place-items-center bg-signal">{person.initials}</span>
            <span className="text-lg max-[400px]:hidden">{person.first}<span className="text-quiet">.</span>{person.last}</span>
          </a>
          <a href="#contact" className="inline-flex min-h-11 shrink-0 items-center gap-2 border border-ink px-3 text-sm font-bold transition-colors duration-200 hover:bg-ink hover:text-paper sm:px-4">
            Get in touch <Icon name="diagonal" size={15} />
          </a>
        </div>
      </header>

      <main
        ref={stage}
        onPointerMove={onPointerMove}
        onPointerLeave={() => { engine.current!.swayTo = 0; kick.current() }}
        className="relative flex-1 overflow-hidden"
        style={isOpen ? { height: 'var(--open-height)', flex: 'none' } : undefined}
      >
        <svg data-layer="back" className={svg} aria-hidden="true" style={{ opacity: ready ? 1 : 0 }} {...hitProps}>
          <defs>
            <pattern id="dots" width="15" height="15" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="#aeafa1" /></pattern>
            <pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M-1 1 1-1M0 6 6 0m-1 7 2-2" stroke="#34362e" strokeOpacity=".25" strokeWidth=".7" /></pattern>
          </defs>
          <g data-frame="" fill="none" stroke="#a4a697">
            <path fill="url(#dots)" stroke="none" opacity=".68" d="M17 25h566v417H17z" />
            <path d="M15 44V25h19m531 0h19v19M15 423v19h19m531 0h19v-19" />
            <path strokeDasharray="4 6" d="M300 32v402M53 279l247 129 247-129M53 279v-21m494 21v-21" />
            <path d="m42 279 20 0m-10-10v20m485-10h20m-10-10v20M290 407h20m-10-10v20" />
          </g>
          <g className="pointer-events-auto"><SlabShape index={3} /><SlabShape index={2} /></g>
        </svg>

        <section
          className="hero-copy relative mx-auto grid w-full max-w-[1312px] items-center gap-6 px-5 pt-9 pb-8 sm:px-9 lg:min-h-[calc(100dvh-77px)] lg:grid-cols-[0.97fr_1.03fr] lg:gap-2 lg:px-14 lg:py-8"
          data-away={isOpen || !(revealed || active === null)}
          inert={isOpen}
        >
          <div>
            <p className="mono mb-6 flex items-center gap-3 text-quiet uppercase"><span className="size-2.5 shrink-0 bg-signal" />{hero.badge}</p>
            <h1 className="text-[clamp(2.75rem,5.6vw,5.1rem)] leading-[0.98] font-bold tracking-[-0.07em]">
              {hero.greeting}<br /> <span className="relative inline-block after:absolute after:inset-x-[3%] after:-bottom-1 after:h-[5px] after:bg-signal sm:after:h-[7px]">Shankhadev</span>
            </h1>
            <p className="mt-7 max-w-[500px] text-lg leading-relaxed text-quiet">{hero.lead}</p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a className={primary} href="#works">See my work <Icon name="arrow" /></a>
              <a className={secondary} href="#contact">Get in touch <Icon name="diagonal" size={15} /></a>
            </div>
          </div>
          {/* Reserves the space the drawing occupies at rest. */}
          <div className="pointer-events-none mx-auto w-full max-w-[600px]">
            <div ref={slot} className="aspect-[600/490] sm:aspect-[600/468]" />
            <p className="mono flex justify-between gap-4 border-t border-line px-1 pt-3 text-quiet uppercase"><span>Fig 01. / Pick a layer</span><span className="hidden sm:inline">Isometric view</span></p>
          </div>
        </section>

        {sections.map((s, i) => {
          const shown = active === s.id && revealed
          return (
            <section
              key={s.id}
              id={`panel-${s.id}`}
              data-panel={i}
              data-shown={shown}
              inert={!shown}
              tabIndex={-1}
              aria-label={s.label}
              className="panel absolute inset-x-3 mx-auto flex max-w-[880px] flex-col border border-stroke bg-card pt-6 focus:outline-none sm:inset-x-8 min-[1200px]:inset-x-[210px]"
            >
              <div data-scroll="" tabIndex={shown ? 0 : -1} role="group" aria-label={`${s.label} details`} className="min-h-0 overflow-y-auto overscroll-contain outline-offset-[-4px]">
                <div data-body="" className="px-5 pt-3 pb-7 sm:px-8 sm:pb-8 short:pt-1 short:pb-5">
                  <div className="mb-4 flex items-center justify-between gap-3 short:mb-1">
                    <p className="mono flex items-center gap-3 text-quiet uppercase"><span className="bg-signal px-1.5 py-0.5 text-ink">{s.number}</span>{s.label}</p>
                    <button type="button" onClick={close} aria-label={`Close ${s.label}`} className="grid size-11 shrink-0 cursor-pointer place-items-center border border-line transition-colors duration-200 hover:border-ink hover:bg-signal"><Icon name="close" /></button>
                  </div>
                  {s.id === 'home' && <HomePanel />}
                  {s.id === 'works' && <WorksPanel project={project} onSelect={setProject} />}
                  {s.id === 'about' && <AboutPanel tab={tab} onTab={setTab} />}
                  {s.id === 'contact' && <ContactPanel />}
                </div>
              </div>
            </section>
          )
        })}

        <svg data-layer="front" className={svg} aria-hidden="true" style={{ opacity: ready ? 1 : 0 }} {...hitProps}>
          <g className="pointer-events-auto"><SlabShape index={2} /><SlabShape index={1} /><CubeShape /></g>
          {sections.map((s, i) => (
            <g key={s.id} data-leader={i} fill="none" stroke={hovered === i || active === s.id ? '#191b18' : '#55584e'} strokeWidth={hovered === i || active === s.id ? 1.75 : 1}>
              <path />
              <circle r="3" fill={i === 0 || active === s.id ? '#ff643c' : '#f7f6ef'} />
              <path />
            </g>
          ))}
        </svg>

        <nav aria-label="Main navigation" style={{ opacity: ready ? 1 : 0 }}>
          {sections.map((s, i) => {
            const current = active === s.id
            const tab = compact && isOpen
            return (
              <a
                key={s.id}
                href={`#${s.id}`}
                data-label={i}
                aria-current={current ? 'true' : undefined}
                onClick={ev => { if (!ev.metaKey && !ev.ctrlKey && !ev.shiftKey) { ev.preventDefault(); choose(i) } }}
                onPointerEnter={ev => ev.pointerType === 'mouse' && hover(i)}
                onPointerLeave={() => hover(-1)}
                className={`mono absolute top-0 left-0 flex min-h-11 items-end pb-1.5 whitespace-nowrap uppercase ${tab ? `items-center justify-center pb-0 ${current ? 'bg-signal' : ''}` : i === 1 || i === 2 ? 'justify-start' : 'justify-end'}`}
              >
                <span data-measure="" aria-hidden="true" className="invisible absolute px-1">{s.number} / {s.label}</span>
                <span className={tab ? '' : 'px-1'}>
                  {!tab && <span aria-hidden="true"><span className={current ? 'bg-signal' : ''}>{s.number}</span> / </span>}
                  <span className={current || hovered === i ? 'font-semibold' : ''}>{s.label}</span>
                </span>
              </a>
            )
          })}
        </nav>
      </main>
    </div>
  )
}
