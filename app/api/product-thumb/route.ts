import { NextRequest, NextResponse } from "next/server"
import sharp from "sharp"

// Returns a square thumbnail of a shop product photo with the white
// margin around the product trimmed away, so the product fills the frame.
// Only photos from the shop's own upload folder are accepted.

const ALLOWED_HOST = "web.lweb.ch"
const ALLOWED_PATH = "/ledershop/"
const SIZE = 600
const PADDING = 24 // px of white kept around the product
const MAX_CACHE = 100

const cache = new Map<string, Buffer>()

export async function GET(req: NextRequest) {
  const src = req.nextUrl.searchParams.get("src") ?? ""

  let url: URL
  try {
    url = new URL(src)
  } catch {
    return NextResponse.json({ error: "invalid src" }, { status: 400 })
  }
  if (url.protocol !== "https:" || url.hostname !== ALLOWED_HOST || !url.pathname.startsWith(ALLOWED_PATH)) {
    return NextResponse.json({ error: "src not allowed" }, { status: 400 })
  }

  let out = cache.get(url.href)
  if (!out) {
    try {
      const res = await fetch(url.href, { cache: "no-store" })
      if (!res.ok) throw new Error(`${res.status}`)
      const input = Buffer.from(await res.arrayBuffer())

      const trimmed = await sharp(input)
        .rotate()
        .flatten({ background: "#ffffff" })
        .trim({ background: "#ffffff", threshold: 30 })
        .toBuffer()

      out = await sharp(trimmed)
        .resize(SIZE - 2 * PADDING, SIZE - 2 * PADDING, { fit: "contain", background: "#ffffff" })
        .extend({ top: PADDING, bottom: PADDING, left: PADDING, right: PADDING, background: "#ffffff" })
        .jpeg({ quality: 82, progressive: true })
        .toBuffer()

      if (cache.size >= MAX_CACHE) cache.delete(cache.keys().next().value as string)
      cache.set(url.href, out)
    } catch {
      // Fall back to the original photo
      return NextResponse.redirect(url.href, 302)
    }
  }

  return new NextResponse(new Uint8Array(out), {
    headers: {
      "Content-Type": "image/jpeg",
      "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
    },
  })
}
