export function CommentIcon({ className = 'size-4' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={`${className} text-ink-muted`}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M21 12a8 8 0 0 1-11.6 7.1L3 20l1-4.6A8 8 0 1 1 21 12Z" />
    </svg>
  )
}
