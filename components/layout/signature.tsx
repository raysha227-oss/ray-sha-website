export function Signature({ className = "" }: { className?: string }) {
  return (
    <svg
      className={"signature " + className}
      viewBox="0 0 420 210"
      aria-hidden="true"
      focusable="false"
    >
      <use href="/favicon.svg#handwriting" />
    </svg>
  );
}
