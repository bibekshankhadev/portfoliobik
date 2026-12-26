import {
  contact, countries, education, hero, journey, person, projects, stack, stats, story, values,
} from '@/lib/content'

const h2 = 'mt-6 mb-2 border-b border-stroke pb-1 text-lg font-bold break-after-avoid'

/** Plain document used by "Save as PDF". Hidden on screen, the only thing shown in print. */
export default function PrintResume() {
  return (
    <div className="hidden text-[11pt] leading-snug print:block">
      <h1 className="text-3xl font-bold tracking-tight">{person.name}</h1>
      <p className="font-bold">{person.role}, {person.company}</p>
      <p>{person.email} · {person.phone} · {person.location} · {person.site}</p>
      <p>{hero.badge} · {person.status}</p>
      <p className="mt-3">{hero.lead}</p>
      <p className="mt-2 font-bold">{stats.map(s => `${s.value} ${s.label}`).join(' · ')}</p>

      <h2 className={h2}>{story.title}</h2>
      {story.body.map(p => <p key={p} className="mb-2">{p}</p>)}
      <blockquote className="mb-2 border-l-4 border-signal pl-3 italic">{story.quote}</blockquote>
      <p>{story.closing}</p>

      <h2 className={h2}>Production systems</h2>
      {projects.map(p => (
        <article key={p.id} className="mb-3 break-inside-avoid">
          <h3 className="font-bold">{p.name} ({p.label}, {p.country})</h3>
          <p>{p.client}</p>
          <p>{p.description}</p>
          <p>{p.tags.join(', ')} · Team: {p.team} · Role: {p.role}</p>
        </article>
      ))}

      <h2 className={h2}>{journey.title}</h2>
      {journey.items.map(j => (
        <p key={j.year} className="mb-2 break-inside-avoid"><b>{j.year}: {j.title}.</b> {j.detail}</p>
      ))}

      <h2 className={h2}>{education.title}</h2>
      <p><b>{education.degree}</b>, {education.school} · {education.university} · {education.years}</p>
      <p>{education.project}</p>

      <h2 className={h2}>{stack.title}</h2>
      <p>{stack.items.map(([, name]) => name).join(', ')}</p>

      <h2 className={h2}>{countries.title}</h2>
      {countries.items.map(c => <p key={c.code}><b>{c.name}:</b> {c.detail}</p>)}

      <h2 className={h2}>{values.title}</h2>
      {values.items.map(v => <p key={v.title} className="mb-1 break-inside-avoid"><b>{v.title}.</b> {v.detail}</p>)}

      <h2 className={h2}>{contact.title}</h2>
      <p>{contact.body}</p>
    </div>
  )
}
