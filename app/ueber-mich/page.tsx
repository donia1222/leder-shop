"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { useRouter } from "next/navigation"
import { ArrowLeft, ChevronLeft, ChevronRight, Hand, Scissors, Ruler, MessageCircle } from "lucide-react"

// ── Slideshow: the leather-making process ──
// Images live in /public/images/ueber-mich/ (square, 1000x1000)
const SLIDES: { src: string; title: string; text: string }[] = [
  {
    src: "/images/ueber-mich/suisse-1.jpg",
    title: "Der Zuschnitt",
    text: "Mit Messer und Lineal schneide ich jedes Teil exakt zu.",
  },
  {
    src: "/images/ueber-mich/suisse-2.jpg",
    title: "Stichlöcher setzen",
    text: "Mit Hammer und Locheisen schlage ich jedes Stichloch vor.",
  },
  {
    src: "/images/ueber-mich/suisse-3.jpg",
    title: "Von Hand genäht",
    text: "Stich für Stich – mit gewachstem Faden, ganz ohne Maschine.",
  },
  {
    src: "/images/ueber-mich/suisse-4.jpg",
    title: "Zusammensetzen",
    text: "Kartenfächer anpassen, verkleben und sauber ausrichten.",
  },
  {
    src: "/images/ueber-mich/suisse-5.jpg",
    title: "Kanten & Finish",
    text: "Kanten polieren und mit Bienenwachs pflegen – für ein langes Leben.",
  },
  {
    src: "/images/ueber-mich/suisse-6.jpg",
    title: "Das fertige Stück",
    text: "Geprüft, verpackt und bereit – handgemacht in der Schweiz.",
  },
]

const AUTOPLAY_MS = 5000

const DASHED_BOX = {
  border: "2px dashed #8B5E3C",
  boxShadow: "inset 0 0 0 3px var(--box-inset), 0 0 0 1px #C49A6C33",
}

function ProcessSlideshow() {
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  const touchStartX = useRef<number | null>(null)
  const count = SLIDES.length

  const go = useCallback((i: number) => setActive(((i % count) + count) % count), [count])
  const next = useCallback(() => go(active + 1), [go, active])
  const prev = useCallback(() => go(active - 1), [go, active])

  useEffect(() => {
    if (paused) return
    const t = setTimeout(next, AUTOPLAY_MS)
    return () => clearTimeout(t)
  }, [active, paused, next])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") prev()
      if (e.key === "ArrowRight") next()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [prev, next])

  return (
    <div
      className="w-full"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <style>{`@keyframes slideProgress { from { width: 0% } to { width: 100% } }`}</style>

      {/* Main stage */}
      <div
        className="relative w-full aspect-square rounded-3xl overflow-hidden shadow-2xl bg-[#2D1206] select-none"
        onTouchStart={(e) => { touchStartX.current = e.touches[0].clientX }}
        onTouchEnd={(e) => {
          if (touchStartX.current === null) return
          const dx = e.changedTouches[0].clientX - touchStartX.current
          if (Math.abs(dx) > 40) (dx < 0 ? next() : prev())
          touchStartX.current = null
        }}
      >
        {SLIDES.map((s, i) => (
          <div
            key={s.src}
            className="absolute inset-0 transition-opacity duration-1000 ease-out"
            style={{ opacity: i === active ? 1 : 0 }}
            aria-hidden={i !== active}
          >
            {/* Slow Ken-Burns zoom on the active slide */}
            <img
              src={s.src}
              alt={s.title}
              draggable={false}
              className="w-full h-full object-cover ease-out"
              style={{
                transform: i === active ? "scale(1.08)" : "scale(1)",
                transition: `transform ${AUTOPLAY_MS + 1500}ms ease-out`,
              }}
            />
          </div>
        ))}

        {/* Gradient for caption legibility */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent pointer-events-none" />

        {/* Step badge */}
        <div className="absolute top-4 left-4 bg-white/90 dark:bg-[#1a0b04]/90 backdrop-blur-sm rounded-full px-3 py-1 shadow-md">
          <span className="text-[11px] font-black uppercase tracking-[0.2em] text-[#8B5E3C] dark:text-[#C49A6C] tabular-nums">
            Schritt {String(active + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
          </span>
        </div>

        {/* Caption */}
        <div key={active} className="absolute bottom-0 left-0 right-0 p-6 sm:p-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <h3 className="font-script text-white text-4xl sm:text-5xl leading-tight mb-1">{SLIDES[active].title}</h3>
          <p className="text-white/80 text-sm sm:text-base max-w-sm">{SLIDES[active].text}</p>
        </div>

        {/* Arrows */}
        <button
          onClick={prev}
          aria-label="Vorheriges Bild"
          className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/15 hover:bg-white/35 backdrop-blur-sm flex items-center justify-center transition-colors"
        >
          <ChevronLeft className="w-5 h-5 text-white" />
        </button>
        <button
          onClick={next}
          aria-label="Nächstes Bild"
          className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/15 hover:bg-white/35 backdrop-blur-sm flex items-center justify-center transition-colors"
        >
          <ChevronRight className="w-5 h-5 text-white" />
        </button>

        {/* Progress bars */}
        <div className="absolute top-0 left-0 right-0 flex gap-1.5 p-2">
          {SLIDES.map((_, i) => (
            <div key={i} className="flex-1 h-[3px] rounded-full bg-white/25 overflow-hidden">
              <div
                key={i === active ? `a-${active}` : `i-${i}`}
                className="h-full bg-white rounded-full"
                style={
                  i < active
                    ? { width: "100%" }
                    : i === active
                      ? {
                          animation: `slideProgress ${AUTOPLAY_MS}ms linear forwards`,
                          animationPlayState: paused ? "paused" : "running",
                        }
                      : { width: "0%" }
                }
              />
            </div>
          ))}
        </div>
      </div>

      {/* Thumbnails */}
      <div className="mt-4 grid gap-2" style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}>
        {SLIDES.map((s, i) => (
          <button
            key={s.src}
            onClick={() => go(i)}
            aria-label={s.title}
            className={`relative aspect-square rounded-xl overflow-hidden transition-all duration-300 ${
              i === active
                ? "ring-2 ring-[#8B5E3C] ring-offset-2 ring-offset-[#FAF7F4] dark:ring-offset-[#120804] opacity-100"
                : "opacity-50 hover:opacity-90"
            }`}
          >
            <img src={s.src} alt="" className="w-full h-full object-cover" draggable={false} />
          </button>
        ))}
      </div>
    </div>
  )
}

export default function UeberMichPage() {
  const router = useRouter()

  return (
    <div className="min-h-screen bg-[#FAF7F4] dark:bg-[#120804]">

      {/* ── Header ── */}
      <div className="sticky top-0 z-40 bg-white dark:bg-[#1a0b04] border-b border-[#E0E0E0] dark:border-[#3a2010]">
        <div className="container mx-auto px-4 h-16 flex items-center gap-3">
          <button
            onClick={() => router.push("/")}
            aria-label="Zurück zur Startseite"
            className="w-9 h-9 flex items-center justify-center rounded-full border-2 border-[#6B4226]/30 text-[#6B4226] hover:bg-[#6B4226] hover:text-white hover:border-[#6B4226] transition-all flex-shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="w-px h-6 bg-[#E0E0E0]" />
          <div className="px-3 py-1.5 rounded-xl" style={DASHED_BOX}>
            <div className="font-black text-[#2D1206] dark:text-[#C49A6C] text-base leading-tight tracking-tight">Über mich</div>
          </div>
        </div>
      </div>

      {/* ── Intro + slideshow ── */}
      <div className="container mx-auto px-4 lg:px-8 py-12 lg:py-20">
        <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">

          {/* Slideshow */}
          <div className="w-full max-w-md mx-auto lg:max-w-none order-2 lg:order-1">
            <ProcessSlideshow />
          </div>

          {/* Text */}
          <div className="order-1 lg:order-2">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-8 h-px bg-[#8B5E3C]" />
              <span className="text-[#8B5E3C] text-[11px] font-black uppercase tracking-[0.25em]">Der Mensch hinter dem Leder</span>
            </div>

            <h1
              className="font-script text-[#1A1A1A] dark:text-[#FAF7F4] leading-tight mb-6"
              style={{ fontSize: "clamp(2.8rem, 6vw, 4.5rem)" }}
            >
              Grüezi, ich bin <span className="text-[#8B5E3C]">Carlos</span>
            </h1>

            <div className="space-y-4 text-[#555] dark:text-[#D4C0A0] text-base leading-relaxed max-w-xl">
              <p>
                Seit 2015 fertige ich in meiner Werkstatt in Sevelen Taschen, Gürtel,
                Portemonnaies und Accessoires aus echtem Leder – jedes Stück von Hand.
              </p>
              <p>
                Für mich ist Leder mehr als ein Material. Ich wähle jede Haut sorgfältig aus,
                schneide zu, nähe und poliere die Kanten, bis alles stimmt. So entstehen
                Stücke mit Charakter, die mit den Jahren nur schöner werden.
              </p>
              <p>
                Ob Geschenk, Ersatz für ein liebgewonnenes Stück oder eine ganz eigene Idee –
                erzählen Sie mir davon. Ich fertige auch gerne nach Mass.
              </p>
            </div>

            {/* Values */}
            <div className="grid grid-cols-3 gap-3 mt-8 max-w-xl">
              {[
                { icon: Hand, label: "Von Hand gemacht" },
                { icon: Scissors, label: "Echtes Leder" },
                { icon: Ruler, label: "Nach Mass" },
              ].map(({ icon: Icon, label }) => (
                <div
                  key={label}
                  className="flex flex-col items-center text-center gap-2 bg-white dark:bg-[#2D1206] border border-[#E8D9C8] dark:border-[#3a2010] rounded-2xl px-2 py-4"
                >
                  <div className="w-10 h-10 rounded-full bg-[#F5EDE0] dark:bg-[#3D1F0D] flex items-center justify-center">
                    <Icon className="w-5 h-5 text-[#8B5E3C] dark:text-[#C49A6C]" />
                  </div>
                  <span className="text-xs font-bold text-[#2D1206] dark:text-[#FAF7F4]">{label}</span>
                </div>
              ))}
            </div>

            {/* CTAs */}
            <div className="flex flex-wrap gap-3 mt-8">
              <button
                onClick={() => router.push("/#kontakt")}
                className="bg-[#2D1206] hover:bg-[#8B5E3C] text-white font-bold px-7 py-3 text-sm rounded-full inline-flex items-center gap-2 transition-all duration-200 shadow-md"
              >
                <MessageCircle className="w-4 h-4" />
                Kontakt aufnehmen
              </button>
              <button
                onClick={() => router.push("/shop")}
                className="text-[#8B5E3C] font-semibold px-7 py-3 text-sm rounded-full transition-all duration-200 hover:bg-[#F5EDE0] dark:hover:bg-[#2D1206]"
                style={DASHED_BOX}
              >
                Zum Shop →
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
