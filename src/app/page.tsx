'use client'
import { useTickets } from "@/hooks"
import { TicketList, MobileFooter,LoadingSpinner, Header } from "@/components"


// REFACTOR: Lógica extraída a useTickets (hooks/useTickets.ts)
// Antes: useState + fetch + handleResolve vivían todos en este archivo.
// Ahora: page.tsx solo orquesta, el hook maneja el estado y los side effects.

// REFACTOR: Componentes extraídos a modules/tickets/components/
// Antes: todo el JSX (header, lista, cards, footer) estaba inline en este archivo.
// Ahora: cada pieza visual tiene su propio componente con responsabilidad única.

// FIX BUG 1: pb-24 en móvil evita que el footer fijo tape el último ticket.
// md:pb-6 restaura el padding normal en desktop donde el footer no existe.

export default function Dashboard() {
  const { tickets, loading, resolvingId, handleResolve } = useTickets()

  if (loading) return <LoadingSpinner />

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="max-w-3xl mx-auto px-4 py-6 pb-24 md:pb-6">
        <TicketList tickets={tickets} resolvingId={resolvingId} onResolve={handleResolve} />
      </main>
      <MobileFooter />
    </div>
  )
}