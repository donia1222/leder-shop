import { NextRequest } from "next/server"
import { phpPanel } from "@/lib/panel"

export const dynamic = "force-dynamic"

// ¿Sigue válida la sesión? Lo decide el PHP.
export async function GET(req: NextRequest) {
  return phpPanel(req, "panel_sesion", { method: "POST", query: "accion=yo", body: "{}" })
}
