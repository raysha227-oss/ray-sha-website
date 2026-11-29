export function RollingText({ children }: { children: string }) {
  return (
    <span className="rolling">
      <span className="sr-only">{children}</span>
      <span className="rolling-visual" aria-hidden="true">
        {Array.from(children, (letter, index) => {
          const ch = letter === " " ? "\u00a0" : letter;
          return (
            <span className="letter" key={index}>
              <i
                style={{ transitionDelay: `${Math.min(index * 16, 180)}ms` }}
                data-letter={ch}
              >
                {ch}
              </i>
            </span>
          );
        })}
      </span>
    </span>
  );
}
