import clsx from 'clsx'

export default function Card({
  children,
  className = '',
  hover = true,
  padding = true,
  glass = false,
  onClick,
  ...props
}) {
  return (
    <div
      onClick={onClick}
      className={clsx(
        'rounded-2xl transition-all duration-300',
        glass
          ? 'glass'
          : 'bg-charcoal/60 border border-white/5',
        hover && 'hover:border-white/10 hover:shadow-card-hover hover:-translate-y-0.5',
        padding && 'p-6',
        onClick && 'cursor-pointer',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

Card.Header = function CardHeader({ children, className = '' }) {
  return (
    <div className={clsx('mb-4', className)}>
      {children}
    </div>
  )
}

Card.Title = function CardTitle({ children, className = '' }) {
  return (
    <h3 className={clsx('text-lg font-semibold text-white', className)}>
      {children}
    </h3>
  )
}

Card.Description = function CardDescription({ children, className = '' }) {
  return (
    <p className={clsx('text-sm text-gray-400 mt-1', className)}>
      {children}
    </p>
  )
}

Card.Body = function CardBody({ children, className = '' }) {
  return (
    <div className={clsx(className)}>
      {children}
    </div>
  )
}

Card.Footer = function CardFooter({ children, className = '' }) {
  return (
    <div className={clsx('mt-4 pt-4 border-t border-white/5', className)}>
      {children}
    </div>
  )
}
