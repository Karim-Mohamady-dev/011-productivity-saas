import { useEffect, useRef, useState } from 'react'
import { en, ar } from './i18n.ts'
import {
  ArrowRight,
  ArrowUp,
  CalendarBlank,
  Check,
  CheckCircle,
  Globe,
  Kanban,
  List,
  Plus,
  Users,
  X,
} from '@phosphor-icons/react'

type Dict = typeof en
type Lang = 'en' | 'ar'

const SLUG = '011-productivity-saas'
const BRAND = 'Flowboard'
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

type Task = { title: string; owner: string; avatar: string; due: string; tag: string; status: string; progress?: number }
type Column = { name: string; count: number }
type WeekItem = { day: string; title: string; owner: string; avatar: string }
type Tier = { name: string; desc: string; priceMonthly: string; priceYearly: string; period: string; features: string[]; cta: string }

/* ---------- Scroll reveal ---------- */
function Reveal({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            el.classList.add('is-visible')
            io.disconnect()
          }
        })
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <div ref={ref} className={`reveal ${className}`}>
      {children}
    </div>
  )
}

function TagWord({ word }: { word: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.classList.add('is-on')
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            el.classList.add('is-on')
            io.disconnect()
          }
        })
      },
      { threshold: 0.5 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <span ref={ref} className="tagline-word">
      {word}{' '}
    </span>
  )
}

function Avatar({ src, alt, size = 28 }: { src: string; alt: string; size?: number }) {
  return (
    <img
      src={`/photos/${src}`}
      alt={alt}
      width={size}
      height={size}
      loading="lazy"
      className="rounded-full object-cover ring-2 ring-white"
      style={{ width: size, height: size }}
    />
  )
}

function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <span className="grid h-8 w-8 place-items-center rounded-[9px] bg-ink text-white" aria-hidden="true">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <rect x="1" y="1" width="6" height="6" rx="1.6" fill="currentColor" />
          <rect x="9" y="1" width="6" height="6" rx="1.6" fill="currentColor" opacity="0.55" />
          <rect x="1" y="9" width="6" height="6" rx="1.6" fill="currentColor" opacity="0.55" />
          <rect x="9" y="9" width="6" height="6" rx="1.6" fill="currentColor" />
        </svg>
      </span>
      <span className="text-[17px] font-semibold tracking-[-0.02em]">{BRAND}</span>
    </span>
  )
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => {
    try {
      return (localStorage.getItem(`lang-${SLUG}`) as Lang) || 'en'
    } catch {
      return 'en'
    }
  })
  const t: Dict = (lang === 'ar' ? ar : en) as unknown as Dict
  const rtl = lang === 'ar'

  const [menuOpen, setMenuOpen] = useState(false)
  const [faqOpen, setFaqOpen] = useState<number | null>(0)
  const [yearly, setYearly] = useState(false)
  const [boardTab, setBoardTab] = useState(0)
  const [email, setEmail] = useState('')
  const [emailError, setEmailError] = useState('')
  const [emailDone, setEmailDone] = useState(false)
  const [emailBusy, setEmailBusy] = useState(false)
  const [cookie, setCookie] = useState<string | null>(() => {
    try {
      return localStorage.getItem(`cookie-${SLUG}`)
    } catch {
      return null
    }
  })
  const [legal, setLegal] = useState<'privacy' | 'terms' | null>(null)

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = rtl ? 'rtl' : 'ltr'
    document.title = t.meta.title
    try {
      localStorage.setItem(`lang-${SLUG}`, lang)
    } catch {
      /* storage unavailable */
    }
  }, [lang, rtl, t.meta.title])

  const navLinks = [
    { href: '#product', label: t.nav.product },
    { href: '#how', label: t.nav.how },
    { href: '#pricing', label: t.nav.pricing },
    { href: '#faq', label: t.nav.faq },
  ]

  const submitEmail = (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim()) {
      setEmailError(t.form.errorRequired)
      return
    }
    if (!EMAIL_RE.test(email.trim())) {
      setEmailError(t.form.errorEmail)
      return
    }
    setEmailError('')
    setEmailBusy(true)
    window.setTimeout(() => {
      setEmailBusy(false)
      setEmailDone(true)
    }, 600)
  }

  const setCookieChoice = (v: string) => {
    try {
      localStorage.setItem(`cookie-${SLUG}`, v)
    } catch {
      /* storage unavailable */
    }
    setCookie(v)
  }

  const tasks = t.board.tasks as unknown as Task[]
  const columns = t.board.columns as unknown as Column[]
  const week = t.board.week as unknown as WeekItem[]
  const tiers = t.pricing.tiers as unknown as Tier[]
  const statusOrder = ['planned', 'progress', 'review', 'shipped']
  const taglineWords = t.tagline.split(' ')

  return (
    <div className="min-h-screen bg-paper text-ink">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        {t.nav.skip}
      </a>

      {/* ---------- Header ---------- */}
      <header className="sticky top-0 z-40 border-b border-line/80 bg-paper/85 backdrop-blur-xl">
        <div className="mx-auto flex h-[68px] max-w-[1180px] items-center justify-between gap-6 px-5 sm:px-6">
          <a href="#top" aria-label={BRAND} className="shrink-0">
            <Logo />
          </a>

          <nav aria-label="Main" className="hidden items-center gap-7 md:flex">
            {navLinks.map((l) => (
              <a key={l.href} href={l.href} className="text-[14.5px] font-medium text-mute transition-colors duration-200 hover:text-ink">
                {l.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <div className="flex items-center rounded-full border border-line bg-white p-0.5" role="group" aria-label="Language">
              <Globe size={14} className="mx-1.5 text-mute" aria-hidden="true" />
              <button
                type="button"
                onClick={() => setLang('en')}
                aria-pressed={lang === 'en'}
                className={`rounded-full px-2.5 py-1 text-[12px] font-semibold transition-colors duration-200 ${lang === 'en' ? 'bg-ink text-white' : 'text-mute hover:text-ink'}`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang('ar')}
                aria-pressed={lang === 'ar'}
                className={`rounded-full px-2.5 py-1 text-[12px] font-semibold transition-colors duration-200 ${lang === 'ar' ? 'bg-ink text-white' : 'text-mute hover:text-ink'}`}
              >
                ع
              </button>
            </div>
            <span className="hidden sm:block">
              <a href="#trial" className="btn btn-primary !px-4 !py-2 text-[13.5px]">
                {t.nav.cta}
              </a>
            </span>
            <button
              type="button"
              className="grid h-9 w-9 place-items-center rounded-lg border border-line bg-white md:hidden"
              aria-expanded={menuOpen}
              aria-label={menuOpen ? t.nav.close : t.nav.menu}
              onClick={() => setMenuOpen((v) => !v)}
            >
              {menuOpen ? <X size={18} aria-hidden="true" /> : <List size={18} aria-hidden="true" />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="border-t border-line bg-paper md:hidden">
            <nav aria-label="Mobile" className="mx-auto flex max-w-[1180px] flex-col gap-1 px-5 py-3">
              {navLinks.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-[15px] font-medium text-ink hover:bg-white"
                >
                  {l.label}
                </a>
              ))}
              <a href="#trial" onClick={() => setMenuOpen(false)} className="btn btn-primary mt-2 w-full">
                {t.nav.cta}
              </a>
            </nav>
          </div>
        )}
      </header>

      <main id="main">
        {/* ---------- Hero ---------- */}
        <section id="top" className="px-5 pt-14 pb-16 sm:px-6 sm:pt-20 sm:pb-24">
          <div className="mx-auto grid max-w-[1180px] items-center gap-12 lg:grid-cols-[1.02fr_0.98fr] lg:gap-16">
            <div>
              <Reveal>
                <p className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1.5 text-[12.5px] font-medium text-mute">
                  <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
                  {t.hero.badge}
                </p>
                <h1 className="h-display mt-6 max-w-[15ch]">{t.hero.title}</h1>
                <p className="lead mt-6 max-w-[46ch]">{t.hero.subtitle}</p>
              </Reveal>

              <Reveal className="mt-8">
                <form onSubmit={submitEmail} noValidate className="flex max-w-[440px] flex-col gap-2 sm:flex-row">
                  <label htmlFor="trial-email" className="sr-only">
                    {t.form.label}
                  </label>
                  <input
                    id="trial-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value)
                      setEmailError('')
                    }}
                    placeholder={t.form.placeholder}
                    aria-invalid={emailError !== ''}
                    aria-describedby={emailError ? 'trial-error' : undefined}
                    className="min-w-0 flex-1 rounded-xl border border-line bg-white px-3.5 py-2.5 text-[15px] text-ink placeholder:text-mute/70 focus:border-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-ink/20"
                  />
                  <button type="submit" disabled={emailBusy} className="btn btn-accent shrink-0 disabled:opacity-60">
                    {emailBusy ? '…' : t.hero.cta}
                    <ArrowRight size={16} weight="bold" aria-hidden="true" />
                  </button>
                </form>
                {emailError && (
                  <p id="trial-error" role="alert" className="mt-2 text-[13px] font-medium text-[#9d2f2f]">
                    {emailError}
                  </p>
                )}
                {emailDone && (
                  <p role="status" className="mt-2 flex items-center gap-2 text-[13px] font-medium text-accent">
                    <CheckCircle size={16} aria-hidden="true" /> {t.form.success}
                  </p>
                )}
                <p className="mt-3 text-[13px] text-mute">{t.hero.proof}</p>
                <div className="mt-7 flex items-center gap-3">
                  <div className="flex -space-x-2 rtl:space-x-reverse">
                    <Avatar src="avatar-1.jpg" alt="" size={30} />
                    <Avatar src="avatar-2.jpg" alt="" size={30} />
                    <Avatar src="avatar-3.jpg" alt="" size={30} />
                    <Avatar src="avatar-4.jpg" alt="" size={30} />
                  </div>
                  <p className="text-[13px] text-mute">{t.hero.trust}</p>
                </div>
              </Reveal>
            </div>

            <Reveal className="relative">
              <div className="relative overflow-hidden rounded-[26px] border border-line shadow-lift">
                <img
                  src="/photos/hero-team.jpg"
                  alt={t.hero.photoAlt}
                  className="h-[420px] w-full object-cover sm:h-[500px] lg:h-[560px]"
                />
                <span className="absolute end-4 top-4 rounded-full bg-white/95 px-2.5 py-1 text-[11.5px] font-semibold text-ink shadow-sm backdrop-blur">
                  {t.board.label}
                </span>
                <div className="absolute inset-x-4 bottom-4 rounded-2xl border border-line bg-white/97 p-3.5 shadow-soft backdrop-blur sm:inset-x-5 sm:bottom-5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-accent">
                      {tasks[0].tag}
                    </span>
                    <span className="flex items-center gap-1 text-[11.5px] text-mute">
                      <CalendarBlank size={13} aria-hidden="true" />
                      {tasks[0].due}
                    </span>
                  </div>
                  <p className="mt-2 text-[15px] font-semibold leading-snug">{tasks[0].title}</p>
                  <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-line">
                    <div className="h-full rounded-full bg-accent" style={{ width: `${tasks[0].progress ?? 0}%` }} />
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="flex items-center gap-2">
                      <Avatar src={tasks[0].avatar} alt="" size={22} />
                      <span className="text-[12px] font-medium">{tasks[0].owner}</span>
                    </span>
                    <span className="text-[11.5px] text-mute">
                      {t.board.statusLabels.progress} · {tasks[0].progress}%
                    </span>
                  </div>
                </div>
              </div>
              <p className="mt-4 text-[12.5px] text-mute">{t.hero.photoCaption}</p>
            </Reveal>
          </div>
        </section>

        {/* ---------- Logos ---------- */}
        <section className="border-y border-line bg-white/50 py-8">
          <div className="mx-auto flex max-w-[1180px] flex-col items-center gap-5 px-5 sm:px-6 lg:flex-row lg:justify-between">
            <p className="text-[12px] font-medium uppercase tracking-[0.14em] text-mute rtl:tracking-normal">{t.logos.label}</p>
            <ul className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
              {(t.logos.items as unknown as string[]).map((name) => (
                <li key={name} className="text-[15px] font-semibold tracking-[-0.01em] text-ink/45">
                  {name}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ---------- Problem ---------- */}
        <section className="px-5 py-20 sm:px-6 sm:py-28">
          <div className="mx-auto grid max-w-[1180px] gap-12 lg:grid-cols-2 lg:gap-20">
            <Reveal>
              <p className="eyebrow">{t.problem.eyebrow}</p>
              <h2 className="h-section mt-4 max-w-[18ch]">{t.problem.title}</h2>
              <p className="lead mt-5 max-w-[42ch]">{t.problem.text}</p>
              <div className="mt-8 overflow-hidden rounded-[22px] border border-line shadow-soft">
                <img
                  src="/photos/story-meeting.jpg"
                  alt={t.problem.photoAlt}
                  loading="lazy"
                  className="h-[280px] w-full object-cover sm:h-[320px]"
                />
              </div>
            </Reveal>

            <Reveal className="flex flex-col justify-center">
              <ol className="divide-y divide-line border-y border-line">
                {(t.problem.items as unknown as { title: string; text: string }[]).map((item, i) => (
                  <li key={item.title} className="flex gap-5 py-6">
                    <span className="mt-1 text-[12px] font-semibold tabular-nums text-accent">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <div>
                      <h3 className="text-[17px] font-semibold tracking-[-0.01em]">{item.title}</h3>
                      <p className="mt-1.5 text-[15px] leading-relaxed text-mute">{item.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </Reveal>
          </div>
        </section>

        {/* ---------- Product board ---------- */}
        <section id="product" className="scroll-mt-20 px-5 pb-20 sm:px-6 sm:pb-28">
          <div className="mx-auto max-w-[1180px]">
            <Reveal className="max-w-[52ch]">
              <p className="eyebrow">{t.boardSection.eyebrow}</p>
              <h2 className="h-section mt-4">{t.boardSection.title}</h2>
              <p className="lead mt-4">{t.boardSection.text}</p>
            </Reveal>

            <Reveal className="mt-10">
              <div className="overflow-hidden rounded-[24px] border border-line bg-white shadow-lift">
                {/* window chrome */}
                <div className="flex items-center justify-between gap-4 border-b border-line px-4 py-3 sm:px-5">
                  <div className="flex items-center gap-3">
                    <span className="flex gap-1.5" aria-hidden="true">
                      <span className="h-2.5 w-2.5 rounded-full bg-line" />
                      <span className="h-2.5 w-2.5 rounded-full bg-line" />
                      <span className="h-2.5 w-2.5 rounded-full bg-line" />
                    </span>
                    <div className="flex items-center gap-2">
                      <Kanban size={16} className="text-accent" aria-hidden="true" />
                      <p className="text-[14px] font-semibold">{t.board.project}</p>
                      <span className="hidden text-[12px] text-mute sm:inline">{t.board.meta}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="hidden -space-x-1.5 rtl:space-x-reverse sm:flex">
                      <Avatar src="avatar-1.jpg" alt="" size={24} />
                      <Avatar src="avatar-2.jpg" alt="" size={24} />
                      <Avatar src="avatar-3.jpg" alt="" size={24} />
                      <Avatar src="avatar-4.jpg" alt="" size={24} />
                    </div>
                    <span className="rounded-full bg-accent-soft px-2.5 py-1 text-[11px] font-semibold text-accent">{t.misc.demo}</span>
                  </div>
                </div>

                {/* tabs */}
                <div className="flex items-center gap-1 border-b border-line px-4 pt-3 sm:px-5" role="tablist" aria-label={t.board.project}>
                  {(t.board.tabs as unknown as string[]).map((label, i) => (
                    <button
                      key={label}
                      type="button"
                      role="tab"
                      aria-selected={boardTab === i}
                      onClick={() => setBoardTab(i)}
                      className={`-mb-px rounded-t-lg border-b-2 px-3 py-2 text-[13px] font-semibold transition-colors duration-200 ${
                        boardTab === i ? 'border-ink text-ink' : 'border-transparent text-mute hover:text-ink'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {/* board */}
                {boardTab === 0 ? (
                  <div className="grid grid-cols-1 gap-3 bg-paper/60 p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-4">
                    {columns.map((col, ci) => {
                      const colTasks = tasks.filter((task) => task.status === statusOrder[ci])
                      return (
                        <div key={col.name} className="rounded-xl bg-white/70 p-2.5">
                          <div className="mb-2 flex items-center justify-between px-1">
                            <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-mute rtl:tracking-normal">{col.name}</p>
                            <span className="rounded-full bg-line/70 px-1.5 py-0.5 text-[11px] font-semibold text-mute">{col.count}</span>
                          </div>
                          <ul className="flex flex-col gap-2">
                            {colTasks.map((task) => (
                              <li key={task.title} className="rounded-xl border border-line bg-white p-3 shadow-[0_1px_2px_rgba(20,22,15,0.04)]">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.06em] text-accent">
                                    {task.tag}
                                  </span>
                                  <span className="text-[10.5px] text-mute">{task.due}</span>
                                </div>
                                <p className="mt-2 text-[13.5px] font-medium leading-snug">{task.title}</p>
                                {typeof task.progress === 'number' && (
                                  <div className="mt-2.5 h-1 w-full overflow-hidden rounded-full bg-line">
                                    <div className="h-full rounded-full bg-accent" style={{ width: `${task.progress}%` }} />
                                  </div>
                                )}
                                <div className="mt-2.5 flex items-center gap-2">
                                  <Avatar src={task.avatar} alt="" size={20} />
                                  <span className="text-[11.5px] text-mute">{task.owner}</span>
                                </div>
                              </li>
                            ))}
                            {col.count > colTasks.length && (
                              <li className="rounded-lg border border-dashed border-line px-3 py-2 text-[11.5px] font-medium text-mute">
                                + {col.count - colTasks.length} {t.board.more}
                              </li>
                            )}
                          </ul>
                        </div>
                      )
                    })}
                  </div>
                ) : (
                  <ul className="divide-y divide-line bg-paper/60">
                    {week.map((item) => (
                      <li key={item.day} className="flex items-center gap-4 px-4 py-3.5 sm:px-5">
                        <span className="w-[86px] shrink-0 text-[12px] font-semibold uppercase tracking-[0.06em] text-mute rtl:tracking-normal">
                          {item.day}
                        </span>
                        <p className="flex-1 text-[14px] font-medium">{item.title}</p>
                        <span className="flex items-center gap-2">
                          <Avatar src={item.avatar} alt="" size={22} />
                          <span className="hidden text-[12px] text-mute sm:inline">{item.owner}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-4 py-2.5 sm:px-5">
                  <p className="text-[11.5px] text-mute">{t.board.updated}</p>
                  <p className="text-[11.5px] text-mute">
                    {t.misc.sample} · {t.board.meta}
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ---------- Benefits (bento) ---------- */}
        <section id="features" className="scroll-mt-20 px-5 py-20 sm:px-6 sm:py-28">
          <div className="mx-auto max-w-[1180px]">
            <Reveal className="max-w-[46ch]">
              <p className="eyebrow">{t.benefits.eyebrow}</p>
              <h2 className="h-section mt-4">{t.benefits.title}</h2>
              <p className="lead mt-4">{t.benefits.subtitle}</p>
            </Reveal>

            <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {(t.benefits.items as unknown as { title: string; text: string }[]).map((item, i) => {
                if (i === 2) {
                  return (
                    <div key={item.title} className="flex flex-col gap-4 lg:row-span-2">
                      <Reveal className="h-full">
                        <article className="card flex h-full flex-col overflow-hidden">
                          <img
                            src="/photos/product-desk.jpg"
                            alt={t.boardSection.photoAlt}
                            loading="lazy"
                            className="min-h-[240px] w-full flex-1 object-cover"
                          />
                          <div className="flex flex-1 flex-col p-6">
                            <h3 className="h-card">{item.title}</h3>
                            <p className="body-text mt-2">{item.text}</p>
                          </div>
                        </article>
                      </Reveal>
                    </div>
                  )
                }
                return (
                  <Reveal key={item.title}>
                    <article className="card h-full p-6 transition-shadow duration-300 hover:shadow-soft">
                      <span className="grid h-9 w-9 place-items-center rounded-lg bg-accent-soft text-accent" aria-hidden="true">
                        {i === 0 ? <Users size={18} /> : i === 1 ? <CalendarBlank size={18} /> : <Kanban size={18} />}
                      </span>
                      <h3 className="h-card mt-4">{item.title}</h3>
                      <p className="body-text mt-2">{item.text}</p>
                    </article>
                  </Reveal>
                )
              })}
            </div>
          </div>
        </section>

        {/* ---------- Ink band: tagline + stats ---------- */}
        <section className="bg-ink px-5 py-20 text-white sm:px-6 sm:py-24">
          <div className="mx-auto max-w-[1180px]">
            <Reveal>
              <p className="max-w-[24ch] text-[clamp(1.8rem,3.2vw,2.9rem)] font-semibold leading-[1.12] tracking-[-0.03em]">
                {taglineWords.map((w, i) => (
                  <TagWord key={`${w}-${i}`} word={w} />
                ))}
              </p>
            </Reveal>
            <div className="mt-14 grid gap-10 border-t border-white/15 pt-10 sm:grid-cols-3">
              {(t.stats.items as unknown as { value: string; label: string }[]).map((s) => (
                <Reveal key={s.label}>
                  <p className="stat-value" dir="ltr">
                    {s.value}
                  </p>
                  <p className="mt-2 max-w-[22ch] text-[14px] leading-relaxed text-white/60">{s.label}</p>
                </Reveal>
              ))}
            </div>
            <p className="mt-8 text-[11.5px] text-white/40">{t.stats.note}</p>
          </div>
        </section>

        {/* ---------- Steps ---------- */}
        <section id="how" className="scroll-mt-20 px-5 py-20 sm:px-6 sm:py-28">
          <div className="mx-auto max-w-[1180px]">
            <Reveal className="max-w-[46ch]">
              <p className="eyebrow">{t.steps.eyebrow}</p>
              <h2 className="h-section mt-4">{t.steps.title}</h2>
              <p className="lead mt-4">{t.steps.subtitle}</p>
            </Reveal>

            <ol className="mt-10 grid gap-5 md:grid-cols-3">
              {(t.steps.items as unknown as { title: string; text: string; photo: string; alt: string }[]).map((step, i) => (
                <Reveal key={step.title}>
                  <li className="card flex h-full flex-col overflow-hidden">
                    <img src={`/photos/${step.photo}`} alt={step.alt} loading="lazy" className="h-[200px] w-full object-cover" />
                    <div className="flex flex-1 flex-col p-6">
                      <span className="text-[11.5px] font-semibold uppercase tracking-[0.14em] text-accent rtl:tracking-normal">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <h3 className="h-card mt-2">{step.title}</h3>
                      <p className="body-text mt-2">{step.text}</p>
                    </div>
                  </li>
                </Reveal>
              ))}
            </ol>
          </div>
        </section>

        {/* ---------- Testimonials ---------- */}
        <section className="px-5 pb-20 sm:px-6 sm:pb-28">
          <div className="mx-auto max-w-[1180px]">
            <Reveal className="max-w-[46ch]">
              <p className="eyebrow">{t.social.eyebrow}</p>
              <h2 className="h-section mt-4">{t.social.title}</h2>
              <p className="lead mt-4">{t.social.subtitle}</p>
            </Reveal>

            <div className="mt-10 grid gap-4 md:grid-cols-2">
              {(t.social.items as unknown as { quote: string; name: string; role: string; avatar: string }[]).map((item) => (
                <Reveal key={item.name}>
                  <figure className="card flex h-full flex-col justify-between p-7">
                    <blockquote className="text-[17px] leading-[1.55] tracking-[-0.01em]">“{item.quote}”</blockquote>
                    <figcaption className="mt-6 flex items-center gap-3 border-t border-line pt-5">
                      <Avatar src={item.avatar} alt="" size={38} />
                      <div>
                        <p className="text-[14px] font-semibold">{item.name}</p>
                        <p className="text-[12.5px] text-mute">{item.role}</p>
                      </div>
                    </figcaption>
                  </figure>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- Pricing ---------- */}
        <section id="pricing" className="scroll-mt-20 border-t border-line bg-white/50 px-5 py-20 sm:px-6 sm:py-28">
          <div className="mx-auto max-w-[1180px]">
            <Reveal className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-[46ch]">
                <p className="eyebrow">{t.pricing.eyebrow}</p>
                <h2 className="h-section mt-4">{t.pricing.title}</h2>
                <p className="lead mt-4">{t.pricing.subtitle}</p>
              </div>
              <div className="inline-flex items-center rounded-full border border-line bg-white p-1" role="group" aria-label="Billing period">
                <button
                  type="button"
                  onClick={() => setYearly(false)}
                  aria-pressed={!yearly}
                  className={`rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition-colors duration-200 ${!yearly ? 'bg-ink text-white' : 'text-mute hover:text-ink'}`}
                >
                  {t.pricing.monthly}
                </button>
                <button
                  type="button"
                  onClick={() => setYearly(true)}
                  aria-pressed={yearly}
                  className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition-colors duration-200 ${yearly ? 'bg-ink text-white' : 'text-mute hover:text-ink'}`}
                >
                  {t.pricing.yearly}
                  <span className={`rounded-full px-1.5 py-0.5 text-[10.5px] font-semibold ${yearly ? 'bg-lime text-ink' : 'bg-accent-soft text-accent'}`}>
                    {t.pricing.yearlyNote}
                  </span>
                </button>
              </div>
            </Reveal>

            <div className="mt-10 grid gap-4 md:grid-cols-3">
              {tiers.map((tier, i) => {
                const featured = i === 1
                return (
                  <Reveal key={tier.name}>
                    <article
                      className={`flex h-full flex-col rounded-[20px] border p-7 ${
                        featured ? 'border-ink bg-ink text-white shadow-lift' : 'border-line bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-[15px] font-semibold uppercase tracking-[0.08em] rtl:tracking-normal">{tier.name}</h3>
                        {featured && (
                          <span className="rounded-full bg-lime px-2.5 py-1 text-[11px] font-semibold text-ink">{t.pricing.popular}</span>
                        )}
                      </div>
                      <p className={`mt-3 text-[14px] leading-relaxed ${featured ? 'text-white/60' : 'text-mute'}`}>{tier.desc}</p>
                      <p className="mt-6 flex items-baseline gap-1.5">
                        <span className="text-[2.4rem] font-semibold leading-none tracking-[-0.04em]">
                          {yearly ? tier.priceYearly : tier.priceMonthly}
                        </span>
                        <span className={`text-[12.5px] ${featured ? 'text-white/50' : 'text-mute'}`}>{tier.period}</span>
                      </p>
                      <ul className={`mt-6 flex-1 space-y-2.5 border-t pt-5 ${featured ? 'border-white/15' : 'border-line'}`}>
                        {tier.features.map((f) => (
                          <li key={f} className="flex items-start gap-2.5">
                            <Check size={15} weight="bold" className={`mt-1 shrink-0 ${featured ? 'text-lime' : 'text-accent'}`} aria-hidden="true" />
                            <span className={`text-[14px] leading-snug ${featured ? 'text-white/85' : 'text-ink/85'}`}>{f}</span>
                          </li>
                        ))}
                      </ul>
                      <a
                        href="#trial"
                        className={`btn mt-7 w-full ${featured ? 'bg-white text-ink hover:bg-white/90' : 'btn-ghost'}`}
                      >
                        {tier.cta}
                      </a>
                    </article>
                  </Reveal>
                )
              })}
            </div>
            <p className="mt-6 text-[12.5px] text-mute">{t.pricing.note}</p>
          </div>
        </section>

        {/* ---------- FAQ ---------- */}
        <section id="faq" className="scroll-mt-20 px-5 py-20 sm:px-6 sm:py-28">
          <div className="mx-auto grid max-w-[1180px] gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
            <Reveal>
              <p className="eyebrow">{t.faq.eyebrow}</p>
              <h2 className="h-section mt-4">{t.faq.title}</h2>
            </Reveal>
            <Reveal>
              <div className="divide-y divide-line border-y border-line">
                {(t.faq.items as unknown as { q: string; a: string }[]).map((item, i) => {
                  const open = faqOpen === i
                  return (
                    <div key={item.q}>
                      <h3>
                        <button
                          type="button"
                          aria-expanded={open}
                          aria-controls={`faq-panel-${i}`}
                          onClick={() => setFaqOpen(open ? null : i)}
                          className="flex w-full items-center justify-between gap-5 py-4 text-start"
                        >
                          <span className="text-[15.5px] font-medium tracking-[-0.01em]">{item.q}</span>
                          <Plus
                            size={16}
                            weight="bold"
                            aria-hidden="true"
                            className={`shrink-0 text-mute transition-transform duration-300 ${open ? 'rotate-45' : ''}`}
                          />
                        </button>
                      </h3>
                      {open && (
                        <p id={`faq-panel-${i}`} className="pb-5 pe-8 text-[14.5px] leading-relaxed text-mute">
                          {item.a}
                        </p>
                      )}
                    </div>
                  )
                })}
              </div>
            </Reveal>
          </div>
        </section>

        {/* ---------- Final CTA ---------- */}
        <section id="trial" className="scroll-mt-20 px-5 pb-20 sm:px-6 sm:pb-28">
          <div className="mx-auto max-w-[1180px]">
            <Reveal>
              <div className="relative overflow-hidden rounded-[26px]">
                <img src="/photos/cta-team.jpg" alt={t.final.photoAlt} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0c130f]/90 via-[#0c130f]/70 to-[#0c130f]/35" aria-hidden="true" />
                <div className="relative px-6 py-16 text-center text-white sm:px-12 sm:py-20">
                  <h2 className="h-section mx-auto max-w-[22ch] text-white">{t.final.title}</h2>
                  <p className="mx-auto mt-4 max-w-[46ch] text-[16px] leading-relaxed text-white/70">{t.final.text}</p>
                  <div className="mx-auto mt-8 max-w-[440px]">
                    <a href="#top" className="btn bg-white text-ink hover:bg-white/90">
                      {t.final.cta}
                      <ArrowRight size={16} weight="bold" aria-hidden="true" />
                    </a>
                  </div>
                  <p className="mt-4 text-[12.5px] text-white/55">{t.final.note}</p>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      {/* ---------- Footer ---------- */}
      <footer className="border-t border-line px-5 py-14 sm:px-6">
        <div className="mx-auto max-w-[1180px]">
          <div className="flex flex-col gap-10 md:flex-row md:justify-between">
            <div className="max-w-[34ch]">
              <Logo />
              <p className="mt-4 text-[14px] leading-relaxed text-mute">{t.footer.tagline}</p>
            </div>
            <div className="flex gap-16">
              <div>
                <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-mute rtl:tracking-normal">{t.footer.product}</p>
                <ul className="mt-4 space-y-2.5">
                  {navLinks.map((l) => (
                    <li key={l.href}>
                      <a href={l.href} className="text-[14px] text-ink/70 transition-colors duration-200 hover:text-ink">
                        {l.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-mute rtl:tracking-normal">{t.footer.company}</p>
                <ul className="mt-4 space-y-2.5">
                  <li>
                    <button type="button" onClick={() => setLegal('privacy')} className="text-[14px] text-ink/70 transition-colors duration-200 hover:text-ink">
                      {t.footer.privacy}
                    </button>
                  </li>
                  <li>
                    <button type="button" onClick={() => setLegal('terms')} className="text-[14px] text-ink/70 transition-colors duration-200 hover:text-ink">
                      {t.footer.terms}
                    </button>
                  </li>
                </ul>
              </div>
            </div>
          </div>
          <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
            <p className="text-[12.5px] text-mute">
              © 2026 {BRAND}. {t.footer.rights}
            </p>
            <a href="#top" className="flex items-center gap-1.5 text-[12.5px] text-mute transition-colors duration-200 hover:text-ink">
              <ArrowUp size={14} aria-hidden="true" /> {t.misc.backTop}
            </a>
          </div>
        </div>
      </footer>

      {/* ---------- Cookie banner ---------- */}
      {cookie === null && (
        <div
          role="dialog"
          aria-label="Cookie consent"
          className="fixed inset-x-4 bottom-4 z-50 mx-auto flex max-w-[560px] flex-col gap-3 rounded-2xl border border-line bg-white p-4 shadow-lift sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="text-[13px] leading-relaxed text-mute">{t.cookie.text}</p>
          <div className="flex shrink-0 gap-2">
            <button type="button" onClick={() => setCookieChoice('accepted')} className="btn btn-primary !px-3.5 !py-1.5 text-[12.5px]">
              {t.cookie.accept}
            </button>
            <button type="button" onClick={() => setCookieChoice('declined')} className="btn btn-ghost !px-3.5 !py-1.5 text-[12.5px]">
              {t.cookie.decline}
            </button>
          </div>
        </div>
      )}

      {/* ---------- Legal dialogs ---------- */}
      {legal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={legal === 'privacy' ? t.footer.privacy : t.footer.terms}
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4"
          onClick={() => setLegal(null)}
        >
          <div className="w-full max-w-[480px] rounded-[20px] border border-line bg-white p-7 shadow-lift" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-4">
              <h2 className="h-card">{legal === 'privacy' ? t.footer.privacy : t.footer.terms}</h2>
              <button
                type="button"
                onClick={() => setLegal(null)}
                aria-label={t.nav.close}
                className="grid h-8 w-8 place-items-center rounded-lg text-mute hover:bg-paper"
              >
                <X size={16} weight="bold" aria-hidden="true" />
              </button>
            </div>
            <p className="mt-4 text-[14px] leading-relaxed text-mute">{legal === 'privacy' ? t.footer.privacyText : t.footer.termsText}</p>
            <button type="button" onClick={() => setLegal(null)} className="btn btn-primary mt-6 w-full">
              {t.nav.close}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
