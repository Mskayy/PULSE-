export function ProductGridSkeleton({ count = 4 }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="bg-surface border border-beige p-5 animate-pulse space-y-4">
          <div className="aspect-[4/3] bg-beige/60 w-full" />
          <div className="h-4 bg-beige/60 w-1/3" />
          <div className="h-6 bg-beige/60 w-2/3" />
          <div className="h-10 bg-beige/60 w-full" />
        </div>
      ))}
    </div>
  )
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="border border-taupe/60 bg-surface p-8 text-center max-w-lg mx-auto my-12 space-y-4">
      <h2 className="font-serif text-2xl text-obsidian">Unable to load content</h2>
      <p className="text-sm text-charcoal/80">{message || 'Please check your connection and try again.'}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="px-6 py-2.5 bg-obsidian text-ivory text-sm font-medium hover:bg-charcoal transition-colors duration-200"
        >
          Try again
        </button>
      )}
    </div>
  )
}

export function EmptyState({ title, description, actionLabel, onAction }) {
  return (
    <div className="border border-beige bg-surface p-10 text-center max-w-lg mx-auto my-12 space-y-4">
      <h2 className="font-serif text-3xl text-obsidian">{title}</h2>
      <p className="text-sm text-charcoal/80">{description}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="px-6 py-2.5 bg-obsidian text-ivory text-sm font-medium hover:bg-charcoal transition-colors duration-200"
        >
          {actionLabel}
        </button>
      )}
    </div>
  )
}

