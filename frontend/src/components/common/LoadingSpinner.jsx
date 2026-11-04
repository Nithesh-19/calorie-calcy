import clsx from 'clsx'
import { Flame } from 'lucide-react'

export default function LoadingSpinner({ fullPage = false, size = 'md', text = '' }) {
  const sizes = {
    sm: 'w-5 h-5',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
  }

  const spinner = (
    <div className="flex flex-col items-center gap-3">
      <div className="relative">
        <div
          className={clsx(
            'border-2 border-white/10 border-t-primary rounded-full animate-spin',
            sizes[size]
          )}
        />
        <Flame className="w-3 h-3 text-primary absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
      </div>
      {text && <p className="text-sm text-gray-400 animate-pulse">{text}</p>}
    </div>
  )

  if (fullPage) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-dark/90 backdrop-blur-sm">
        <div className="flex flex-col items-center gap-4">
          <div className="relative">
            <div className="w-16 h-16 border-4 border-white/10 border-t-primary rounded-full animate-spin" />
            <Flame className="w-6 h-6 text-primary absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse" />
          </div>
          <div className="text-center">
            <p className="text-white font-semibold">CALORIE CALCY</p>
            <p className="text-gray-400 text-sm mt-1">{text || 'Loading...'}</p>
          </div>
        </div>
      </div>
    )
  }

  return spinner
}
