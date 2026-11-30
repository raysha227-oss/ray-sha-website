import { Signature } from "@/components/layout/signature";
import { RollingText } from "./rolling-text";

export function SiteFooter() {
  return (
    <footer className="closing">
      <svg
        className="closing-arch"
        viewBox="0 0 360 36"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M0 36 C68 36 108 0 180 0 C252 0 292 36 360 36 Z" />
      </svg>
      <div className="closing-card">
        <nav aria-label="Footer navigation">
          <small>Pages</small>
          {[
            ["Home", "/"],
            ["Field Work", "/work"],
            ["After Hours", "/off-track"],
            ["Notes", "/notes"],
            ["About", "/about"],
          ].map(([label, href]) => (
            <a key={href} href={href}>
              <RollingText>{label}</RollingText>
            </a>
          ))}
        </nav>

        <div className="footer-centerpiece">
          {/* Native navigation participates in the document curtain transition. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a className="footer-signature" href="/" aria-label="Ray Sha home">
            <Signature className="scroll-stroke footer-sig-overlap" />
            <strong>
              Keep it <em>simple.</em>
            </strong>
          </a>
          <div className="footer-bust" aria-hidden="true">
            <img
              src="/media/footer-ray.webp"
              alt=""
              width={1100}
              height={1362}
              loading="lazy"
            />
          </div>
          <a className="pine-pill footer-cta" href="/about">
            <RollingText>About Ray ↗</RollingText>
          </a>
        </div>

        <nav aria-label="Archive and external links">
          <small>Archive</small>
          <a href="/work/pesticide-array">
            <RollingText>Pesticide Array</RollingText>
          </a>
          <a href="/work/kirigami">
            <RollingText>Kirigami</RollingText>
          </a>
          <a href="/off-track/paintings">
            <RollingText>Paintings</RollingText>
          </a>
          <a
            href="https://raysha1.medium.com/"
            target="_blank"
            rel="noreferrer"
          >
            <RollingText>Medium ↗</RollingText>
          </a>
        </nav>
      </div>
      <div className="colophon">
        <small>Ray Sha · Shanghai 31.23° N</small>
        <small>Built with simplicity</small>
      </div>
    </footer>
  );
}
