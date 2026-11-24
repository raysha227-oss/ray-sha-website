import { Signature } from "@/components/layout/signature";
import { RollingText } from "./rolling-text";
export function SiteFooter() {
  return (
    <footer className="closing">
      {/* Native navigation participates in the document curtain transition. */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a className="footer-signature" href="/" aria-label="Ray Sha home">
        <Signature className="scroll-stroke" /><strong>Keep it <em>simple.</em></strong>
      </a>
      <nav aria-label="Footer navigation"><small>Pages</small>
        {[
          ["Off Track", "/off-track"],
          ["Work", "/work"],
          ["Notes", "/notes"],
          ["About", "/about"],
        ].map(([label, href]) => (
          <a key={href} href={href}>
            <RollingText>{label}</RollingText>
          </a>
        ))}
      </nav>
    <nav aria-label="External links"><small>Links</small><a href="https://raysha1.medium.com/"><RollingText>Medium ↗</RollingText></a></nav><small className="colophon">Ray Sha · Shanghai</small></footer>
  );
}
