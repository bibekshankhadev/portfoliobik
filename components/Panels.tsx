'use client'

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import {
  aboutTabs, categories, contact, countries, education, journey, person, projects, stack, stats, story, values, works,
  type AboutTab, type Category, type Project,
} from '@/lib/content'
import Icon from './Icon'

export const primary =
  'inline-flex min-h-12 cursor-pointer items-center justify-center gap-3 bg-signal px-5 font-bold text-ink transition-colors duration-200 hover:bg-signal-soft'
export const secondary =
  'inline-flex min-h-12 cursor-pointer items-center justify-center gap-3 border border-ink px-5 font-bold transition-colors duration-200 hover:bg-ink hover:text-paper'

const heading = 'text-3xl font-bold tracking-[-0.05em] text-balance sm:text-4xl'
const chip = 'min-h-11 cursor-pointer border px-3 text-sm font-bold transition-colors duration-200 sm:px-4'
const chipOn = 'border-ink bg-ink text-paper'
const chipOff = 'border-line hover:border-ink'

function Code({ children }: { children: ReactNode }) {
  return <span className="mono shrink-0 bg-signal px-1.5 py-0.5 text-ink">{children}</span>
}

function Tags({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {items.map(t => <li key={t} className="border border-line px-2 py-1 font-mono text-sm">{t}</li>)}
    </ul>
  )
}

export function HomePanel() {
  return (
    <>
      <div className="grid gap-6 md:grid-cols-2 md:gap-10">
        <div>
          <div className="flex items-center gap-4">
            <span aria-hidden="true" className="grid size-16 shrink-0 place-items-center bg-signal text-2xl font-bold">{person.initials}</span>
            <div>
              <h2 className="text-2xl leading-tight font-bold tracking-tight sm:text-3xl">{person.name}</h2>
              <p className="text-quiet">{person.role}</p>
            </div>
          </div>
          <p className="mt-4 font-bold">{person.company}</p>
          <div className="mt-3"><Tags items={person.skills} /></div>
          <p className="mt-4 flex items-center gap-2.5 font-bold"><span className="size-2.5 rounded-full bg-[#2f7d4f]" />{person.status}</p>
        </div>
        <dl className="grid grid-cols-2 border-t border-l border-line">
          {stats.map(s => (
            <div key={s.label} className="flex flex-col-reverse justify-end border-r border-b border-line p-3 sm:p-4">
              <dt className="text-sm text-quiet">{s.label}</dt>
              <dd className="text-4xl font-bold tracking-tight">{s.value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="mt-6 border-t border-line pt-5">
        <div className="flex flex-wrap items-baseline gap-x-4">
          <h3 className="text-xl font-bold tracking-tight">{countries.title}</h3>
          <p className="text-quiet">{countries.body}</p>
        </div>
        <ul className="mt-4 grid gap-4 md:grid-cols-3">
          {countries.items.map(c => (
            <li key={c.code}>
              <p className="flex items-center gap-2.5 font-bold"><Code>{c.code}</Code>{c.name}</p>
              <p className="mt-1.5 text-sm leading-relaxed text-quiet">{c.detail}</p>
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}

export function WorksPanel({ project, onSelect }: { project: Project | null; onSelect: (p: Project | null) => void }) {
  const [filter, setFilter] = useState<Category | 'All'>('All')
  const back = useRef<HTMLButtonElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const last = useRef<string | null>(null)

  // Keep keyboard focus in place when swapping between the list and one project.
  useEffect(() => {
    if (project) {
      last.current = project.id
      back.current?.closest('[data-scroll]')?.scrollTo(0, 0)
      back.current?.focus({ preventScroll: true })
    } else if (last.current) {
      list.current?.querySelector<HTMLElement>(`[data-id="${last.current}"]`)?.focus()
      last.current = null
    }
  }, [project])

  if (project) {
    return (
      <article>
        <button ref={back} type="button" onClick={() => onSelect(null)} className="-mt-2 inline-flex min-h-11 cursor-pointer items-center gap-2 font-bold hover:underline hover:underline-offset-4">
          <Icon name="back" /> All systems
        </button>
        <div className="mt-3 grid gap-6 md:grid-cols-2 md:gap-12">
          <div>
            <p className="mono flex items-center gap-3 text-quiet uppercase"><Code>{project.country}</Code>{project.label}</p>
            <h2 className={`${heading} mt-3`}>{project.name}</h2>
            <p className="mt-2 text-quiet">{project.client}</p>
            <p className="mt-4 text-lg leading-relaxed">{project.description}</p>
          </div>
          <div>
            <h3 className="mb-3 text-xl font-bold">Built with</h3>
            <Tags items={project.tags} />
            <dl className="mt-6 border-t border-line">
              {[['Team', project.team], ['Role', project.role], ['Type', project.category]].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 border-b border-line py-2.5"><dt className="text-quiet">{k}</dt><dd className="font-bold">{v}</dd></div>
              ))}
            </dl>
          </div>
        </div>
      </article>
    )
  }

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div>
          <h2 className={heading}>{works.title}</h2>
          <p className="mt-1 text-quiet">{works.body}</p>
        </div>
        <div role="group" aria-label="Filter systems" className="flex flex-wrap gap-2">
          {(['All', ...categories] as const).map(c => (
            <button key={c} type="button" aria-pressed={filter === c} onClick={() => setFilter(c)} className={`${chip} ${filter === c ? chipOn : chipOff}`}>{c}</button>
          ))}
        </div>
      </div>
      {/* Two fixed rows on wide screens, so filtering rarely resizes the gap. */}
      <ul ref={list} className="mt-5 grid gap-3 md:grid-cols-2 lg:grid-cols-3 lg:grid-rows-[repeat(2,minmax(9.75rem,auto))] short:mt-4 short:grid-rows-[repeat(2,minmax(8.75rem,auto))]">
        {projects.filter(p => filter === 'All' || p.category === filter).map(p => (
          <li key={p.id} className="flex">
            <button type="button" data-id={p.id} onClick={() => onSelect(p)} className="group flex w-full cursor-pointer flex-col border border-line bg-paper p-4 text-left transition-colors duration-200 hover:border-ink short:p-3">
              <span className="flex w-full items-start justify-between gap-3 text-sm text-quiet">{p.label}<Code>{p.country}</Code></span>
              <span className="mt-1 flex w-full items-start justify-between gap-3 text-xl leading-tight font-bold tracking-tight group-hover:underline group-hover:decoration-signal group-hover:underline-offset-4">{p.name}<span className="mt-1 shrink-0"><Icon name="diagonal" size={16} /></span></span>
              <span className="mt-1.5 text-sm text-quiet">{p.client}</span>
            </button>
          </li>
        ))}
      </ul>
    </>
  )
}

const aboutContent: Record<AboutTab, ReactNode> = {
  story: (
    <div className="grid gap-6 md:grid-cols-2 md:gap-10">
      <div>
        <h2 className={heading}>{story.title}</h2>
        <blockquote className="mt-5 border-l-4 border-signal pl-4 leading-relaxed italic">{story.quote}</blockquote>
      </div>
      <div className="space-y-4 leading-relaxed text-quiet">
        {story.body.map(p => <p key={p}>{p}</p>)}
        <p className="font-bold text-ink">{story.closing}</p>
      </div>
    </div>
  ),
  journey: (
    <>
      <h2 className={heading}>{journey.title}</h2>
      <p className="mt-1 text-quiet">{journey.body}</p>
      <ol className="mt-4">
        {journey.items.map((j, i) => {
          const now = i === journey.items.length - 1
          return (
            <li key={j.year} className="grid grid-cols-[3.25rem_1fr] gap-x-6 sm:grid-cols-[4rem_1fr]">
              <span className="mono pt-0.5 font-semibold">{j.year}</span>
              <div className={`relative border-l pl-6 ${now ? 'border-transparent' : 'border-stroke/40 pb-3.5'}`}>
                <span aria-hidden="true" className={`absolute top-1.5 -left-[6.5px] size-3 border border-stroke ${now ? 'bg-signal' : 'bg-card'}`} />
                <h3 className="leading-snug font-bold">{j.title}</h3>
                <p className="text-sm leading-relaxed text-quiet">{j.detail}</p>
              </div>
            </li>
          )
        })}
      </ol>
    </>
  ),
  values: (
    <>
      <h2 className={heading}>{values.title}</h2>
      <ul className="mt-5 grid gap-x-8 gap-y-5 md:grid-cols-3">
        {values.items.map(v => (
          <li key={v.title} className="border-t border-stroke pt-3">
            <h3 className="font-bold">{v.title}</h3>
            <p className="mt-1 text-sm leading-relaxed text-quiet">{v.detail}</p>
          </li>
        ))}
      </ul>
    </>
  ),
  stack: (
    <>
      <h2 className={heading}>{stack.title}</h2>
      <ul className="mt-5 grid grid-cols-2 gap-2 md:grid-cols-4">
        {stack.items.map(([code, name]) => (
          <li key={name} className="flex items-center gap-2.5 border border-line bg-paper p-2 text-sm font-bold">
            <span aria-hidden="true" className="grid h-8 w-10 shrink-0 place-items-center bg-signal font-mono text-xs font-semibold">{code}</span>{name}
          </li>
        ))}
      </ul>
    </>
  ),
  education: (
    <div className="grid gap-5 md:grid-cols-[1fr_1.6fr] md:gap-10">
      <h2 className={heading}>{education.title}</h2>
      <div className="leading-relaxed">
        <h3 className="text-xl font-bold">{education.degree}</h3>
        <p className="mt-2">{education.school}</p>
        <p>{education.university}</p>
        <p className="mono mt-2 text-quiet">{education.years}</p>
        <p className="mt-5 border-t border-line pt-4 text-quiet">{education.project}</p>
      </div>
    </div>
  ),
}

export function AboutPanel({ tab, onTab }: { tab: AboutTab; onTab: (t: AboutTab) => void }) {
  const onKeyDown = (ev: KeyboardEvent<HTMLDivElement>) => {
    const i = aboutTabs.findIndex(t => t.id === tab)
    const n = aboutTabs.length
    const next = { ArrowRight: (i + 1) % n, ArrowLeft: (i + n - 1) % n, Home: 0, End: n - 1 }[ev.key]
    if (next === undefined) return
    ev.preventDefault()
    onTab(aboutTabs[next].id)
    ev.currentTarget.querySelectorAll('button')[next].focus()
  }

  return (
    <>
      <div role="tablist" aria-label="About Bikesh" onKeyDown={onKeyDown} className="mb-5 flex flex-wrap gap-2 lg:relative lg:-mt-[60px] lg:mr-14 lg:ml-36 short:-mt-12 short:mb-4">
        {aboutTabs.map(t => (
          <button key={t.id} id={`tab-${t.id}`} type="button" role="tab" aria-selected={tab === t.id} aria-controls={`tabpanel-${t.id}`} tabIndex={tab === t.id ? 0 : -1} onClick={() => onTab(t.id)} className={`${chip} ${tab === t.id ? chipOn : chipOff}`}>{t.label}</button>
        ))}
      </div>
      {/* On wide screens the tabs share one grid cell, so the gap keeps a steady height. */}
      <div className="grid">
        {aboutTabs.map(t => (
          <div key={t.id} id={`tabpanel-${t.id}`} role="tabpanel" aria-labelledby={`tab-${t.id}`} inert={tab !== t.id} className={`[grid-area:1/1] ${tab === t.id ? '' : 'invisible max-md:hidden'}`}>
            {aboutContent[t.id]}
          </div>
        ))}
      </div>
    </>
  )
}

export function ContactPanel() {
  const [note, setNote] = useState('')
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(person.email)
      setNote('Email copied')
    } catch {
      setNote('Couldn’t copy. Select the address above instead.')
    }
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setNote(''), 2500)
  }

  const row = 'flex flex-wrap items-center justify-between gap-x-4 border-b border-line py-1'
  const link = 'inline-flex min-h-11 items-center font-bold underline decoration-line decoration-2 underline-offset-4 transition-colors duration-200 hover:decoration-signal'

  return (
    <>
      <div className="grid gap-6 md:grid-cols-2 md:gap-10">
        <div>
          <h2 className={heading}>{contact.title}</h2>
          <p className="mt-3 text-lg leading-relaxed text-quiet">{contact.body}</p>
        </div>
        <div>
          <dl className="border-t border-line">
            <div className={row}><dt className="text-quiet">Email</dt><dd><a className={link} href={`mailto:${person.email}`}>{person.email}</a></dd></div>
            <div className={row}><dt className="text-quiet">Phone</dt><dd><a className={link} href={person.phoneHref}>{person.phone}</a></dd></div>
            <div className={row}><dt className="text-quiet">Location</dt><dd className="inline-flex min-h-11 items-center font-bold">{person.location}</dd></div>
          </dl>
          <div className="mt-5 flex flex-wrap gap-3">
            <button type="button" onClick={copy} className={primary}><Icon name="mail" /> Copy email</button>
            <button type="button" onClick={() => window.print()} className={secondary}>Save as PDF</button>
          </div>
          <p role="status" className="mt-2 min-h-6 text-sm font-bold">{note}</p>
        </div>
      </div>
      <p className="mt-2 flex flex-wrap justify-between gap-x-4 border-t border-line pt-3 text-sm text-quiet">
        <span suppressHydrationWarning>© {new Date().getFullYear()} {person.name}</span>
        <a href={person.url} className="hover:underline">{person.site}</a>
      </p>
    </>
  )
}
