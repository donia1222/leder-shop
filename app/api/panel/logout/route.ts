import { NextRequest, NextResponse } from "next/server"
import { PHP_BASE, COOKIE_PANEL, tokenDe } from "@/lib/panel"

export const dynamic = "force-dynamic"

export async function POST(req: NextRequest) {
  const token = tokenDe(req)
  if (token) {
    await fetch(`${PHP_BASE}/panel_sesion.php?accion=salir`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    }).catch(() => {})
  }
  const r = NextResponse.json({ success: true })
  r.cookies.delete(COOKIE_PANEL)
  return r
}
