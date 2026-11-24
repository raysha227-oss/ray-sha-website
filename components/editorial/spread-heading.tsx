export function SpreadHeading({
  first,
  last,
  children,
}: {
  first: string;
  last: string;
  children?: React.ReactNode;
}) {
  return (
    <header className="spread-head">
      <h1>
        {first} <em>{last}</em>
      </h1>
      {children}
    </header>
  );
}
