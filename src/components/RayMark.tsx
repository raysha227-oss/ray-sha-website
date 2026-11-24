export function RayMark({ className = "" }: { className?: string }) {
  return (
    <svg className={`ray-mark ${className}`} viewBox="0 0 32 32" width="32" height="32" fill="currentColor" stroke="none" aria-hidden="true" focusable="false">
      <path d="M5 14 15 6 19.5 9 5 19Z" />
      <path d="M19.5 9 19.5 14 14 22.8Z" opacity="0.72" />
      <path d="M14 22.8 27 13 27 18.2 18.5 26Z" />
    </svg>
  );
}
