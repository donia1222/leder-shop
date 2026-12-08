// lib/panel.ts — Login de servidor del panel (08/12/2026). SOLO para rutas de servidor.
// La sesión vive en una cookie httpOnly que el JavaScript de la página no puede leer;
// estas rutas la reenvían al PHP como «Authorization: Bearer …» y es el PHP
// (panel_guardia.php) quien decide. Aquí no hay ningún secreto.
import { NextRequest, NextResponse } from "next/server"

export const PHP_BASE = process.env.LEDERSHOP_PHP || "https://web.lweb.ch/ledershop"
export const COOKIE_PANEL = "ls_panel"

export function tokenDe(req: NextRequest): string | null {
  const t = req.cookies.get(COOKIE_PANEL)?.value
  return t && /^[A-Za-z0-9_-]{40,100}$/.test(t) ? t : null
}

export function sinSesion() {
  return NextResponse.json({ success: false, error: "Nicht angemeldet" }, { status: 401 })
}

/** Llama a un PHP del panel con la sesión del usuario. */
export async function phpPanel(req: NextRequest, archivo: string, init: { method: string; query?: string; body?: string }) {
  const token = tokenDe(req)
  if (!token) return sinSesion()
  try {
    const res = await fetch(`${PHP_BASE}/${archivo}.php${init.query ? `?${init.query}` : ""}`, {
      method: init.method,
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: init.method === "GET" ? undefined : init.body,
      cache: "no-store",
    })
    const texto = await res.text()
    let datos: any
    try { datos = JSON.parse(texto) } catch { datos = { success: false, error: "Ungültige Antwort vom Server" } }
    const r = NextResponse.json(datos, { status: res.status })
    if (res.status === 401) r.cookies.delete(COOKIE_PANEL)
    return r
  } catch {
    return NextResponse.json({ success: false, error: "Server nicht erreichbar" }, { status: 502 })
  }
}
