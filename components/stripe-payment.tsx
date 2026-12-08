"use client"

// 08/12/2026: Kartenzahlung neu.
// - Der öffentliche Stripe-Schlüssel kommt aus dem Panel (get_payment_settings.php).
// - Der Betrag kommt NICHT aus dem Browser: zuerst wird die Bestellung gespeichert
//   (add_order.php rechnet den Preis selbst), dann erstellt pago_stripe.php die Zahlung
//   für genau diesen Betrag, und nach der Zahlung fragt pago_stripe.php bei Stripe nach,
//   bevor die Bestellung als bezahlt gilt.

import { useMemo, useRef, useState } from "react"
import { loadStripe } from "@stripe/stripe-js"
import { Elements, CardElement, useStripe, useElements } from "@stripe/react-stripe-js"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { CreditCard, Shield, CheckCircle, AlertCircle, Lock } from "lucide-react"
import { PHP_PUBLIC } from "@/lib/php-base"

export type PedidoStripe = { orderNumber: string; pagoToken: string; createdAt?: string }

interface StripePaymentProps {
  publishableKey: string
  amount: number
  customerInfo: { firstName: string; lastName: string; email: string; address: string; city: string; postalCode: string }
  crearPedido: () => Promise<PedidoStripe>
  onSuccess: (pedido: PedidoStripe) => void
  onError: (error: string) => void
  disabled?: boolean
}

async function pagoStripe(accion: "crear" | "confirmar", p: PedidoStripe) {
  const res = await fetch(`${PHP_PUBLIC}/pago_stripe.php`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ accion, pedido: p.orderNumber, token: p.pagoToken }),
  })
  const d = await res.json().catch(() => ({}))
  return { ok: res.ok && d.success, d }
}

const StripeCheckoutForm = ({ amount, customerInfo, crearPedido, onSuccess, onError, disabled }: Omit<StripePaymentProps, "publishableKey">) => {
  const stripe = useStripe()
  const elements = useElements()
  const pedidoRef = useRef<PedidoStripe | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [paymentStatus, setPaymentStatus] = useState<"idle" | "processing" | "success" | "error">("idle")
  const [errorMessage, setErrorMessage] = useState("")
  const [cardholderName, setCardholderName] = useState("")
  // Si no escribe otro nombre, se usa el de la dirección
  const nombreTarjeta = cardholderName.trim() || `${customerInfo.firstName} ${customerInfo.lastName}`.trim()

  const fallo = (msg: string) => {
    setPaymentStatus("error")
    setErrorMessage(msg)
    onError(msg)
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!stripe || !elements || disabled || isProcessing) return

    setIsProcessing(true)
    setPaymentStatus("processing")
    setErrorMessage("")

    try {
      // 1. Bestellung speichern (nur einmal, auch wenn die Karte beim ersten Mal abgelehnt wird)
      if (!pedidoRef.current) pedidoRef.current = await crearPedido()
      const pedido = pedidoRef.current

      // 2. Zahlung für den Betrag der gespeicherten Bestellung anlegen
      const c = await pagoStripe("crear", pedido)
      if (!c.ok) return fallo(c.d.error || "Die Zahlung konnte nicht gestartet werden")
      if (c.d.yaPagado) { setPaymentStatus("success"); onSuccess(pedido); return }

      // 3. Karte belasten (3-D Secure öffnet Stripe selbst)
      const { error, paymentIntent } = await stripe.confirmCardPayment(c.d.clientSecret, {
        payment_method: {
          card: elements.getElement(CardElement)!,
          billing_details: {
            name: nombreTarjeta,
            email: customerInfo.email,
            address: { line1: customerInfo.address, city: customerInfo.city, postal_code: customerInfo.postalCode },
          },
        },
      })
      if (error) return fallo(error.message || "Die Karte wurde abgelehnt")
      if (paymentIntent?.status !== "succeeded") return fallo("Die Zahlung ist noch nicht abgeschlossen")

      // 4. Beim Server bestätigen lassen (fragt selbst bei Stripe nach)
      let conf = await pagoStripe("confirmar", pedido)
      if (!conf.ok) {
        await new Promise((r) => setTimeout(r, 1500))
        conf = await pagoStripe("confirmar", pedido)
      }
      if (!conf.ok) {
        return fallo(`Ihre Zahlung ist eingegangen, die Bestätigung hat aber nicht geklappt. Bitte melden Sie sich mit der Bestellnummer ${pedido.orderNumber} – es wird nichts doppelt abgebucht.`)
      }
      setPaymentStatus("success")
      onSuccess(pedido)
    } catch (err: any) {
      fallo(err?.message || "Unerwarteter Fehler bei der Zahlung")
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <div className="space-y-4">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="cardholderName" className="text-sm font-medium text-gray-700 dark:text-[#D4C0A0]">
            Name auf der Karte
          </Label>
          <Input
            id="cardholderName"
            type="text"
            value={cardholderName}
            onChange={(e) => setCardholderName(e.target.value)}
            placeholder={nombreTarjeta || "Vollständiger Name wie auf der Karte"}
            disabled={disabled || isProcessing}
            className="w-full bg-white text-black"
          />
        </div>

        <div className="p-4 border border-gray-300 rounded-lg bg-white shadow-sm">
          <CardElement
            options={{
              style: {
                base: { fontSize: "16px", color: "#2D1206", "::placeholder": { color: "#aab7c4" } },
                invalid: { color: "#9e2146" },
              },
              hidePostalCode: true,
            }}
          />
        </div>

        {paymentStatus === "error" && errorMessage && (
          <div className="flex items-start space-x-2 text-red-600 bg-red-50 p-3 rounded-lg border border-red-200">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span className="text-sm">{errorMessage}</span>
          </div>
        )}

        {paymentStatus === "success" && (
          <div className="flex items-center space-x-2 text-green-600 bg-green-50 p-3 rounded-lg border border-green-200">
            <CheckCircle className="w-4 h-4 flex-shrink-0" />
            <span className="text-sm">Zahlung erfolgreich abgeschlossen!</span>
          </div>
        )}

        <Button
          type="submit"
          disabled={!stripe || isProcessing || paymentStatus === "success" || disabled || !nombreTarjeta}
          className="w-full min-h-14 h-auto py-3 text-base font-bold bg-[#2D1206] hover:bg-[#8B5E3C] text-white disabled:opacity-50"
        >
          {isProcessing ? (
            <><div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>Zahlung wird verarbeitet…</>
          ) : paymentStatus === "success" ? (
            <><CheckCircle className="w-4 h-4 mr-2" />Zahlung abgeschlossen</>
          ) : (
            <><CreditCard className="w-4 h-4 mr-2" />{amount.toFixed(2)} CHF mit Karte bezahlen</>
          )}
        </Button>
      </form>

      <div className="bg-gray-50 dark:bg-[#2D1206] rounded-lg p-4 space-y-2">
        <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-[#D4C0A0]">
          <Shield className="w-4 h-4 text-green-600" />
          <span className="font-medium">Sichere Zahlung über Stripe</span>
        </div>
        <div className="text-xs text-gray-500 dark:text-[#A89070] space-y-1">
          <div className="flex items-center space-x-1"><Lock className="w-3 h-3" /><span>Verschlüsselt – Ihre Kartendaten gehen direkt an Stripe, nicht an uns</span></div>
          <div>• Visa, Mastercard, American Express</div>
          <div>• 3-D Secure</div>
        </div>
      </div>
    </div>
  )
}

export function StripePayment({ publishableKey, ...props }: StripePaymentProps) {
  const stripePromise = useMemo(() => (publishableKey ? loadStripe(publishableKey) : null), [publishableKey])

  if (!stripePromise) {
    return (
      <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
        <div className="flex items-center space-x-2 text-red-600">
          <AlertCircle className="w-4 h-4" />
          <span className="text-sm font-medium">Kartenzahlung ist im Moment nicht verfügbar</span>
        </div>
      </div>
    )
  }

  return (
    <Elements stripe={stripePromise} options={{ locale: "de" }}>
      <StripeCheckoutForm {...props} />
    </Elements>
  )
}
