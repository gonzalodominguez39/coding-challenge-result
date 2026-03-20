import { AlertCircle, CheckCircle, Clock } from "lucide-react"
import { formatDistanceToNow } from "date-fns"
import { es } from "date-fns/locale"
import type { Ticket } from "@/modules/tickets/types/ticket"

type Props = {
  ticket: Ticket
  resolvingId: string | null
  onResolve: (ticket: Ticket) => void
}

export function TicketCard({ ticket, resolvingId, onResolve }: Props) {
  const isResolved = ticket.status === "Resuelto"
  const isResolving = resolvingId === ticket.id

  return (
    <div
      className={`bg-white rounded-lg shadow-sm border p-5 transition-colors ${
        isResolved ? "border-green-200 bg-green-50/30" : "border-gray-200"
      }`}
    >
      <div className="flex justify-between items-start mb-3">
        <div className="flex gap-2 items-center">
          {ticket.priority === "Urgente" ? (
            <span className="inline-flex items-center gap-1 bg-red-100 text-red-700 text-xs font-semibold px-2.5 py-1 rounded-full">
              <AlertCircle className="w-3 h-3" />
              URGENTE
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 bg-blue-100 text-blue-700 text-xs font-semibold px-2.5 py-1 rounded-full">
              NORMAL
            </span>
          )}
          <span className="text-xs text-gray-500 font-mono bg-gray-100 px-2 py-1 rounded">
            {ticket.companyId}
          </span>
        </div>

        {isResolved ? (
          <span className="flex items-center text-green-600 text-sm font-medium gap-1">
            <CheckCircle className="w-4 h-4" />
            Resuelto
          </span>
        ) : (
          <span className="flex items-center text-orange-500 text-sm font-medium gap-1">
            <Clock className="w-4 h-4" />
            Abierto
          </span>
        )}
      </div>

      <h3 className="text-lg font-semibold text-gray-900 mb-1">{ticket.title}</h3>
      <p className="text-gray-600 text-sm mb-4">{ticket.description}</p>

      <div className="flex justify-between items-center mt-4 pt-4 border-t border-gray-100">
        <span className="text-xs text-gray-400">
          Creado hace {formatDistanceToNow(new Date(ticket.createdAt), { locale: es })}
        </span>

        {!isResolved && (
          <button
            onClick={() => onResolve(ticket)}
            disabled={isResolving}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-md shadow-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {isResolving ? (
              <>
                <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white" />
                Resolviendo...
              </>
            ) : (
              "Resolver Ticket"
            )}
          </button>
        )}
      </div>
    </div>
  )
}
