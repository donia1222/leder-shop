"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Admin } from "@/components/admin"

export default function AdminSaxPage() {
  const router = useRouter()
  const [isAuthorized, setIsAuthorized] = useState<boolean | null>(null)

  // 08/12/2026: la sesión la confirma el servidor (cookie httpOnly → panel_sesion.php),
  // no el localStorage, que cualquiera puede escribir a mano.
  useEffect(() => {
    fetch("/api/panel/yo", { cache: "no-store" })
      .then((r) => {
        if (r.ok) { setIsAuthorized(true); return }
        localStorage.removeItem("admin-login-state")
        router.replace("/")
      })
      .catch(() => router.replace("/"))
  }, [router])

  if (!isAuthorized) return null

  return <Admin onClose={() => router.push("/")} />
}
