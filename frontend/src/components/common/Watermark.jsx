import { useMemo } from 'react'

const messages = [
  'NO EXCUSES.',
  'STRONGER EVERY DAY.',
  'TRAIN HARD.',
  'CALORIE CALCY.',
  'PUSH YOUR LIMITS.',
  'EARN YOUR BODY.',
  'BE UNSTOPPABLE.',
  'DISCIPLINE = FREEDOM.',
]

export default function Watermark() {
  const message = useMemo(
    () => messages[Math.floor(Math.random() * messages.length)],
    []
  )

  return (
    <div
      className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-10 pointer-events-none select-none"
      aria-hidden="true"
    >
      <p
        className="text-white text-xs sm:text-sm font-black tracking-[0.3em] uppercase"
        style={{ opacity: 0.12 }}
      >
        {message}
      </p>
    </div>
  )
}
