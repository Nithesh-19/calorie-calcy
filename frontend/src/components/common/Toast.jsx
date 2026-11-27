import { useState, useEffect } from 'react'
import clsx from 'clsx'
import { CheckCircle2, XCircle, AlertTriangle, Info, X } from 'lucide-react'

const icons = {
  success: CheckCircle2,
  error: XCircle,
  warning: AlertTriangle,
  info: Info,
}

const styles = {
  success: 'bg-green-900/80 border-green-500/30 text-green-200',
  error: 'bg-red-900/80 border-red-500/30 text-red-200',
  warning: 'bg-yellow-900/80 border-yellow-500/30 text-yellow-200',
  info: 'bg-blue-900/80 border-blue-500/30 text-blue-200',
}

const iconColors = {
  success: 'text-green-400',
  error: 'text-red-400',
  warning: 'text-yellow-400',
  info: 'text-blue-400',
}

export default function Toast({ message, type = 'info', duration = 4000, onClose }) {
  const [isExiting, setIsExiting] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsExiting(true)
      setTimeout(onClose, 300)
    }, duration)

    return () => clearTimeout(timer)
  }, [duration, onClose])

  const safeType = icons[type] ? type : 'info'
  const Icon = icons[safeType]

  const handleClose = () => {
    setIsExiting(true)
    setTimeout(onClose, 300)
  }

  const displayMessage = typeof message === 'string'
    ? message
    : (message?.message || message?.text || (typeof message === 'object' ? JSON.stringify(message) : String(message ?? '')))

  return (
    <div
      className={clsx(
        'pointer-events-auto flex items-start gap-3 p-4 rounded-xl border backdrop-blur-lg shadow-lg transition-all duration-300',
        styles[safeType],
        isExiting
          ? 'opacity-0 translate-x-full'
          : 'opacity-100 translate-x-0 animate-slide-in-right'
      )}
    >
      <Icon className={clsx('w-5 h-5 mt-0.5 flex-shrink-0', iconColors[safeType])} />
      <p className="text-sm flex-1 leading-snug">{displayMessage}</p>
      <button
        onClick={handleClose}
        className="flex-shrink-0 p-0.5 hover:bg-white/10 rounded transition-colors"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  )
}
