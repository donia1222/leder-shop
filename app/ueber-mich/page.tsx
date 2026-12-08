"use client"

import { useRouter } from "next/navigation"
import { ArrowLeft, Hand, Scissors, Ruler, MessageCircle } from "lucide-react"

// ── Bild: Carlos in der Werkstatt ──
// 08/12/2026: statt der Slideshow (suisse-1…6) nur noch dieses eine Bild.
const BILD = "/images/ueber-mich/carlos-werkstatt.jpg"

const DASHED_BOX = {
  border: "2px dashed #8B5E3C",
  boxShadow: "inset 0 0 0 3px var(--box-inset), 0 0 0 1px #C49A6C33",
}

function WerkstattBild() {
  return (
    <div className="relative w-full aspect-square rounded-3xl overflow-hidden shadow-2xl bg-[#2D1206]">
      <img
        src={BILD}
        alt="Carlos in seiner Werkstatt in Sax mit einem handgemachten Portemonnaie – Leder-shop.ch"
        width={1000}
        height={1000}
        draggable={false}
        className="w-full h-full object-cover select-none"
      />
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

      {/* ── Intro + Bild ── */}
      <div className="container mx-auto px-4 lg:px-8 py-12 lg:py-20">
        <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">

          {/* Bild */}
          <div className="w-full max-w-md mx-auto lg:max-w-none order-2 lg:order-1">
            <WerkstattBild />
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
                Seit 2015 fertige ich in meiner Werkstatt in Sax Taschen, Gürtel,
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
