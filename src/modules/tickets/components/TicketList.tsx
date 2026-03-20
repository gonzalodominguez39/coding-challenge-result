import type { Ticket } from "@/modules/tickets/types/ticket"
import { TicketCard } from "./TicketCard"

type Props = {
  tickets: Ticket[]
  resolvingId: string | null
  onResolve: (ticket: Ticket) => void
}

export function TicketList({ tickets, resolvingId, onResolve }: Props) {
  if (tickets.length === 0) {
    return (
      <div className="text-center py-10 bg-white rounded-lg shadow-sm border border-gray-100 text-gray-500">
        No hay tickets pendientes. ¡Buen trabajo!
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {tickets.map((ticket) => (
        <TicketCard
          key={ticket.id}
          ticket={ticket}
          resolvingId={resolvingId}
          onResolve={onResolve}
        />
      ))}
    </div>
  )
}
