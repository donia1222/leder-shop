import { NextRequest, NextResponse } from "next/server"
import { phpPanel } from "@/lib/panel"

export const dynamic = "force-dynamic"

// Solo estos PHP del panel; todos exigen la sesión en el servidor (panel_guardia.php).
const PERMITIDOS = new Set(["get_orders", "save_payment_settings"])

type Ctx = { params: Promise<{ archivo: string }> }

async function pasar(req: NextRequest, ctx: Ctx, method: "GET" | "POST") {
  const { archivo } = await ctx.params
  if (!PERMITIDOS.has(archivo)) return NextResponse.json({ success: false, error: "Not found" }, { status: 404 })
  return phpPanel(req, archivo, {
    method,
    query: req.nextUrl.searchParams.toString(),
    body: method === "POST" ? await req.text() : undefined,
  })
}

export const GET = (req: NextRequest, ctx: Ctx) => pasar(req, ctx, "GET")
export const POST = (req: NextRequest, ctx: Ctx) => pasar(req, ctx, "POST")
