// Dirección de los PHP de la tienda (Hostpoint). En local se puede apuntar a una copia
// con NEXT_PUBLIC_LEDERSHOP_PHP=http://localhost:8099 para probar sin tocar producción.
export const PHP_PUBLIC = process.env.NEXT_PUBLIC_LEDERSHOP_PHP || "https://web.lweb.ch/ledershop"
