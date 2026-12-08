import { NextRequest } from "next/server"
import { phpPanel } from "@/lib/panel"

export const dynamic = "force-dynamic"

// 08/12/2026: solo con la sesión del panel (antes cualquiera podía llamar aquí).
export async function POST(req: NextRequest) {
  return phpPanel(req, "update_order", { method: "POST", body: await req.text() })
}
