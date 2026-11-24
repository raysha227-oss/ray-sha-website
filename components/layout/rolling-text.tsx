export function RollingText({ children }: { children: string }) {
  return (
    <span className="rolling">
      <span className="sr-only">{children}</span>
      <span aria-hidden="true">
        {Array.from(children, (letter, index) => (
          <span className="letter" key={index}>
            <i
              style={{ transitionDelay: index * 15 + "ms" }}
              data-letter={letter}
            >
              {letter === " " ? "\u00a0" : letter}
            </i>
          </span>
        ))}
      </span>
    </span>
  );
}
