export default function PulseWordmark({ className = 'h-6 w-auto', inverted = false }) {
  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className={inverted ? 'text-ivory' : 'text-obsidian'}
      >
        <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeWidth="1.25" />
        <path
          d="M6.5 12H9L10.75 7.5L13.25 16.5L15 12H17.5"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span
        className={`font-serif text-2xl tracking-[0.18em] font-medium ${
          inverted ? 'text-ivory' : 'text-obsidian'
        }`}
      >
        PULSE
      </span>
    </span>
  )
}

