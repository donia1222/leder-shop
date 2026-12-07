"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { ArrowRight, Images } from "lucide-react"

// Fallback if the shop's products can't be loaded
const FALLBACK_PREVIEW = [
  "/images/ledershop/417b9c50-f89d-4d06-a161-69564f8f82ae.JPG",
  "/images/ledershop/12cb7965-db69-469c-834e-5ed34b377792.JPG",
  "/images/ledershop/c02832ce-6513-4994-ba9e-e79b758de2ba.JPG",
  "/images/ledershop/588ac1f5-d4cf-4171-a057-4bf8c45a227b.JPG",
]

interface Product { id: number; name?: string; image_url?: string; image_urls?: (string | null)[] }
type Preview = { id: string; src: string; alt: string }

const LAST_SHOWN_KEY = "gallery-banner-last"

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// Leather-toned backdrop: product photos have white backgrounds, which
// `mix-blend-multiply` turns into this warm brown.
const LEATHER_BG = "radial-gradient(circle at 50% 40%, #E6C9A0 0%, #C99A68 70%, #A9774A 100%)"

export function GalleryBanner() {
  const router = useRouter()
  const [preview, setPreview] = useState<Preview[] | null>(null)

  // Pick 4 random shop products (main photo), avoiding the ones shown last time
  useEffect(() => {
    const fallback = () => setPreview(FALLBACK_PREVIEW.map(src => ({ id: src, src, alt: "" })))
    fetch("/api/products")
      .then(r => r.json())
      .then(data => {
        const all: Preview[] = (data?.products ?? [])
          .map((p: Product) => ({ id: String(p.id), src: p.image_url || p.image_urls?.find(Boolean) || "", alt: p.name ?? "" }))
          .filter((p: Preview) => p.src)
        if (all.length < 4) return fallback()

        let last: string[] = []
        try { last = JSON.parse(localStorage.getItem(LAST_SHOWN_KEY) || "[]") } catch {}
        const fresh = shuffle(all.filter(p => !last.includes(p.id)))
        const pick = [...fresh, ...shuffle(all.filter(p => last.includes(p.id)))].slice(0, 4)

        try { localStorage.setItem(LAST_SHOWN_KEY, JSON.stringify(pick.map(p => p.id))) } catch {}
        setPreview(pick)
      })
      .catch(fallback)
  }, [])

  // Trimmed, square version of a shop photo (falls back to the original on error)
  const thumbSrc = (src: string) =>
    src.startsWith("https://web.lweb.ch/") ? `/api/product-thumb?src=${encodeURIComponent(src)}` : src

  const TEXTURE =
    "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23C49A6C' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")"

  return (
    <section className="bg-white dark:bg-[#1a0b04] border-t border-[#E0E0E0] dark:border-[#3a2010] py-12">
      <div className="container mx-auto px-4">
        <button
          onClick={() => router.push("/galerie")}
          className="w-full group relative overflow-hidden rounded-3xl text-left transition-all hover:shadow-2xl duration-300 bg-[#2D1206]"
        >
          {/* Subtle texture overlay */}
          <div className="absolute inset-0 opacity-20" style={{ backgroundImage: TEXTURE }} />

          <div className="relative z-10 grid lg:grid-cols-[minmax(0,1fr)_minmax(0,560px)] gap-8 lg:gap-14 items-center p-6 sm:p-10 lg:p-12">

            {/* Left: text + CTA */}
            <div className="text-center lg:text-left">
              <div className="inline-flex items-center gap-2 bg-[#C49A6C]/20 border border-[#C49A6C]/30 rounded-full px-4 py-1.5 mb-5">
                <Images className="w-3.5 h-3.5 text-[#C49A6C]" />
                <span className="text-[#C49A6C] text-[11px] font-bold uppercase tracking-widest">Fotogalerie</span>
              </div>

              <h2
                className="font-black text-white leading-tight tracking-tight mb-4"
                style={{ fontSize: "clamp(1.8rem, 3.8vw, 2.8rem)", letterSpacing: "-0.02em" }}
              >
                Unsere Galerie
                <span className="block text-[#C49A6C]">Handwerk in Bildern</span>
              </h2>

              <p className="text-white/60 text-sm sm:text-base leading-relaxed max-w-md mx-auto lg:mx-0">
                Entdecke unsere Lederarbeiten — von der Werkstatt bis zum fertigen Stück. Echte Fotos, echte Qualität.
              </p>

              <div className="mt-8 inline-flex items-center gap-2 bg-[#C49A6C] group-hover:bg-white text-[#2D1206] font-black text-sm px-7 py-3.5 rounded-2xl transition-colors duration-300 shadow-lg whitespace-nowrap">
                <Images className="w-4 h-4" />
                Galerie öffnen
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>

            {/* Right: 2x2 product photos, large */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              {[0, 1, 2, 3].map(i => (
                <div
                  key={i}
                  className={`relative aspect-square rounded-2xl overflow-hidden shadow-xl ring-1 ring-black/10 transition-transform duration-500 ${
                    i % 2 === 0 ? "group-hover:-rotate-1" : "group-hover:rotate-1"
                  } group-hover:scale-[1.02]`}
                  style={{ background: LEATHER_BG, transitionDelay: `${i * 60}ms` }}
                >
                  {preview ? (
                    <>
                      <img
                        key={preview[i].src}
                        src={thumbSrc(preview[i].src)}
                        alt={preview[i].alt}
                        className="w-full h-full object-contain mix-blend-multiply animate-in fade-in duration-500"
                        onError={e => {
                          const img = e.target as HTMLImageElement
                          if (img.src !== preview[i].src) img.src = preview[i].src
                          else img.style.display = "none"
                        }}
                      />
                      {preview[i].alt && (
                        <span className="absolute left-2.5 bottom-2.5 max-w-[calc(100%-20px)] truncate bg-[#2D1206]/85 backdrop-blur-sm text-white text-[11px] sm:text-xs font-semibold px-2.5 py-1 rounded-full">
                          {preview[i].alt}
                        </span>
                      )}
                    </>
                  ) : (
                    <div className="w-full h-full bg-[#2D1206]/20 animate-pulse" />
                  )}
                </div>
              ))}
            </div>

          </div>
        </button>
      </div>
    </section>
  )
}
