import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  GraduationCap,
  Layers3,
  LoaderCircle,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Wifi,
  WifiOff,
} from 'lucide-react'
import { fetchLiveMoodleData, MOODLE_URL, SUPPORT_EMAIL } from './services/moodleApi.js'

const REFRESH_INTERVAL = 60_000

function Brand({ footer = false }) {
  const [logoAvailable, setLogoAvailable] = useState(true)

  return (
    <a className="flex items-center gap-3" href={MOODLE_URL} aria-label="RIET Learning Portal home">
      {logoAvailable ? (
        <img
          src="/logo.png"
          alt="RIET"
          className={`w-auto object-contain ${footer ? 'h-11' : 'h-10'}`}
          onError={() => setLogoAvailable(false)}
        />
      ) : (
        <span className="inline-flex h-10 items-center rounded-xl bg-riet-green px-3 text-sm font-extrabold tracking-wide text-white">
          RIET LMS
        </span>
      )}
      <span className={`leading-tight ${footer ? 'text-white' : 'text-slate-900'}`}>
        <span className="block font-display text-sm font-extrabold">RIET Learning Portal</span>
        <span className={`mt-1 block text-[10px] font-medium tracking-wide ${footer ? 'text-slate-400' : 'text-slate-500'}`}>
          Rajamahendri Institute of Engineering and Technology
        </span>
      </span>
    </a>
  )
}

function Skeleton({ className = '' }) {
  return <div aria-hidden="true" className={`animate-pulse rounded-xl bg-slate-200/80 ${className}`} />
}

function AnimatedNumber({ value }) {
  const [displayValue, setDisplayValue] = useState(0)

  useEffect(() => {
    const from = displayValue
    const duration = 1200
    let frameId
    let startTime

    const animate = (timestamp) => {
      if (startTime === undefined) startTime = timestamp
      const progress = Math.min((timestamp - startTime) / duration, 1)
      const easedProgress = 1 - (1 - progress) ** 3
      setDisplayValue(Math.round(from + (value - from) * easedProgress))

      if (progress < 1) {
        frameId = window.requestAnimationFrame(animate)
      }
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplayValue(value)
    } else {
      frameId = window.requestAnimationFrame(animate)
    }

    return () => window.cancelAnimationFrame(frameId)
  }, [value])

  return (
    <output aria-label={value.toLocaleString()} className="tabular-nums">
      {displayValue.toLocaleString()}
    </output>
  )
}

function StatCard({ title, value, icon: Icon, tone, loading, error }) {
  return (
    <div className="stat-card group rounded-2xl border border-white/80 bg-white/90 p-5 shadow-card backdrop-blur transition duration-300 hover:-translate-y-1">
      <div className="flex items-start justify-between">
        <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${tone}`}>
          <Icon size={21} strokeWidth={2} />
        </div>
        <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] ${error ? 'bg-red-50 text-red-700' : loading ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700'}`}>
          {error ? 'Offline' : loading ? 'Syncing' : 'Live'}
        </span>
      </div>
      <p className="mt-5 text-sm font-medium text-slate-500">{title}</p>
      <div className="relative mt-2 h-10">
        {loading && <Skeleton className="absolute inset-0 h-10 w-24" />}
        <p className={`font-display text-4xl font-extrabold tracking-tight ${loading ? 'invisible' : ''} ${error ? 'text-slate-300' : 'text-slate-900'}`}>
          {error ? '—' : <AnimatedNumber value={value} />}
        </p>
        {loading && <span className="sr-only">Loading {title.toLowerCase()}</span>}
      </div>
      <p className="mt-3 text-xs text-slate-400">{error ? 'Waiting for LMS connection' : 'Updated from Moodle'}</p>
    </div>
  )
}

function CourseCard({ course }) {
  return (
    <a
      href={`${MOODLE_URL}/course/view.php?id=${encodeURIComponent(course.id)}`}
      target="_blank"
      rel="noreferrer"
      className="course-card group flex min-h-56 flex-col rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-card"
    >
      <div className="flex items-center justify-between">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-riet-navy transition group-hover:bg-emerald-50 group-hover:text-riet-green">
          <BookOpen size={19} />
        </span>
        <span className="flex items-center gap-1 text-[11px] font-semibold text-slate-400">
          Category {course.categoryid}
          <ArrowUpRight size={13} className="transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </span>
      </div>
      <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.15em] text-riet-green">{course.shortname}</p>
      <h3 className="mt-1 line-clamp-2 font-display text-lg font-bold leading-snug text-slate-900">{course.fullname}</h3>
      <p className="mt-2 line-clamp-3 flex-1 text-sm leading-6 text-slate-500">
        {course.summary || 'Open this course in Moodle to view its learning materials and details.'}
      </p>
      <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-riet-navy">
        View course <ArrowRight size={15} className="transition group-hover:translate-x-1" />
      </span>
    </a>
  )
}

function CourseSkeleton() {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
      <Skeleton className="h-10 w-10" />
      <Skeleton className="mt-5 h-3 w-24" />
      <Skeleton className="mt-3 h-6 w-4/5" />
      <Skeleton className="mt-3 h-4 w-full" />
      <Skeleton className="mt-2 h-4 w-11/12" />
      <Skeleton className="mt-6 h-4 w-28" />
    </div>
  )
}

export default function App() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')

  const refresh = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setData(await fetchLiveMoodleData())
    } catch (caughtError) {
      setData(null)
      const message = caughtError instanceof Error ? caughtError.message : 'Unable to reach LMS server.'
      console.error(`Moodle live data refresh failed: ${message}`)
      setError(message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()
    const intervalId = window.setInterval(refresh, REFRESH_INTERVAL)
    return () => window.clearInterval(intervalId)
  }, [refresh])

  const filteredCourses = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    if (!normalizedQuery) return data?.courses ?? []
    return (data?.courses ?? []).filter((course) =>
      `${course.fullname} ${course.shortname} ${course.summary}`.toLowerCase().includes(normalizedQuery),
    )
  }, [data, query])

  const connected = Boolean(data && !error)
  const lastSynced = data?.syncedAt.toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  })

  return (
    <div className="min-h-screen overflow-hidden bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-30 border-b border-white/70 bg-white/75 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-5 px-5 py-3.5 sm:px-8">
          <Brand />
          <div className="hidden items-center gap-2 rounded-full bg-slate-100 px-3 py-2 sm:flex">
            <span className={`relative flex h-2.5 w-2.5 ${connected ? 'text-emerald-500' : error ? 'text-red-500' : 'text-amber-500'}`}>
              <span className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-50 ${connected ? 'bg-emerald-400' : error ? 'bg-red-400' : 'bg-amber-400'}`} />
              <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${connected ? 'bg-emerald-500' : error ? 'bg-red-500' : 'bg-amber-500'}`} />
            </span>
            <span className="text-xs font-semibold text-slate-600">
              {connected ? 'Connected to Moodle' : error ? 'Moodle offline' : 'Connecting to Moodle'}
            </span>
          </div>
          <nav className="flex items-center gap-2">
            <a href={`${MOODLE_URL}/login/index.php`} className="hidden rounded-full px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 sm:block">
              Login
            </a>
            <a href={`${MOODLE_URL}/login/signup.php`} className="rounded-full bg-riet-navy px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-900 hover:shadow-md">
              Register
            </a>
          </nav>
        </div>
      </header>

      <main>
        <section className="hero-grid relative">
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute -right-36 -top-56 h-[620px] w-[620px] rounded-full bg-emerald-100/65 blur-3xl" />
            <div className="absolute -left-48 top-36 h-[480px] w-[480px] rounded-full bg-blue-100/60 blur-3xl" />
          </div>
          <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 pb-20 pt-16 sm:px-8 sm:pb-24 sm:pt-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:pb-28 lg:pt-24">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200/80 bg-white/70 px-3 py-1.5 text-xs font-bold tracking-wide text-riet-green shadow-sm">
                <Sparkles size={14} /> Learn. Grow. Lead.
              </span>
              <h1 className="mt-6 font-display text-5xl font-extrabold leading-[1.08] tracking-[-0.045em] text-slate-950 sm:text-6xl lg:text-[4.25rem]">
                RIET Learning
                <span className="block bg-gradient-to-r from-riet-green via-emerald-600 to-riet-navy bg-clip-text text-transparent">Portal</span>
              </h1>
              <p className="mt-6 max-w-xl text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
                Your learning journey, connected. Explore courses and access the digital classroom at Rajamahendri Institute of Engineering and Technology.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a href={MOODLE_URL} className="inline-flex items-center gap-2 rounded-full bg-riet-green px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-900/15 transition hover:-translate-y-0.5 hover:bg-emerald-700">
                  Enter Moodle Portal <ArrowRight size={17} />
                </a>
                <a href="#courses" className="inline-flex items-center gap-2 rounded-full border border-slate-300/80 bg-white/60 px-5 py-3.5 text-sm font-bold text-slate-700 transition hover:border-slate-400 hover:bg-white">
                  Browse courses <ArrowDown size={16} />
                </a>
              </div>
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-500">
                <span className="inline-flex items-center gap-1.5"><ShieldCheck size={15} className="text-riet-green" /> Official RIET learning platform</span>
                <span className="inline-flex items-center gap-1.5"><CheckCircle2 size={15} className="text-riet-green" /> Live Moodle connection</span>
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-[500px]">
              <div className="absolute -inset-5 rounded-[2rem] bg-gradient-to-br from-emerald-200/55 via-transparent to-blue-200/60 blur-xl" />
              <div className="relative rounded-[1.75rem] border border-white/90 bg-white/70 p-3 shadow-[0_30px_90px_-40px_rgba(30,58,138,0.35)] backdrop-blur-xl sm:p-5">
                <div className="flex items-center justify-between border-b border-slate-100 px-2 pb-4">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-riet-green"><GraduationCap size={21} /></span>
                    <div><p className="text-sm font-bold text-slate-800">Live learning overview</p><p className="mt-0.5 text-xs text-slate-500">Direct from your Moodle server</p></div>
                  </div>
                  <button
                    type="button"
                    onClick={refresh}
                    disabled={loading}
                    className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-emerald-200 hover:text-riet-green disabled:cursor-wait disabled:opacity-60"
                  >
                    {loading ? <LoaderCircle size={14} className="animate-spin" /> : <RefreshCw size={13} />}
                    <span className="hidden sm:inline">Refresh Live Stats</span><span className="sm:hidden">Refresh</span>
                  </button>
                </div>
                <div className="grid gap-3 pt-4 sm:grid-cols-2">
                  <StatCard title="Active Courses" value={data?.activeCourses ?? 0} icon={Layers3} tone="bg-emerald-50 text-riet-green" loading={loading} error={Boolean(error)} />
                  <StatCard title="Students Enrolled" value={data?.studentsEnrolled ?? 0} icon={GraduationCap} tone="bg-blue-50 text-riet-navy" loading={loading} error={Boolean(error)} />
                </div>
                <div className="mt-4 flex min-h-10 items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5">
                  <span className="flex items-center gap-2 text-xs font-medium text-slate-500">
                    {connected ? <Wifi size={14} className="text-emerald-600" /> : <WifiOff size={14} className={error ? 'text-red-500' : 'text-amber-500'} />}
                    {connected ? 'Live data from Moodle' : error ? 'Unable to reach LMS server' : 'Fetching live Moodle data'}
                  </span>
                  {lastSynced && <span className="text-[11px] font-medium text-slate-400">Last synced: {lastSynced}</span>}
                </div>
              </div>
              <div className="absolute -bottom-6 -left-5 hidden items-center gap-3 rounded-2xl border border-white/80 bg-white/90 px-4 py-3 shadow-card backdrop-blur sm:flex">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600"><BookOpen size={18} /></span>
                <div><p className="text-xs font-bold text-slate-800">One place to learn</p><p className="mt-0.5 text-[11px] text-slate-500">Your Moodle courses, connected</p></div>
              </div>
            </div>
          </div>
        </section>

        <section id="courses" className="relative scroll-mt-24 bg-white py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div>
                <span className="text-xs font-bold uppercase tracking-[0.2em] text-riet-green">From your Moodle server</span>
                <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">Live course directory</h2>
                <p className="mt-3 max-w-xl text-sm leading-6 text-slate-500 sm:text-base">Browse the courses currently available in the RIET learning portal.</p>
              </div>
              <label className="relative block w-full md:max-w-xs">
                <Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search courses..."
                  aria-label="Search courses"
                  className="w-full rounded-full border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-100/70"
                />
              </label>
            </div>

            {error ? (
              <div role="status" className="mt-10 flex flex-col items-center rounded-3xl border border-red-100 bg-red-50/70 px-6 py-14 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-red-500 shadow-sm"><WifiOff size={24} /></span>
                <h3 className="mt-5 font-display text-xl font-bold text-slate-900">Unable to reach LMS server</h3>
                <p className="mt-2 max-w-md text-sm leading-6 text-slate-600">{error}</p>
                <button onClick={refresh} className="mt-5 inline-flex items-center gap-2 rounded-full bg-riet-navy px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-900">
                  <RefreshCw size={15} /> Try again
                </button>
              </div>
            ) : loading ? (
              <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 6 }, (_, index) => <CourseSkeleton key={index} />)}
              </div>
            ) : filteredCourses.length > 0 ? (
              <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {filteredCourses.map((course) => <CourseCard key={course.id} course={course} />)}
              </div>
            ) : query.trim() ? (
              <div className="mt-10 rounded-3xl border border-slate-200 bg-slate-50 px-6 py-14 text-center">
                <Search size={24} className="mx-auto text-slate-400" />
                <h3 className="mt-4 font-display text-lg font-bold text-slate-800">No matching courses</h3>
                <p className="mt-1 text-sm text-slate-500">Try another course name or short name.</p>
              </div>
            ) : (
              <div className="mt-10 rounded-3xl border border-dashed border-slate-300 bg-slate-50/70 px-6 py-16 text-center">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-riet-green"><BookOpen size={24} /></span>
                <h3 className="mt-5 font-display text-xl font-bold text-slate-900">No courses published yet.</h3>
                <p className="mt-2 text-sm text-slate-500">Add your first course in Moodle to see it here.</p>
              </div>
            )}
          </div>
        </section>
      </main>

      <footer className="bg-slate-950">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 py-10 sm:px-8 md:flex-row md:items-center md:justify-between">
          <div>
            <Brand footer />
            <p className="mt-4 max-w-md text-xs leading-5 text-slate-400">A connected learning experience for the Rajamahendri Institute of Engineering and Technology community.</p>
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium text-slate-300">
            <a className="transition hover:text-white" href={`${MOODLE_URL}/login/index.php`}>Moodle Login</a>
            <a className="transition hover:text-white" href={`${MOODLE_URL}/login/forgot_password.php`}>Forgot Password</a>
            {SUPPORT_EMAIL ? (
              <a className="transition hover:text-white" href={`mailto:${SUPPORT_EMAIL}`}>Support: {SUPPORT_EMAIL}</a>
            ) : (
              <span className="text-slate-500">Support email not configured</span>
            )}
          </div>
        </div>
        <div className="border-t border-white/10">
          <p className="mx-auto max-w-7xl px-5 py-4 text-xs text-slate-500 sm:px-8">RIET Learning Portal</p>
        </div>
      </footer>
    </div>
  )
}
