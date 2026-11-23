'use client';

/**
 * BBA Insight Detail — dynamic
 * One template for Interview · Podcast · Report · Event · Blog · Press.
 * Route: /insights/[id]  →  useParams().id
 */

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Inter_Tight } from 'next/font/google';
import NewsletterMotif from '../../component/NewsletterMotif';
import './detail.css';

const display = Inter_Tight({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
});

const LOGO_URL =
  'https://bbafrica.sbs/wp-content/uploads/2026/04/BBA-Logo-White.svg';

type ResourceType = 'Interview' | 'Podcast' | 'Report' | 'Event' | 'Blog' | 'Press';

interface Person {
  name: string;
  role?: string;
  initials: string;
}

interface Section {
  heading: string;
  body: string;
}

interface RelatedItem {
  id: string;
  type: ResourceType;
  title: string;
  meta: string;
  date: string;
  cover: string;
  href: string;
}

interface InsightDetail {
  id: string;
  type: ResourceType;
  title: string;
  excerpt: string;
  meta: string;
  date: string;
  published?: string;
  cover: string;
  author?: string;
  location?: string;
  tags?: string[];
  primaryCta?: { label: string; href: string };
  duration?: string;
  episode?: string;
  pages?: string;
  venue?: string;
  eventDate?: string;
  source?: string;
  speakers?: Person[];
  lead?: string;
  sections?: Section[];
  takeaways?: string[];
  chapters?: { title: string; time?: string }[];
  findings?: string[];
  agenda?: { time?: string; item: string }[];
  relatedIds?: string[];
}

/* ------------------------------------------------------------------ */
/* Directory index (shared shape with list page)                       */
/* ------------------------------------------------------------------ */

const RESOURCES: {
  id: string;
  type: ResourceType;
  title: string;
  excerpt: string;
  meta: string;
  date: string;
  cover: string;
}[] = [
  {
    id: 'r1',
    type: 'Interview',
    title: 'How Lagos founders close their first institutional round',
    excerpt:
      'Three operators on what changed between their angel cheques and the term sheet that actually closed.',
    meta: '28 min read',
    date: 'Oct 2026',
    cover:
      'https://images.unsplash.com/photo-1719314073622-9399d167725b?w=1200&auto=format&fit=crop&q=60',
  },
  {
    id: 'r2',
    type: 'Podcast',
    title: 'Cheque size is a signal — not the strategy',
    excerpt: 'A partner at a Dakar-based fund on pace, conviction, and saying no early.',
    meta: 'Ep. 42 · 34 min',
    date: 'Oct 2026',
    cover: 'https://images.unsplash.com/photo-1590602847861-f357a9332bbc?w=900&q=80',
  },
  {
    id: 'r3',
    type: 'Report',
    title: 'State of African seed · H2 2026',
    excerpt: 'Cheque sizes, sectors, and where capital is actually landing this half.',
    meta: '48 pages',
    date: 'Sep 2026',
    cover: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=900&q=80',
  },
  {
    id: 'r4',
    type: 'Event',
    title: 'BB Africa Capital Night · Nairobi',
    excerpt: 'Founders and investors, one room, no pitch theatre.',
    meta: 'Nov 14 · Nairobi',
    date: 'Upcoming',
    cover: 'https://images.unsplash.com/photo-1511578314322-379afb476865?w=900&q=80',
  },
  {
    id: 'r5',
    type: 'Blog',
    title: 'Hiring your first ten in a multi-city team',
    excerpt: 'What breaks first when the second office opens — and what to protect.',
    meta: '12 min read',
    date: 'Sep 2026',
    cover:
      'https://images.unsplash.com/photo-1739298061709-cfc57e6b620e?q=80&w=2070&auto=format&fit=crop',
  },
  {
    id: 'r6',
    type: 'Press',
    title: 'BB Africa in TechCabal: mapping the next wave',
    excerpt: 'Coverage of the directory launch and the operators behind it.',
    meta: 'TechCabal',
    date: 'Aug 2026',
    cover: 'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=900&q=80',
  },
  {
    id: 'r7',
    type: 'Interview',
    title: 'Building distribution in informal retail',
    excerpt: 'Wasoko’s operators on density, trust, and why the last mile is still the product.',
    meta: '22 min read',
    date: 'Sep 2026',
    cover: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&q=80',
  },
  {
    id: 'r8',
    type: 'Podcast',
    title: 'Why we still underwrite conviction first',
    excerpt: 'A Series A partner on term sheets, board seats, and walking away from “hot” deals.',
    meta: 'Ep. 41 · 41 min',
    date: 'Sep 2026',
    cover: 'https://images.unsplash.com/photo-1478737270239-2f02b77fc618?w=800&q=80',
  },
  {
    id: 'r9',
    type: 'Report',
    title: 'Talent density in African tech · 2026',
    excerpt: 'Where engineering talent is concentrating — and what that means for founders hiring.',
    meta: '32 pages',
    date: 'Aug 2026',
    cover: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&q=80',
  },
  {
    id: 'r10',
    type: 'Event',
    title: 'African Tech Tour · Cape Town stop',
    excerpt: 'Founders, operators and capital in one afternoon. Limited seats.',
    meta: 'Dec 3 · Cape Town',
    date: 'Upcoming',
    cover: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=80',
  },
  {
    id: 'r11',
    type: 'Blog',
    title: 'What “raising” actually signals in 2026',
    excerpt: 'A short field note on language, process, and how investors read public status.',
    meta: '8 min read',
    date: 'Oct 2026',
    cover: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800&q=80',
  },
  {
    id: 'r12',
    type: 'Press',
    title: 'How BB Africa is indexing the ecosystem',
    excerpt: 'Profile of the directory and the operators building it.',
    meta: 'TechCrunch',
    date: 'Jul 2026',
    cover: 'https://images.unsplash.com/photo-1504711434719-2267c5b0b0b0?w=800&q=80',
  },
  {
    id: 'r13',
    type: 'Interview',
    title: 'From seed to Series B without leaving the continent',
    excerpt: 'A founder’s path through local capital, regional expansion, and board composition.',
    meta: '31 min read',
    date: 'Aug 2026',
    cover: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=800&q=80',
  },
  {
    id: 'r14',
    type: 'Podcast',
    title: 'Operators only: what we track weekly',
    excerpt: 'Three operators on the metrics that actually move the business.',
    meta: 'Ep. 40 · 29 min',
    date: 'Aug 2026',
    cover: 'https://images.unsplash.com/photo-1590602847861-f357a9332bbc?w=800&q=80',
  },
  {
    id: 'r15',
    type: 'Report',
    title: 'Climate tech capital in Africa · map',
    excerpt: 'Where climate dollars are going, and which stages still look underfunded.',
    meta: '36 pages',
    date: 'Jul 2026',
    cover: 'https://images.unsplash.com/photo-1509391366360-2e959784a276?w=800&q=80',
  },
  {
    id: 'r16',
    type: 'Event',
    title: 'Founder dinner · Lagos',
    excerpt: 'Closed room. No decks. Real conversation.',
    meta: 'Nov 28 · Lagos',
    date: 'Upcoming',
    cover: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&q=80',
  },
];

/* ------------------------------------------------------------------ */
/* Rich content by id (extend as you publish)                          */
/* ------------------------------------------------------------------ */

const CONTENT: Record<string, Partial<InsightDetail>> = {
  r1: {
    published: '15 October 2026',
    author: 'BB Africa Editorial',
    location: 'Lagos',
    tags: ['Fundraising', 'Lagos', 'Seed', 'Operators'],
    duration: '28 min',
    primaryCta: { label: 'Read full interview', href: '#' },
    speakers: [
      { name: 'Tunde Adebayo', role: 'Founder, logistics startup', initials: 'TA' },
      { name: 'Chioma Okeke', role: 'Co-founder, fintech', initials: 'CO' },
      { name: 'Ibrahim Musa', role: 'Operator, marketplace', initials: 'IM' },
    ],
    lead:
      'Between the first angel cheque and a term sheet that actually closes, something shifts — in process, in language, and in who sits on the other side of the table. We sat with three Lagos operators who recently closed their first institutional rounds.',
    sections: [
      {
        heading: 'What changed after the angels',
        body: 'All three founders described the same pattern: angel capital moved on relationships and a clear problem. Institutional capital asked for evidence of distribution, unit economics that held under stress, and a narrative that survived diligence. The gap was not “more polish” — it was a different standard of proof.',
      },
      {
        heading: 'Diligence that actually mattered',
        body: 'Rather than endless data rooms, the rounds that closed fast had a short list of questions the founders could answer from operating rhythm: cohort retention, contribution margin by channel, and a clear view of the next twelve months of hiring. Founders who treated diligence as a product — not a one-off scramble — moved faster.',
      },
      {
        heading: 'Board seats and control',
        body: 'Two of the three gave a board seat; one structured observer rights with strong information rights instead. The common thread was clarity on decision rights before the term sheet was signed. Ambiguity on governance slowed every deal that later needed amendment.',
      },
      {
        heading: 'What they would do earlier',
        body: 'Start the institutional conversation before you need the capital. Build a simple monthly pack that an investor can read in ten minutes. And treat the first institutional close as the start of a relationship, not the end of a process.',
      },
    ],
    takeaways: [
      'Institutional rounds demand proof of distribution and unit economics, not just a strong story.',
      'Founders who run a light, regular operating pack close faster than those who assemble diligence under pressure.',
      'Agree decision rights and board composition before the term sheet — ambiguity costs time later.',
    ],
    relatedIds: ['r8', 'r3', 'r11'],
  },
  r2: {
    published: '8 October 2026',
    author: 'BB Africa Podcast',
    location: 'Dakar',
    tags: ['Venture', 'Seed', 'Conviction'],
    duration: '34 min',
    episode: 'Ep. 42',
    primaryCta: { label: 'Listen to episode', href: '#' },
    speakers: [{ name: 'Partner, Dakar fund', role: 'Guest', initials: 'PF' }],
    lead:
      'Cheque size gets attention. Strategy keeps companies alive. A partner at a Dakar-based fund on pace, conviction, and why saying no early is part of the job.',
    sections: [
      {
        heading: 'Pace over theatre',
        body: 'The best early conversations are short. Founders who know their numbers and their next hire close the room faster than decks that try to answer every possible question.',
      },
      {
        heading: 'Conviction is a process',
        body: 'Underwriting conviction means testing the story against real operating data — not waiting for a perfect narrative. Funds that wait for consensus often miss the window.',
      },
    ],
    chapters: [
      { title: 'Why cheque size is a lagging signal', time: '0:00' },
      { title: 'Saying no without burning the bridge', time: '12:10' },
      { title: 'What “pace” looks like in practice', time: '22:40' },
    ],
    takeaways: [
      'Cheque size follows conviction; it does not create it.',
      'Early no’s protect both sides when the fit is wrong.',
    ],
    relatedIds: ['r8', 'r14', 'r1'],
  },
  r3: {
    published: '22 September 2026',
    author: 'BB Africa Research',
    tags: ['Seed', 'Capital', 'Data'],
    pages: '48 pages',
    primaryCta: { label: 'Download report', href: '#' },
    lead:
      'A half-year snapshot of African seed: where capital concentrated, which sectors held, and how cheque sizes moved.',
    sections: [
      {
        heading: 'Where capital landed',
        body: 'Seed activity remained concentrated in a handful of markets, with fintech and commerce still taking the largest share. Climate and health saw more experiments but fewer large rounds.',
      },
      {
        heading: 'Cheque size and pace',
        body: 'Median cheques held steady in core markets; the variance between “hot” and “patient” deals widened. Founders who raised on operating proof closed faster than those still selling narrative alone.',
      },
    ],
    findings: [
      'Fintech and commerce still absorbed the majority of seed dollars in H2.',
      'Multi-market seed rounds remain rare outside a small set of funds.',
      'Diligence cycles shortened when founders shared a consistent monthly pack.',
    ],
    takeaways: [
      'Sector concentration has not loosened — plan fundraising geography deliberately.',
      'Evidence of distribution still separates closed rounds from stalled ones.',
    ],
    relatedIds: ['r9', 'r15', 'r1'],
  },
  r4: {
    published: 'Upcoming',
    author: 'BB Africa',
    location: 'Nairobi',
    venue: 'Nairobi',
    eventDate: '14 November 2026',
    tags: ['Event', 'Capital', 'Nairobi'],
    primaryCta: { label: 'Register interest', href: '#' },
    lead:
      'Founders and investors in one room. No pitch theatre — structured introductions and real conversation.',
    sections: [
      {
        heading: 'Format',
        body: 'Short context setting, then facilitated tables. No open mic. Limited seats so every conversation has room.',
      },
    ],
    agenda: [
      { time: '17:30', item: 'Arrival & context' },
      { time: '18:00', item: 'Tables open' },
      { time: '19:30', item: 'Close' },
    ],
    relatedIds: ['r10', 'r16', 'r1'],
  },
  r5: {
    published: '18 September 2026',
    author: 'BB Africa Editorial',
    tags: ['Hiring', 'Ops', 'Teams'],
    duration: '12 min',
    primaryCta: { label: 'Read article', href: '#' },
    lead:
      'The second office is where process debt shows up. What breaks first — and what to protect when you hire your first ten across cities.',
    sections: [
      {
        heading: 'What breaks first',
        body: 'Communication defaults, not talent. Without a shared weekly rhythm and clear owners, multi-city teams optimise for local speed and lose global coherence.',
      },
      {
        heading: 'What to protect',
        body: 'One source of truth for priorities, a single hiring bar, and managers who have already run remote or multi-site work. Everything else can be invented later.',
      },
    ],
    takeaways: [
      'Hire managers who have already coordinated across sites.',
      'Protect one weekly operating rhythm before you scale headcount.',
    ],
    relatedIds: ['r11', 'r1', 'r9'],
  },
  r8: {
    published: '12 September 2026',
    author: 'BB Africa Podcast',
    tags: ['Series A', 'Underwriting'],
    duration: '41 min',
    episode: 'Ep. 41',
    primaryCta: { label: 'Listen to episode', href: '#' },
    speakers: [{ name: 'Series A partner', role: 'Guest', initials: 'SA' }],
    lead:
      'A Series A partner on term sheets, board seats, and walking away from deals that look hot but do not fit the thesis.',
    sections: [
      {
        heading: 'Conviction first',
        body: 'Hot markets tempt funds to stretch. The partners who stay disciplined treat conviction as a weekly practice, not a post-hoc justification.',
      },
    ],
    chapters: [
      { title: 'What “conviction” means in a term sheet', time: '0:00' },
      { title: 'Board seats that help vs. hinder', time: '18:20' },
      { title: 'Walking away from hot deals', time: '30:05' },
    ],
    relatedIds: ['r2', 'r14', 'r3'],
  },
};

function ctaLabel(type: ResourceType): string {
  switch (type) {
    case 'Podcast':
      return 'Listen';
    case 'Report':
      return 'Download report';
    case 'Event':
      return 'Register';
    case 'Press':
      return 'Read coverage';
    case 'Blog':
      return 'Read article';
    case 'Interview':
    default:
      return 'Read story';
  }
}

function buildDetail(id: string): InsightDetail | null {
  const base = RESOURCES.find((r) => r.id === id);
  if (!base) return null;
  const extra = CONTENT[id] ?? {};
  return {
    ...base,
    ...extra,
    id: base.id,
    type: base.type,
    title: base.title,
    excerpt: base.excerpt,
    meta: base.meta,
    date: base.date,
    cover: base.cover,
    primaryCta: extra.primaryCta ?? {
      label: ctaLabel(base.type),
      href: '#',
    },
  };
}

function relatedFor(p: InsightDetail): RelatedItem[] {
  const ids = p.relatedIds?.length
    ? p.relatedIds
    : RESOURCES.filter((r) => r.id !== p.id && r.type === p.type)
        .slice(0, 3)
        .map((r) => r.id);

  const picked = ids
    .map((id) => RESOURCES.find((r) => r.id === id))
    .filter(Boolean) as typeof RESOURCES;

  // Fill to 3 from other resources if needed
  if (picked.length < 3) {
    for (const r of RESOURCES) {
      if (picked.length >= 3) break;
      if (r.id === p.id || picked.some((x) => x.id === r.id)) continue;
      picked.push(r);
    }
  }

  return picked.slice(0, 3).map((r) => ({
    id: r.id,
    type: r.type,
    title: r.title,
    meta: r.meta,
    date: r.date,
    cover: r.cover,
    href: `/insights/${r.id}`,
  }));
}

function Value({ value }: { value?: string | number | null }) {
  return <>{value ?? '—'}</>;
}

function Initials({ value, className = '' }: { value?: string; className?: string }) {
  return <div className={`ir-initials ${className}`}>{value || '—'}</div>;
}

export default function InsightDetailPage() {
  const params = useParams();
  const rawId = params?.id;
  const id = Array.isArray(rawId) ? rawId[0] : rawId ?? '';

  const p = useMemo(() => (id ? buildDetail(id) : null), [id]);
  const related = useMemo(() => (p ? relatedFor(p) : []), [p]);

  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!p) {
    return (
      <main className={`${display.variable} ir`}>
        <div className="ir-ambient" aria-hidden="true" />
        <div className="ir-shell" style={{ paddingTop: 80 }}>
          <p className="ir-eyebrow">Insights</p>
          <h1 style={{ margin: '8px 0 16px', fontSize: '1.75rem', fontWeight: 550 }}>
            Insight not found
          </h1>
          <p style={{ color: 'var(--text-2)', marginBottom: 24 }}>
            This resource does not exist or was moved.
          </p>
          <Link href="/insights" className="ir-btn ir-btn-primary">
            Back to insights
          </Link>
        </div>
      </main>
    );
  }

  const lengthLabel = p.pages || p.duration || p.meta;

  return (
    <main className={`${display.variable} ir`}>
      <div className="ir-ambient" aria-hidden="true" />

      <header className={`ir-nav ${scrolled ? 'is-scrolled' : ''}`}>
        <div className="ir-nav-inner">
          <Link href="/" className="ir-brand" aria-label="Home">
            <Image src={LOGO_URL} alt="BB Africa" width={34} height={34} priority unoptimized />
          </Link>
          <div className="ir-nav-right">
            <Link href="/insights" className="ir-back">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M19 12H5M12 19l-7-7 7-7" />
              </svg>
              Insights
            </Link>
            <span className="ir-nav-chip">{p.type}</span>
          </div>
        </div>
      </header>

      <div className="ir-shell">
        <div className="ir-crumb">
          <Link href="/">Home</Link>
          <span>/</span>
          <Link href="/insights">Insights</Link>
          <span>/</span>
          <span>{p.title}</span>
        </div>

        {/* Hero */}
        <section className="ir-hero">
          <div className="ir-hero-copy">
            <div className="ir-hero-top">
              <span className="ir-type">{p.type}</span>
              <span className="ir-hero-meta">
                {p.meta}
                <span className="ir-dot" />
                {p.date}
              </span>
            </div>

            <h1>{p.title}</h1>
            {p.excerpt && <p className="ir-excerpt">{p.excerpt}</p>}

            <div className="ir-actions">
              <a href={p.primaryCta?.href || '#'} className="ir-btn ir-btn-primary">
                {p.primaryCta?.label || ctaLabel(p.type)}
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </a>
              <Link href="/insights" className="ir-btn ir-btn-ghost">
                All insights
              </Link>
            </div>

            {p.tags && p.tags.length > 0 && (
              <div className="ir-tags">
                {p.tags.map((t) => (
                  <span className="ir-tag" key={t}>
                    {t}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="ir-hero-media">
            {p.cover && (
              <Image
                src={p.cover}
                alt=""
                fill
                priority
                sizes="(max-width: 900px) 100vw, 48vw"
                className="ir-cover"
                unoptimized
              />
            )}
            <div className="ir-hero-veil" aria-hidden="true" />
            <div className="ir-hero-badge">
              <span>{p.type}</span>
              <span>{p.meta}</span>
            </div>
          </div>
        </section>

        {/* Facts */}
        <section className="ir-facts" aria-label="Details">
          {[
            ['Type', p.type],
            ['Published', p.published || p.date],
            ['Length', lengthLabel],
            ['Author', p.author || (p.source ?? 'BB Africa')],
          ].map(([label, val]) => (
            <div key={String(label)}>
              <span>{label}</span>
              <strong>
                <Value value={val} />
              </strong>
            </div>
          ))}
        </section>

        <div className="ir-layout">
          <article className="ir-article">
            {p.lead && <p className="ir-lead">{p.lead}</p>}

            {!p.lead && !p.sections?.length && (
              <p className="ir-lead">{p.excerpt}</p>
            )}

            {p.sections?.map((s) => (
              <section key={s.heading} className="ir-block">
                <h2>{s.heading}</h2>
                <p>{s.body}</p>
              </section>
            ))}

            {/* Podcast chapters */}
            {p.chapters && p.chapters.length > 0 && (
              <section className="ir-block">
                <h2>Chapters</h2>
                <ul className="ir-list">
                  {p.chapters.map((c) => (
                    <li key={c.title}>
                      {c.time && <span className="ir-list-meta">{c.time}</span>}
                      <span>{c.title}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Report findings */}
            {p.findings && p.findings.length > 0 && (
              <section className="ir-block">
                <h2>Key findings</h2>
                <ul className="ir-list">
                  {p.findings.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
              </section>
            )}

            {/* Event agenda */}
            {p.agenda && p.agenda.length > 0 && (
              <section className="ir-block">
                <h2>Agenda</h2>
                <ul className="ir-list">
                  {p.agenda.map((a) => (
                    <li key={a.item}>
                      {a.time && <span className="ir-list-meta">{a.time}</span>}
                      <span>{a.item}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {p.takeaways && p.takeaways.length > 0 && (
              <section className="ir-takeaways">
                <p className="ir-eyebrow">Key takeaways</p>
                <ul>
                  {p.takeaways.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </section>
            )}
          </article>

          <aside className="ir-side">
            {p.speakers && p.speakers.length > 0 && (
              <div className="ir-side-card">
                <p className="ir-eyebrow">{p.type === 'Podcast' ? 'Guest' : 'Voices'}</p>
                <div className="ir-people">
                  {p.speakers.map((person) => (
                    <div className="ir-person" key={person.name}>
                      <Initials value={person.initials} />
                      <div>
                        <strong>{person.name}</strong>
                        {person.role && <span>{person.role}</span>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="ir-side-card">
              <p className="ir-eyebrow">Details</p>
              <dl className="ir-dl">
                <div>
                  <dt>Type</dt>
                  <dd>{p.type}</dd>
                </div>
                <div>
                  <dt>Date</dt>
                  <dd>{p.published || p.date}</dd>
                </div>
                {(p.location || p.venue) && (
                  <div>
                    <dt>Location</dt>
                    <dd>{p.venue || p.location}</dd>
                  </div>
                )}
                {p.eventDate && (
                  <div>
                    <dt>When</dt>
                    <dd>{p.eventDate}</dd>
                  </div>
                )}
                {p.author && (
                  <div>
                    <dt>By</dt>
                    <dd>{p.author}</dd>
                  </div>
                )}
                {p.episode && (
                  <div>
                    <dt>Episode</dt>
                    <dd>{p.episode}</dd>
                  </div>
                )}
                {(p.duration || p.pages) && (
                  <div>
                    <dt>{p.pages ? 'Pages' : 'Duration'}</dt>
                    <dd>{p.pages || p.duration}</dd>
                  </div>
                )}
                {p.source && (
                  <div>
                    <dt>Source</dt>
                    <dd>{p.source}</dd>
                  </div>
                )}
              </dl>
            </div>

            <div className="ir-side-card ir-side-cta">
              <p className="ir-eyebrow">Resource centre</p>
              <p className="ir-side-note">More interviews, reports, and field notes from across the ecosystem.</p>
              <Link href="/insights" className="ir-btn ir-btn-ghost ir-btn-block">
                Browse all insights
              </Link>
            </div>
          </aside>
        </div>

        {related.length > 0 && (
          <section className="ir-related">
            <div className="ir-section-head">
              <div>
                <p className="ir-eyebrow">Continue</p>
                <h2>Related</h2>
              </div>
              <Link href="/insights" className="ir-more">
                All insights →
              </Link>
            </div>
            <div className="ir-related-grid">
              {related.map((r) => (
                <Link key={r.id} href={r.href} className="ir-related-card">
                  <div className="ir-related-media">
                    <Image src={r.cover} alt="" fill sizes="(max-width:700px) 100vw, 33vw" unoptimized />
                    <span className="ir-type ir-type-sm">{r.type}</span>
                  </div>
                  <div className="ir-related-body">
                    <div className="ir-related-meta">
                      <span>{r.meta}</span>
                      <span className="ir-dot" />
                      <span>{r.date}</span>
                    </div>
                    <h3>{r.title}</h3>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        <section className="ir-cta">
          <NewsletterMotif className="ir-cta-motif" />
          <div className="ir-cta-copy">
            <p className="ir-eyebrow">Directory</p>
            <h2>Explore the ecosystem</h2>
            <p>Startups, founders, and investors across African tech.</p>
          </div>
          <div className="ir-cta-actions">
            <Link href="/startups" className="ir-btn ir-btn-primary">
              Startups
            </Link>
            <Link href="/founders" className="ir-btn ir-btn-ghost">
              Founders
            </Link>
            <Link href="/investors" className="ir-btn ir-btn-ghost">
              Investors
            </Link>
          </div>
        </section>

        <footer className="ir-footer">
          <Link href="/" className="ir-footer-brand">
            <Image src={LOGO_URL} alt="" width={26} height={26} unoptimized />
            Business Bee Africa
          </Link>
          <span>African startups, founders, and investors.</span>
          <Link href="/insights">Back to insights →</Link>
        </footer>
      </div>
    </main>
  );
}
