import { useState, useEffect, useRef } from 'react'

// ─── Data ────────────────────────────────────────────────────────────────────

const COTTAGES = [
  {
    id: 1,
    name: 'Котедж № 1',
    capacity: '4+2',
    beds: 4,
    extra: 2,
    priceWeekday: 5900,
    priceWeekend: 6800,
    extraPerPerson: 800,
    desc: 'Просторий котедж з двома спальнями, великою вітальнею та верандою над річкою.',
    tags: ['Чан на дровах', 'Річка поруч', 'Мангал', '2 спальні'],
  },
  {
    id: 2,
    name: 'Котедж № 2',
    capacity: '4+2',
    beds: 4,
    extra: 2,
    priceWeekday: 5900,
    priceWeekend: 6800,
    extraPerPerson: 800,
    desc: 'Затишний котедж з панорамними вікнами на Карпатські гори та власним садом.',
    tags: ['Чан на дровах', 'Вид на гори', 'Барбекю', 'Тераса'],
  },
  {
    id: 3,
    name: 'Котедж № 3',
    capacity: '4+2',
    beds: 4,
    extra: 2,
    priceWeekday: 5900,
    priceWeekend: 6800,
    extraPerPerson: 800,
    desc: 'Ідеальний для компанії друзів: відкрита кухня, великий стіл, доступ до річки.',
    tags: ['Чан на дровах', 'Відкрита кухня', 'Річка 50 м', 'Wi-Fi'],
  },
  {
    id: 4,
    name: 'Котедж № 4',
    capacity: '2+1',
    beds: 2,
    extra: 1,
    priceWeekday: 4900,
    priceWeekend: 5800,
    extraPerPerson: 800,
    desc: 'Романтичний будиночок для двох із приватною купіллю — ідеально для пари.',
    tags: ['Чан на дровах', 'Приватна купіль', 'Романтик', 'Затишок'],
  },
]

// occupied date ranges per cottage [cottageId]: ['YYYY-MM-DD', ...]
const BASE_DATE = new Date(2026, 5, 21) // June 21 2026

function buildOccupied() {
  const fmt = (d) => d.toISOString().slice(0, 10)
  const range = (start, days) =>
    Array.from({ length: days }, (_, i) => {
      const d = new Date(start)
      d.setDate(d.getDate() + i)
      return fmt(d)
    })
  const d = (offset) => {
    const dt = new Date(BASE_DATE)
    dt.setDate(dt.getDate() + offset)
    return dt
  }
  return {
    1: [...range(d(2), 3), ...range(d(10), 4), ...range(d(22), 2), ...range(d(35), 3)],
    2: [...range(d(0), 2), ...range(d(14), 5), ...range(d(28), 3), ...range(d(45), 2)],
    3: [...range(d(5), 4), ...range(d(18), 2), ...range(d(32), 4), ...range(d(50), 3)],
    4: [...range(d(1), 3), ...range(d(12), 6), ...range(d(25), 2), ...range(d(40), 4)],
  }
}

const OCCUPIED = buildOccupied()

// ─── Helpers ─────────────────────────────────────────────────────────────────

function isWeekend(date) {
  const d = date.getDay()
  return d === 5 || d === 6 // Fri & Sat nights → weekend price
}

function formatPrice(n) {
  return n.toLocaleString('uk-UA')
}

function addDays(date, n) {
  const d = new Date(date)
  d.setDate(d.getDate() + n)
  return d
}

function dateDiff(a, b) {
  return Math.round((b - a) / 86400000)
}

function fmtDate(date) {
  return date.toLocaleDateString('uk-UA', { day: 'numeric', month: 'long' })
}

// ─── Logo SVG ────────────────────────────────────────────────────────────────

function Logo({ size = 48, light = false }) {
  const color = light ? '#ffffff' : '#b8860b'
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Shield outline */}
      <path
        d="M10 10 H90 V65 Q90 95 50 98 Q10 95 10 65 Z"
        stroke={color} strokeWidth="5" fill="none"
      />
      {/* Horizontal divider */}
      <line x1="10" y1="40" x2="90" y2="40" stroke={color} strokeWidth="4" />
      {/* Rising sun half-circle */}
      <path d="M38 40 A12 12 0 0 1 62 40" stroke={color} strokeWidth="4" fill="none" />
      {/* River waves */}
      <path d="M12 55 Q30 50 50 55 Q70 60 88 55" stroke={color} strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M12 68 Q30 63 50 68 Q70 73 88 68" stroke={color} strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M14 81 Q33 76 52 81 Q71 86 88 81" stroke={color} strokeWidth="4" fill="none" strokeLinecap="round" />
    </svg>
  )
}

// ─── Navbar ──────────────────────────────────────────────────────────────────

function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const links = [
    { href: '#about', label: 'Про нас' },
    { href: '#cottages', label: 'Котеджі' },
    { href: '#booking', label: 'Бронювання' },
    { href: '#food', label: 'Їжа' },
    { href: '#contacts', label: 'Контакти' },
  ]

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? 'bg-white/95 backdrop-blur shadow-md py-2' : 'bg-transparent py-4'
      }`}
    >
      <div className="max-w-6xl mx-auto px-4 flex items-center justify-between">
        <a href="#" className="flex items-center gap-2">
          <Logo size={36} light={!scrolled} />
          <span
            className={`font-serif font-semibold text-lg tracking-wide transition-colors ${
              scrolled ? 'text-stone-800' : 'text-white'
            }`}
          >
            River Rest
          </span>
        </a>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-6">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className={`text-sm font-medium transition-colors hover:text-gold-500 ${
                scrolled ? 'text-stone-700' : 'text-white/90'
              }`}
            >
              {l.label}
            </a>
          ))}
          <a
            href="#booking"
            className="ml-2 px-4 py-2 bg-gold-500 text-white text-sm font-medium rounded-full hover:bg-gold-600 transition-colors"
          >
            Забронювати
          </a>
        </nav>

        {/* Mobile hamburger */}
        <button
          className={`md:hidden p-2 rounded ${scrolled ? 'text-stone-700' : 'text-white'}`}
          onClick={() => setMenuOpen((v) => !v)}
          aria-label="Меню"
        >
          <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2">
            {menuOpen ? (
              <path d="M6 6l12 12M6 18L18 6" strokeLinecap="round" />
            ) : (
              <path d="M4 6h16M4 12h16M4 18h16" strokeLinecap="round" />
            )}
          </svg>
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden bg-white border-t border-stone-100 shadow-lg">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={() => setMenuOpen(false)}
              className="block px-6 py-3 text-stone-700 font-medium hover:bg-stone-50 hover:text-gold-600"
            >
              {l.label}
            </a>
          ))}
          <div className="px-6 py-4">
            <a
              href="#booking"
              onClick={() => setMenuOpen(false)}
              className="block text-center px-4 py-2.5 bg-gold-500 text-white font-medium rounded-full hover:bg-gold-600"
            >
              Забронювати
            </a>
          </div>
        </div>
      )}
    </header>
  )
}

// ─── Hero ─────────────────────────────────────────────────────────────────────

function Hero() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background gradient (placeholder for real photo) */}
      <div
        className="absolute inset-0"
        style={{
          background: `
            linear-gradient(
              160deg,
              #1a2a0e 0%,
              #2d4a18 25%,
              #3a5a1e 45%,
              #2a3f12 65%,
              #1a2a0e 100%
            )
          `,
        }}
      />
      {/* Subtle texture overlay */}
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: `radial-gradient(circle at 20% 80%, #b8860b55 0%, transparent 50%),
                            radial-gradient(circle at 80% 20%, #b8860b33 0%, transparent 50%)`,
        }}
      />
      {/* Mountain silhouette */}
      <svg
        className="absolute bottom-0 left-0 right-0 w-full opacity-30"
        viewBox="0 0 1440 320"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M0 320 L0 220 L120 140 L240 200 L360 100 L480 160 L600 60 L720 120 L840 40 L960 100 L1080 60 L1200 130 L1320 80 L1440 150 L1440 320 Z"
          fill="#b8860b"
        />
        <path
          d="M0 320 L0 260 L180 190 L360 240 L540 170 L720 220 L900 160 L1080 210 L1260 170 L1440 220 L1440 320 Z"
          fill="#0d1a07"
        />
      </svg>
      {/* River ripple at bottom */}
      <div className="absolute bottom-0 left-0 right-0 h-20"
        style={{
          background: 'linear-gradient(to top, rgba(13,26,7,0.8) 0%, transparent 100%)',
        }}
      />

      <div className="relative z-10 text-center px-4 max-w-3xl mx-auto">
        <div className="flex justify-center mb-6 animate-pulse">
          <Logo size={72} light />
        </div>
        <h1 className="font-serif text-4xl md:text-6xl text-white font-semibold leading-tight mb-4 text-shadow">
          Котеджі у&nbsp;Карпатах
          <span className="block text-gold-400 italic font-normal text-3xl md:text-4xl mt-1">
            Славсько
          </span>
        </h1>
        <p className="text-white/80 text-lg md:text-xl mb-8 font-light leading-relaxed">
          Відпочинок біля річки, чан на дровах,&nbsp;гори навколо&nbsp;—<br className="hidden md:block" />
          відчуй справжні Карпати
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <a
            href="#booking"
            className="px-8 py-4 bg-gold-500 hover:bg-gold-600 text-white font-semibold rounded-full text-lg transition-all duration-200 shadow-lg hover:shadow-xl hover:-translate-y-0.5"
          >
            Перевірити дати
          </a>
          <a
            href="#cottages"
            className="px-8 py-4 bg-white/15 hover:bg-white/25 text-white font-medium rounded-full text-lg transition-all duration-200 border border-white/30 backdrop-blur-sm"
          >
            Наші котеджі
          </a>
        </div>
        <div className="mt-12 flex flex-wrap justify-center gap-6 text-white/70 text-sm">
          <span className="flex items-center gap-1.5">
            <span className="text-gold-400">★</span> 4 котеджі
          </span>
          <span className="flex items-center gap-1.5">
            <span className="text-gold-400">★</span> Від 2 до 6 осіб
          </span>
          <span className="flex items-center gap-1.5">
            <span className="text-gold-400">★</span> Чан на дровах
          </span>
          <span className="flex items-center gap-1.5">
            <span className="text-gold-400">★</span> Річка поруч
          </span>
        </div>
      </div>

      <a
        href="#about"
        className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white/60 animate-bounce"
        aria-label="Гортати вниз"
      >
        <svg width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M6 10l8 8 8-8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </a>
    </section>
  )
}

// ─── About / Features ─────────────────────────────────────────────────────────

const FEATURES = [
  {
    icon: (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <ellipse cx="24" cy="34" rx="14" ry="6" />
        <path d="M10 34 Q10 22 24 18 Q38 22 38 34" />
        <path d="M18 18 Q16 10 20 6" />
        <path d="M30 18 Q32 10 28 6" />
        <path d="M24 18 V12" />
        <path d="M14 34 Q14 26 24 24 Q34 26 34 34" fill="rgba(184,134,11,0.1)" />
      </svg>
    ),
    title: 'Чан на дровах',
    text: 'Власна купіль з гарячою водою для кожного котеджу. Ідеально після прогулянки в горах.',
  },
  {
    icon: (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M8 38 Q20 20 24 12 Q28 20 40 38" />
        <path d="M16 28 Q24 22 32 28" />
        <path d="M12 34 Q24 26 36 34" />
        <circle cx="24" cy="12" r="3" fill="currentColor" />
      </svg>
    ),
    title: 'Річка & природа',
    text: 'Котеджі розташовані прямо біля річки серед карпатського лісу. Чисте повітря та тиша.',
  },
  {
    icon: (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="8" y="20" width="32" height="22" rx="2" />
        <path d="M16 20 V14 Q16 8 24 8 Q32 8 32 14 V20" />
        <path d="M20 28 L24 32 L30 24" />
      </svg>
    ),
    title: 'Вся побутова техніка',
    text: 'Холодильник, мікрохвильовка, плита, посуд, пральна машина — все для комфортного перебування.',
  },
  {
    icon: (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M24 8 Q36 14 36 26 Q36 36 24 40 Q12 36 12 26 Q12 14 24 8Z" />
        <path d="M24 16 L24 26 L30 30" />
        <circle cx="24" cy="26" r="2" fill="currentColor" />
      </svg>
    ),
    title: 'Зручний доїзд',
    text: 'Власна парковка, зручний під\'їзд для авто. Від Славська — 5 хвилин, від Львова — 2 години.',
  },
  {
    icon: (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="6" y="10" width="36" height="28" rx="3" />
        <path d="M6 18 H42" />
        <circle cx="15" cy="14" r="1.5" fill="currentColor" />
        <circle cx="24" cy="14" r="1.5" fill="currentColor" />
        <path d="M16 28 Q20 24 24 28 Q28 32 32 28" />
        <path d="M12 36 H36" strokeDasharray="3 2" />
      </svg>
    ),
    title: 'Wi-Fi та комфорт',
    text: 'Швидкісний інтернет, Smart TV, опалення — відпочивай або працюй дистанційно.',
  },
]

function About() {
  return (
    <section id="about" className="py-20 md:py-28 bg-stone-50">
      <div className="max-w-6xl mx-auto px-4">
        <div className="text-center mb-14">
          <p className="text-gold-500 text-sm font-semibold tracking-widest uppercase mb-3">Чому River Rest</p>
          <h2 className="font-serif text-3xl md:text-4xl text-stone-800 font-semibold mb-4">
            Природний відпочинок<br className="hidden md:block" /> без компромісів
          </h2>
          <p className="text-stone-500 max-w-xl mx-auto text-base leading-relaxed">
            River Rest — це чотири автономні котеджі у серці Карпат, де річка співає під вікном,
            а чан чекає щовечора. Ти готуєш самостійно або замовляєш з нашого партнера, а ми подбаємо про все інше.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
          {FEATURES.map((f, i) => (
            <div
              key={i}
              className="bg-white rounded-2xl p-6 flex flex-col items-center text-center shadow-sm hover:shadow-md transition-shadow duration-200 border border-stone-100"
            >
              <div className="w-14 h-14 text-gold-500 mb-4">{f.icon}</div>
              <h3 className="font-semibold text-stone-800 mb-2 text-sm">{f.title}</h3>
              <p className="text-stone-500 text-xs leading-relaxed">{f.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─── Cottage Card ─────────────────────────────────────────────────────────────

const GRADIENT_PLACEHOLDERS = [
  'linear-gradient(135deg, #2d4a18 0%, #4a7a28 40%, #1a3010 100%)',
  'linear-gradient(135deg, #1a3a2a 0%, #2d6a45 40%, #0d2018 100%)',
  'linear-gradient(135deg, #1a2a1a 0%, #3a5a30 40%, #0d1a0a 100%)',
  'linear-gradient(135deg, #2a1a0a 0%, #5a3a18 40%, #1a0d00 100%)',
]

function CottageCard({ cottage, onBook }) {
  const grad = GRADIENT_PLACEHOLDERS[cottage.id - 1]
  return (
    <div className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 group border border-stone-100 flex flex-col">
      {/* Photo placeholder */}
      <div
        className="h-52 relative overflow-hidden"
        style={{ background: grad }}
      >
        <div className="absolute inset-0 flex flex-col items-center justify-center text-white/60">
          <svg width="48" height="48" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 48 48">
            <rect x="6" y="22" width="36" height="22" rx="2" />
            <path d="M2 26 L24 8 L46 26" />
            <path d="M18 44 V32 Q18 28 24 28 Q30 28 30 32 V44" />
          </svg>
          <span className="text-sm mt-2">Фото котеджу</span>
        </div>
        <div className="absolute top-3 left-3">
          <span className="bg-gold-500/90 text-white text-xs font-semibold px-3 py-1 rounded-full backdrop-blur-sm">
            {cottage.capacity} осіб
          </span>
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
      </div>

      <div className="p-5 flex flex-col flex-1">
        <h3 className="font-serif text-xl font-semibold text-stone-800 mb-1">{cottage.name}</h3>
        <p className="text-stone-500 text-sm leading-relaxed mb-4">{cottage.desc}</p>

        <div className="flex flex-wrap gap-1.5 mb-5">
          {cottage.tags.map((t) => (
            <span key={t} className="text-xs bg-olive-50 text-olive-600 border border-olive-200 px-2.5 py-0.5 rounded-full">
              {t}
            </span>
          ))}
        </div>

        <div className="mt-auto pt-4 border-t border-stone-100">
          <div className="flex items-end justify-between mb-3">
            <div>
              <p className="text-xs text-stone-400 mb-0.5">Будні (пн–чт)</p>
              <p className="font-semibold text-stone-800 text-lg">
                {formatPrice(cottage.priceWeekday)}&nbsp;<span className="text-sm font-normal text-stone-500">грн/ніч</span>
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-stone-400 mb-0.5">Вихідні (пт–нд)</p>
              <p className="font-semibold text-gold-600 text-lg">
                {formatPrice(cottage.priceWeekend)}&nbsp;<span className="text-sm font-normal text-stone-500">грн/ніч</span>
              </p>
            </div>
          </div>
          <button
            onClick={() => onBook(cottage.id)}
            className="w-full py-2.5 bg-stone-800 hover:bg-gold-500 text-white text-sm font-medium rounded-xl transition-colors duration-200"
          >
            Перевірити наявність
          </button>
        </div>
      </div>
    </div>
  )
}

function Cottages({ onBook }) {
  return (
    <section id="cottages" className="py-20 md:py-28 bg-white">
      <div className="max-w-6xl mx-auto px-4">
        <div className="text-center mb-12">
          <p className="text-gold-500 text-sm font-semibold tracking-widest uppercase mb-3">Оселі</p>
          <h2 className="font-serif text-3xl md:text-4xl text-stone-800 font-semibold mb-4">
            Наші котеджі
          </h2>
          <p className="text-stone-500 max-w-lg mx-auto text-base">
            Кожен котедж — повністю автономний, з власним чаном, мангалом та доступом до річки.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
          {COTTAGES.map((c) => (
            <CottageCard key={c.id} cottage={c} onBook={onBook} />
          ))}
        </div>
        <p className="text-center text-stone-400 text-sm mt-6">
          * Додаткове місце: +800 грн/особа/ніч
        </p>
      </div>
    </section>
  )
}

// ─── Calendar ─────────────────────────────────────────────────────────────────

const WEEKDAYS_SHORT = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Нд']
const MONTHS_UK = [
  'Січень','Лютий','Березень','Квітень','Травень','Червень',
  'Липень','Серпень','Вересень','Жовтень','Листопад','Грудень',
]

function getCalendarDays(year, month) {
  const first = new Date(year, month, 1)
  // Monday-first weekday: 0=Mon…6=Sun
  let startWd = first.getDay() - 1
  if (startWd < 0) startWd = 6
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const cells = []
  for (let i = 0; i < startWd; i++) cells.push(null)
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d))
  return cells
}

function isoDate(d) {
  return d ? d.toISOString().slice(0, 10) : ''
}

function MonthCalendar({ year, month, cottageId, checkIn, checkOut, onDayClick, today }) {
  const cells = getCalendarDays(year, month)
  const occupied = new Set(OCCUPIED[cottageId] || [])

  return (
    <div className="flex-1 min-w-[280px]">
      <p className="text-center font-semibold text-stone-700 mb-4">
        {MONTHS_UK[month]} {year}
      </p>
      <div className="grid grid-cols-7 gap-0.5 mb-1">
        {WEEKDAYS_SHORT.map((d) => (
          <div key={d} className="text-center text-xs font-medium text-stone-400 py-1">{d}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-0.5">
        {cells.map((date, idx) => {
          if (!date) return <div key={idx} />
          const iso = isoDate(date)
          const isPast = date < today
          const isOccupied = occupied.has(iso)
          const isDisabled = isPast || isOccupied
          const isCheckIn = checkIn && isoDate(checkIn) === iso
          const isCheckOut = checkOut && isoDate(checkOut) === iso
          const isInRange =
            checkIn && checkOut && date > checkIn && date < checkOut
          const isToday = isoDate(date) === isoDate(today)

          let cellClass = 'relative text-center text-sm py-2 rounded-lg cursor-pointer select-none transition-colors duration-100 '

          if (isDisabled) {
            cellClass += 'text-stone-300 cursor-not-allowed '
            if (isOccupied && !isPast)
              cellClass += 'bg-red-50 text-red-300 line-through '
          } else if (isCheckIn || isCheckOut) {
            cellClass += 'bg-gold-500 text-white font-semibold '
          } else if (isInRange) {
            cellClass += 'bg-gold-100 text-stone-800 '
          } else if (isToday) {
            cellClass += 'border border-gold-400 text-gold-600 font-medium hover:bg-gold-50 '
          } else {
            cellClass += 'text-stone-700 hover:bg-stone-100 '
          }

          return (
            <div
              key={idx}
              className={cellClass}
              onClick={() => !isDisabled && onDayClick(date)}
              title={isOccupied ? 'Зайнято' : undefined}
            >
              {date.getDate()}
              {isOccupied && !isPast && (
                <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-red-400" />
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

function calcPrice(cottage, checkIn, checkOut) {
  if (!checkIn || !checkOut) return null
  const nights = dateDiff(checkIn, checkOut)
  if (nights <= 0) return null
  let total = 0
  for (let i = 0; i < nights; i++) {
    const d = addDays(checkIn, i)
    total += isWeekend(d) ? cottage.priceWeekend : cottage.priceWeekday
  }
  return { nights, baseTotal: total }
}

function BookingSection({ initialCottage = 1 }) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const [cottageId, setCottageId] = useState(initialCottage)
  const [checkIn, setCheckIn] = useState(null)
  const [checkOut, setCheckOut] = useState(null)
  const [extraGuests, setExtraGuests] = useState(0)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [confirmed, setConfirmed] = useState(false)
  const [step, setStep] = useState('dates') // dates | form | done

  const [viewYear, setViewYear] = useState(today.getFullYear())
  const [viewMonth, setViewMonth] = useState(today.getMonth())

  const cottage = COTTAGES.find((c) => c.id === cottageId)
  const priceInfo = calcPrice(cottage, checkIn, checkOut)

  // next month
  const nextMonthDate = new Date(viewYear, viewMonth + 1, 1)
  const m2year = nextMonthDate.getFullYear()
  const m2month = nextMonthDate.getMonth()

  function handleDayClick(date) {
    if (!checkIn || (checkIn && checkOut)) {
      setCheckIn(date)
      setCheckOut(null)
      setStep('dates')
    } else {
      if (date <= checkIn) {
        setCheckIn(date)
        setCheckOut(null)
      } else {
        // check no occupied dates in range
        const occupied = new Set(OCCUPIED[cottageId] || [])
        let blocked = false
        for (let i = 1; i < dateDiff(checkIn, date); i++) {
          if (occupied.has(isoDate(addDays(checkIn, i)))) {
            blocked = true
            break
          }
        }
        if (blocked) {
          setCheckIn(date)
          setCheckOut(null)
        } else {
          setCheckOut(date)
          setStep('form')
        }
      }
    }
  }

  function prevMonth() {
    if (viewMonth === 0) { setViewMonth(11); setViewYear((y) => y - 1) }
    else setViewMonth((m) => m - 1)
  }
  function nextMonth() {
    if (viewMonth === 11) { setViewMonth(0); setViewYear((y) => y + 1) }
    else setViewMonth((m) => m + 1)
  }

  function handleChangeCottage(id) {
    setCottageId(id)
    setCheckIn(null)
    setCheckOut(null)
    setStep('dates')
    setConfirmed(false)
  }

  function handleSubmit() {
    if (!name.trim() || !phone.trim()) return
    setConfirmed(true)
    setStep('done')
  }

  function reset() {
    setCheckIn(null)
    setCheckOut(null)
    setName('')
    setPhone('')
    setConfirmed(false)
    setStep('dates')
    setExtraGuests(0)
  }

  const extraTotal = priceInfo ? extraGuests * cottage.extraPerPerson * priceInfo.nights : 0
  const grandTotal = priceInfo ? priceInfo.baseTotal + extraTotal : 0

  return (
    <section id="booking" className="py-20 md:py-28 bg-stone-50">
      <div className="max-w-6xl mx-auto px-4">
        <div className="text-center mb-12">
          <p className="text-gold-500 text-sm font-semibold tracking-widest uppercase mb-3">Доступність</p>
          <h2 className="font-serif text-3xl md:text-4xl text-stone-800 font-semibold mb-4">
            Бронювання
          </h2>
          <p className="text-stone-500 max-w-md mx-auto text-base">
            Оберіть котедж та зручні дати. Червоні дати — вже зайняті.
          </p>
        </div>

        <div className="bg-white rounded-3xl shadow-sm border border-stone-100 overflow-hidden">
          {/* Cottage tabs */}
          <div className="flex flex-wrap border-b border-stone-100 overflow-x-auto">
            {COTTAGES.map((c) => (
              <button
                key={c.id}
                onClick={() => handleChangeCottage(c.id)}
                className={`flex-1 min-w-[120px] px-4 py-4 text-sm font-medium transition-colors whitespace-nowrap ${
                  cottageId === c.id
                    ? 'border-b-2 border-gold-500 text-gold-600 bg-gold-50/50'
                    : 'text-stone-500 hover:text-stone-700 hover:bg-stone-50'
                }`}
              >
                {c.name}
                <span className="ml-1 text-xs text-stone-400">({c.capacity})</span>
              </button>
            ))}
          </div>

          <div className="p-5 md:p-8">
            {/* Selected cottage info */}
            <div className="flex flex-wrap items-start gap-4 mb-8 p-4 bg-stone-50 rounded-2xl">
              <div className="flex-1 min-w-[180px]">
                <p className="font-semibold text-stone-800">{cottage.name}</p>
                <p className="text-stone-500 text-sm mt-0.5">{cottage.desc}</p>
              </div>
              <div className="flex gap-6 text-sm shrink-0">
                <div>
                  <p className="text-stone-400 text-xs">Будні</p>
                  <p className="font-semibold text-stone-700">{formatPrice(cottage.priceWeekday)} грн</p>
                </div>
                <div>
                  <p className="text-stone-400 text-xs">Вихідні</p>
                  <p className="font-semibold text-gold-600">{formatPrice(cottage.priceWeekend)} грн</p>
                </div>
              </div>
            </div>

            {/* Legend */}
            <div className="flex flex-wrap gap-4 text-xs text-stone-500 mb-6">
              <span className="flex items-center gap-1.5">
                <span className="w-4 h-4 rounded bg-gold-500 inline-block" /> Обрана дата
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-4 h-4 rounded bg-gold-100 inline-block" /> Ваш діапазон
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-4 h-4 rounded bg-red-50 border border-red-200 inline-block" /> Зайнято
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-4 h-4 rounded bg-stone-100 inline-block" /> Вільно
              </span>
            </div>

            {/* Calendar nav */}
            <div className="flex items-center justify-between mb-5">
              <button
                onClick={prevMonth}
                className="p-2 rounded-full hover:bg-stone-100 text-stone-600 transition-colors"
                aria-label="Попередній місяць"
              >
                <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M13 16l-5-5 5-5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              <span className="text-sm text-stone-500">
                {checkIn && !checkOut ? 'Оберіть дату виїзду' : 'Оберіть дати заїзду та виїзду'}
              </span>
              <button
                onClick={nextMonth}
                className="p-2 rounded-full hover:bg-stone-100 text-stone-600 transition-colors"
                aria-label="Наступний місяць"
              >
                <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M7 8l5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>

            {/* Two-month calendar */}
            <div className="flex flex-col md:flex-row gap-8 mb-8">
              <MonthCalendar
                year={viewYear} month={viewMonth}
                cottageId={cottageId}
                checkIn={checkIn} checkOut={checkOut}
                onDayClick={handleDayClick}
                today={today}
              />
              <div className="hidden md:block w-px bg-stone-100" />
              <MonthCalendar
                year={m2year} month={m2month}
                cottageId={cottageId}
                checkIn={checkIn} checkOut={checkOut}
                onDayClick={handleDayClick}
                today={today}
              />
            </div>

            {/* Selected dates summary */}
            {checkIn && (
              <div className="mb-6 p-4 bg-gold-50 border border-gold-200 rounded-2xl">
                <div className="flex flex-wrap gap-4 text-sm">
                  <div>
                    <p className="text-stone-400 text-xs mb-0.5">Заїзд</p>
                    <p className="font-semibold text-stone-800">{fmtDate(checkIn)}</p>
                  </div>
                  {checkOut && (
                    <>
                      <div className="text-stone-300 self-center">→</div>
                      <div>
                        <p className="text-stone-400 text-xs mb-0.5">Виїзд</p>
                        <p className="font-semibold text-stone-800">{fmtDate(checkOut)}</p>
                      </div>
                      {priceInfo && (
                        <div className="ml-auto text-right">
                          <p className="text-stone-400 text-xs mb-0.5">{priceInfo.nights} ночей</p>
                          <p className="font-bold text-gold-600 text-lg">{formatPrice(priceInfo.baseTotal)} грн</p>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            )}

            {/* Extra guests */}
            {checkIn && checkOut && priceInfo && (
              <div className="mb-6 flex items-center gap-4">
                <span className="text-sm text-stone-600">Додаткові гості:</span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setExtraGuests((n) => Math.max(0, n - 1))}
                    className="w-8 h-8 rounded-full border border-stone-200 text-stone-600 hover:bg-stone-100 flex items-center justify-center text-lg leading-none"
                  >−</button>
                  <span className="w-6 text-center font-semibold text-stone-800">{extraGuests}</span>
                  <button
                    onClick={() => setExtraGuests((n) => Math.min(n + 1, cottage.extra))}
                    className="w-8 h-8 rounded-full border border-stone-200 text-stone-600 hover:bg-stone-100 flex items-center justify-center text-lg leading-none"
                  >+</button>
                </div>
                {extraGuests > 0 && (
                  <span className="text-sm text-stone-500">
                    +{formatPrice(extraTotal)} грн
                  </span>
                )}
              </div>
            )}

            {/* Booking form */}
            {step === 'form' && !confirmed && priceInfo && (
              <div className="border border-stone-100 rounded-2xl p-5 bg-stone-50">
                <h3 className="font-semibold text-stone-800 mb-4">Ваші дані</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
                  <div>
                    <label className="block text-xs text-stone-500 mb-1.5">Ім'я</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Ваше ім'я"
                      className="w-full border border-stone-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-gold-400 focus:ring-1 focus:ring-gold-200"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-stone-500 mb-1.5">Телефон</label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+38 0__ ___ __ __"
                      className="w-full border border-stone-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-gold-400 focus:ring-1 focus:ring-gold-200"
                    />
                  </div>
                </div>

                {/* Price breakdown */}
                <div className="bg-white rounded-xl p-4 border border-stone-100 mb-4 text-sm">
                  <div className="flex justify-between text-stone-600 mb-1.5">
                    <span>{cottage.name} × {priceInfo.nights} ночей</span>
                    <span>{formatPrice(priceInfo.baseTotal)} грн</span>
                  </div>
                  {extraGuests > 0 && (
                    <div className="flex justify-between text-stone-600 mb-1.5">
                      <span>Дод. гості ({extraGuests} × {priceInfo.nights} ночей)</span>
                      <span>{formatPrice(extraTotal)} грн</span>
                    </div>
                  )}
                  <div className="border-t border-stone-100 pt-2 mt-2 flex justify-between font-bold text-stone-800 text-base">
                    <span>Разом</span>
                    <span className="text-gold-600">{formatPrice(grandTotal)} грн</span>
                  </div>
                </div>

                <button
                  onClick={handleSubmit}
                  disabled={!name.trim() || !phone.trim()}
                  className="w-full py-3 bg-gold-500 hover:bg-gold-600 disabled:bg-stone-200 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-colors text-sm"
                >
                  Надіслати заявку (DEMO)
                </button>
              </div>
            )}

            {/* Success state */}
            {step === 'done' && confirmed && (
              <div className="border border-green-200 bg-green-50 rounded-2xl p-6 text-center">
                <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg width="28" height="28" fill="none" stroke="#16a34a" strokeWidth="2.5">
                    <path d="M5 13l6 6L23 7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <h3 className="font-serif text-xl text-stone-800 font-semibold mb-2">Заявку прийнято!</h3>
                <p className="text-stone-600 text-sm mb-1">
                  <span className="font-medium">{name}</span>, ми зателефонуємо вам на номер{' '}
                  <span className="font-medium">{phone}</span>.
                </p>
                <p className="text-stone-500 text-sm mb-4">
                  {cottage.name} · {fmtDate(checkIn)} — {fmtDate(checkOut)} · {priceInfo?.nights} ночей
                </p>
                <p className="text-gold-600 font-bold text-lg mb-5">
                  Сума: {formatPrice(grandTotal)} грн
                </p>
                <p className="text-xs text-stone-400 mb-4">
                  ⚠️ Це демо-режим — реальна заявка не відправлена. Для зв'язку телефонуйте нам напряму.
                </p>
                <button
                  onClick={reset}
                  className="px-6 py-2.5 bg-stone-800 hover:bg-gold-500 text-white text-sm font-medium rounded-full transition-colors"
                >
                  Нове бронювання
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

// ─── Food Delivery ────────────────────────────────────────────────────────────

function Food() {
  const menu = [
    { name: 'Бограч карпатський', price: '180 грн' },
    { name: 'Форель на вугіллі', price: '320 грн' },
    { name: 'Мʼясна тарілка', price: '450 грн' },
    { name: 'Вареники з бринзою', price: '120 грн' },
    { name: 'Банош з грибами', price: '110 грн' },
    { name: 'Хліб + масло + сир', price: '80 грн' },
  ]
  return (
    <section id="food" className="py-20 md:py-28 bg-white">
      <div className="max-w-6xl mx-auto px-4">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          {/* Left: placeholder image */}
          <div
            className="rounded-3xl h-72 md:h-96 flex flex-col items-center justify-center text-white/60 shadow-inner"
            style={{
              background: 'linear-gradient(135deg, #3a1a08 0%, #7a3a14 40%, #4a2008 100%)',
            }}
          >
            <svg width="56" height="56" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 56 56">
              <path d="M12 40 Q16 24 28 20 Q40 24 44 40" strokeLinecap="round" />
              <path d="M8 44 H48" strokeLinecap="round" />
              <circle cx="28" cy="14" r="5" />
              <path d="M28 19 V24" />
            </svg>
            <span className="mt-3 text-sm">Фото колиби</span>
          </div>

          {/* Right: content */}
          <div>
            <p className="text-gold-500 text-sm font-semibold tracking-widest uppercase mb-3">Партнер</p>
            <h2 className="font-serif text-3xl md:text-4xl text-stone-800 font-semibold mb-4">
              Колиба «Забава»
            </h2>
            <p className="text-stone-500 leading-relaxed mb-6">
              Не хочеш готувати? Наш партнер — автентична гуцульська колиба «Забава» — доставить
              свіжі карпатські страви прямо до дверей котеджу. Замовляй через наш WhatsApp або
              зателефонуй до колиби напряму.
            </p>

            <div className="grid grid-cols-2 gap-2 mb-6">
              {menu.map((item) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between bg-stone-50 rounded-xl px-3 py-2 text-sm"
                >
                  <span className="text-stone-700">{item.name}</span>
                  <span className="text-gold-600 font-medium ml-2 shrink-0">{item.price}</span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-3">
              <a
                href="https://wa.me/380000000000"
                className="px-5 py-2.5 bg-green-500 hover:bg-green-600 text-white text-sm font-medium rounded-full transition-colors flex items-center gap-2"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
                  <path d="M12 0C5.373 0 0 5.373 0 12c0 2.114.554 4.1 1.522 5.83L.057 23.58a.5.5 0 00.604.627l5.87-1.536A11.944 11.944 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.6a9.6 9.6 0 01-4.9-1.343l-.352-.209-3.634.952.97-3.533-.228-.364A9.6 9.6 0 1121.6 12a9.61 9.61 0 01-9.6 9.6z" />
                </svg>
                WhatsApp
              </a>
              <button className="px-5 py-2.5 border border-stone-200 text-stone-700 text-sm font-medium rounded-full hover:bg-stone-50 transition-colors">
                Переглянути меню ↗
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

// ─── Contacts & Footer ────────────────────────────────────────────────────────

function Footer() {
  return (
    <footer id="contacts" className="bg-stone-900 text-white">
      {/* Contact bar */}
      <div className="py-14 md:py-20 border-b border-stone-800">
        <div className="max-w-6xl mx-auto px-4 grid md:grid-cols-3 gap-10">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <Logo size={40} light />
              <div>
                <p className="font-serif font-semibold text-lg">River Rest</p>
                <p className="text-stone-400 text-xs">Котеджі у Карпатах</p>
              </div>
            </div>
            <p className="text-stone-400 text-sm leading-relaxed">
              Автентичний відпочинок у серці Карпат. Річка, гори, чан — і ніякого зайвого шуму.
            </p>
          </div>

          {/* Contacts */}
          <div>
            <p className="font-semibold text-sm tracking-wider uppercase text-stone-300 mb-4">Контакти</p>
            <ul className="space-y-3 text-sm text-stone-400">
              <li className="flex items-center gap-2">
                <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013 10.81a19.79 19.79 0 01-3.07-8.68 2 2 0 012-2.18h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L8.09 7c1.57 2.69 3.71 4.83 6.4 6.4l.76-1.15a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                +38 0__ ___ __ __ (плейсхолдер)
              </li>
              <li className="flex items-center gap-2">
                <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
                Славсько, Львівська обл.
              </li>
              <li className="flex items-center gap-2">
                <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <rect x="2" y="3" width="20" height="14" rx="2" />
                  <path d="M8 21h8M12 17v4" />
                </svg>
                river.rest.sl (Instagram)
              </li>
            </ul>
          </div>

          {/* Social */}
          <div>
            <p className="font-semibold text-sm tracking-wider uppercase text-stone-300 mb-4">Соцмережі</p>
            <div className="flex gap-3">
              <a
                href="https://www.instagram.com/river.rest.sl"
                className="w-10 h-10 bg-stone-800 hover:bg-gold-500 rounded-full flex items-center justify-center transition-colors"
                aria-label="Instagram"
              >
                <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                  <rect x="2" y="2" width="20" height="20" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
                </svg>
              </a>
              <a
                href="https://wa.me/380000000000"
                className="w-10 h-10 bg-stone-800 hover:bg-green-500 rounded-full flex items-center justify-center transition-colors"
                aria-label="WhatsApp"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
                  <path d="M12 0C5.373 0 0 5.373 0 12c0 2.114.554 4.1 1.522 5.83L.057 23.58a.5.5 0 00.604.627l5.87-1.536A11.944 11.944 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.6a9.6 9.6 0 01-4.9-1.343l-.352-.209-3.634.952.97-3.533-.228-.364A9.6 9.6 0 1121.6 12a9.61 9.61 0 01-9.6 9.6z" />
                </svg>
              </a>
              <a
                href="viber://chat?number=380000000000"
                className="w-10 h-10 bg-stone-800 hover:bg-purple-500 rounded-full flex items-center justify-center transition-colors"
                aria-label="Viber"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M11.4 0C5.5 0 1 4.5 1 10.2c0 3 1.3 5.8 3.6 7.7v3.6l3.4-1.9c1 .3 2 .4 3 .4 5.9 0 10.4-4.5 10.4-10.2S17.3 0 11.4 0zm1 14.4c-.5 0-1-.1-1.5-.2l-2.1 1.2v-2.2c-1.6-1.1-2.6-2.9-2.6-4.9 0-3.3 2.8-5.9 6.2-5.9s6.2 2.7 6.2 5.9-2.8 6.1-6.2 6.1z" />
                </svg>
              </a>
            </div>
            <p className="text-stone-500 text-xs mt-4">
              Instagram: @river.rest.sl
            </p>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="py-5 text-center text-stone-600 text-xs">
        <p>© {new Date().getFullYear()} River Rest · Славсько, Карпати · Усі права захищено</p>
        <p className="mt-1 text-stone-700">⚠️ Це демо-сайт для попереднього перегляду клієнтом</p>
      </div>
    </footer>
  )
}

// ─── App ──────────────────────────────────────────────────────────────────────

export default function App() {
  const [bookingCottage, setBookingCottage] = useState(1)
  const bookingRef = useRef(null)

  function handleBook(cottageId) {
    setBookingCottage(cottageId)
    setTimeout(() => {
      document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' })
    }, 50)
  }

  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <About />
        <Cottages onBook={handleBook} />
        <BookingSection initialCottage={bookingCottage} />
        <Food />
      </main>
      <Footer />
    </>
  )
}
