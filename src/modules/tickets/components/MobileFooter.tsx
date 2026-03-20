import { CheckCircle, Clock } from "lucide-react"

export function MobileFooter() {
  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] p-4 flex justify-around items-center z-50">
      <div className="flex flex-col items-center text-blue-600">
        <Clock className="w-6 h-6 mb-1" />
        <span className="text-xs font-medium">Pendientes</span>
      </div>
      <div className="flex flex-col items-center text-gray-400 hover:text-gray-600 transition-colors">
        <CheckCircle className="w-6 h-6 mb-1" />
        <span className="text-xs font-medium">Resueltos</span>
      </div>
    </div>
  )
}
