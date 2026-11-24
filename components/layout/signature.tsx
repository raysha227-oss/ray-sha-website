export function Signature({ className = "" }: { className?: string }) {
  return (
    <svg
      className={"signature " + className}
      viewBox="0 0 420 210"
      aria-hidden="true"
      focusable="false"
    >
      <path pathLength="1" d="M66 92 C66 77 167 16 193 31 C224 48 41 167 36 144 C32 125 139 79 159 141 M145 46 Q107 90 14 197 Q35 154 98 88 M307 12 C292 0 206 60 207 70 C210 86 302 68 302 97 C302 119 147 196 136 181 C142 157 267 110 378 94 M400 112 l2 2" />
    </svg>
  );
}
