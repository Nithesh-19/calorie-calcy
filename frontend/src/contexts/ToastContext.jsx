import { createContext, useContext, useState, useCallback } from 'react'
import Toast from '../components/common/Toast'

const ToastContext = createContext(null)

let toastId = 0

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const addToast = useCallback((messageOrOptions, type = 'info', duration = 4000) => {
    const id = ++toastId
    let messageText = ''
    let toastType = type
    let toastDuration = duration

    if (typeof messageOrOptions === 'object' && messageOrOptions !== null) {
      const raw = messageOrOptions.message ?? messageOrOptions.text ?? messageOrOptions.title
      if (typeof raw === 'string') {
        messageText = raw
      } else if (raw && typeof raw === 'object') {
        messageText = raw.message || raw.code || JSON.stringify(raw)
      } else {
        messageText = String(raw ?? messageOrOptions.code ?? JSON.stringify(messageOrOptions))
      }
      toastType = messageOrOptions.type || type || 'info'
      toastDuration = messageOrOptions.duration || duration
    } else {
      messageText = String(messageOrOptions ?? '')
    }

    setToasts(prev => [...prev, { id, message: messageText, type: toastType, duration: toastDuration }])
    return id
  }, [])

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id))
  }, [])

  const success = useCallback((msg) => addToast(msg, 'success'), [addToast])
  const error = useCallback((msg) => addToast(msg, 'error', 5000), [addToast])
  const warning = useCallback((msg) => addToast(msg, 'warning'), [addToast])
  const info = useCallback((msg) => addToast(msg, 'info'), [addToast])

  return (
    <ToastContext.Provider value={{ addToast, removeToast, success, error, warning, info }}>
      {children}
      {/* Toast container */}
      <div className="fixed top-4 right-4 z-[100] flex flex-col gap-2 max-w-sm w-full pointer-events-none">
        {toasts.map(toast => (
          <Toast
            key={toast.id}
            {...toast}
            onClose={() => removeToast(toast.id)}
          />
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const context = useContext(ToastContext)
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider')
  }
  return context
}

export default ToastContext
