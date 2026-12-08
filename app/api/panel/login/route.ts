import { NextRequest, NextResponse } from "next/server"
import { PHP_BASE, COOKIE_PANEL } from "@/lib/panel"

export const dynamic = "force-dynamic"

// 08/12/2026: el login se comprueba en el servidor (panel_sesion.php), nunca en el navegador.
export async function POST(req: NextRequest) {
  let email = "", password = ""
  try {
    const b = await req.json()
    email = typeof b.email === "string" ? b.email : ""
    password = typeof b.password === "string" ? b.password : ""
  } catch {}
  if (!email || !password) {
    return NextResponse.json({ success: false, error: "E-Mail und Passwort angeben" }, { status: 400 })
  }
  try {
    const res = await fetch(`${PHP_BASE}/panel_sesion.php?accion=entrar`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
      cache: "no-store",
    })
    const d = await res.json().catch(() => ({}))
    if (!res.ok || !d.success || !d.token) {
      return NextResponse.json({ success: false, error: d.error || "Anmeldung fehlgeschlagen" }, { status: res.status === 429 ? 429 : 401 })
    }
    const r = NextResponse.json({ success: true, email: d.email })
    r.cookies.set(COOKIE_PANEL, d.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: Number(d.max_age) || 7 * 24 * 3600,
    })
    return r
  } catch {
    return NextResponse.json({ success: false, error: "Server nicht erreichbar" }, { status: 502 })
  }
}
