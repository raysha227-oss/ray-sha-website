import Link from "next/link";
export function SiteFooter() {
  return (
    <footer className="site-footer personal-footer">
      <Link className="footer-name" href="/">
        Ray Sha
      </Link>
      <p>Photographs, conversations, and everyday things.</p>
      <Link href="/work">Work & projects</Link>
    </footer>
  );
}
