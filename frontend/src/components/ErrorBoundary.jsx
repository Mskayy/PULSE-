import { Component } from 'react'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, errorMessage: '' }
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected error occurred.',
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-dvh bg-ivory text-charcoal flex items-center justify-center px-6">
          <div className="max-w-md w-full bg-surface border border-beige p-8 text-center space-y-4">
            <p className="text-xs uppercase tracking-[0.18em] text-brown">PULSE</p>
            <h1 className="font-serif text-3xl text-obsidian">Something went wrong</h1>
            <p className="text-sm text-charcoal/80 leading-relaxed">
              We encountered an unexpected issue while loading this page.
            </p>
            <div className="pt-2 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-6 py-2.5 bg-obsidian text-ivory text-sm font-medium hover:bg-charcoal transition-colors duration-200"
              >
                Reload page
              </button>
              <a
                href="/"
                className="px-6 py-2.5 border border-obsidian text-obsidian text-sm font-medium hover:bg-beige/50 transition-colors duration-200"
              >
                Go home
              </a>
            </div>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}
