import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { RollingText } from "@/components/layout/rolling-text";
import { Signature } from "@/components/layout/signature";
import {
  HeroCoverReveal,
  DeckMotion,
} from "@/components/editorial/HeroCoverReveal";
import { ShanghaiTemp } from "@/components/editorial/ShanghaiTemp";
import { SignatureScrollStage } from "@/components/editorial/SignatureScrollStage";

export default function Home() {
  return (
    <div className="atlas home-canvas">
      <SiteHeader />
      <main id="main-content" tabIndex={-1}>
        <section className="river portrait-cover">
          <img
            src="/media/cover-ray.webp"
            alt="Ray in glasses and a striped shirt."
            fetchPriority="high"
          />
          <HeroCoverReveal />
          <h1>
            Ray <em>Sha</em>
          </h1>
          <div className="river-hud">
            <small className="hud-index" aria-hidden="true">
              01 // SH
            </small>
            <span>
              Shanghai 31.23° N
              <ShanghaiTemp />
            </span>
            <small>Kirigami · Sensors · Erhu</small>
          </div>
        </section>
        <div className="intro-strip">
          <p>
            Hi, I’m Ray. I build things, paint, keep the room warm, and take the
            long way home.
          </p>
          <div>
            <a href="/off-track">
              <RollingText>After Hours</RollingText>
            </a>
            <a href="/work" className="pine-pill">
              <RollingText>Field Work ↗</RollingText>
            </a>
          </div>
        </div>
        <SignatureScrollStage />
        <figure className="river-break-stage">
          <img
            className="river-break"
            src="/media/home-field-break.webp"
            alt="Golden-green rice fields lined by pine trees under a clear sky."
            loading="lazy"
          />
          <figcaption>Xingbang Rice Fields · Songjiang 30.92° N</figcaption>
        </figure>
        <section className="artifact-band">
          <div className="artifact-head">
            <h2>
              Things in <em>motion</em>
            </h2>
            <p>
              Hardware prototypes, field sensors, campus staging, and ink
              studies—hover any plate for the working frame.
            </p>
          </div>
          <div className="artifact-grid">
            {[
              [
                "Kirigami robot",
                "kirigami-pet-flex.jpg",
                "robot-wiring.jpg",
                "/work/kirigami",
                "2025",
              ],
              [
                "Pesticide Array",
                "pesticide-drone-flight.jpg",
                "pesticide-air-samplers.jpg",
                "/work/pesticide-array",
                "2026",
              ],
              [
                "ASB & hosting",
                "welcome-bracelets.jpg",
                "asb-gym-hosting.jpg",
                "/work#asb-events",
                "2025",
              ],
              [
                "Ink & paper",
                "home-ink-lotus.webp",
                "home-ink-woods.webp",
                "/off-track/paintings",
                "2025",
              ],
            ].map(([label, still, action, href, year], index) => (
              <a className="artifact-card" key={href} href={href}>
                <div className="artifact-frame">
                  <img src={"/media/" + still} alt="" loading="lazy" />
                  <img src={"/media/" + action} alt="" loading="lazy" />
                </div>
                <div className="artifact-meta">
                  <small>{String(index + 1).padStart(2, "0")}</small>
                  <span>{label}</span>
                  <b>{year}</b>
                </div>
              </a>
            ))}
          </div>
        </section>
        <section className="build-preview">
          <h2>
            Work &amp; <em>life</em>
          </h2>
          {[
            [
              "Pesticide Array",
              "ACTIVE · 2026",
              "/work/pesticide-array",
              "pesticide-sampler-check.jpg",
            ],
            [
              "Hosting & ASB",
              "CAMPUS · 2025",
              "/work#asb-events",
              "asb-backstage-team.jpg",
            ],
            [
              "Kirigami robot",
              "FINALIST · 4 ITERATIONS",
              "/work/kirigami",
              "robot-control-board.jpg",
            ],
            [
              "Group chat & notes",
              "NOTES · 2026",
              "/notes#friends",
              "school-friends.jpg",
            ],
          ].map(([label, badge, href, image], i) => (
            <a className="ledger-row" key={href} href={href}>
              <small className="bp-index">0{i + 1}</small>
              <strong className="bp-title">{label}</strong>
              <small className="bp-badge">{badge}</small>
              <span className="bp-arrow" aria-hidden="true">
                ↗
              </span>
              <img src={"/media/" + image} alt="" loading="lazy" />
            </a>
          ))}
          <div className="build-preview-foot">
            <Signature className="scroll-stroke" />
            <a className="pine-pill" href="/work">
              <RollingText>View Field Work ↗</RollingText>
            </a>
          </div>
        </section>
        <section className="deck-band" aria-label="Everyday photographs">
          <header className="deck-head">
            <small>After Hours // Everyday</small>
            <h2 className="deck-title">
              Everyday <em>frames</em>
            </h2>
          </header>
          <div className="candid-deck">
            {[
              ["library-friend.jpg", "With Andrea at Yale’s library"],
              ["cooking.jpg", "In the kitchen"],
              ["costco-plushie.jpg", "Costco find (didn’t buy it)"],
              ["ride-trees.jpg", "Along the ride"],
              ["tennis-court.jpg", "Evening practice"],
            ].map(([src, caption], i) => {
              const offset = i - 2;
              return (
                <figure
                  key={src}
                  tabIndex={0}
                  data-card-index={i}
                  style={
                    {
                      "--card": offset,
                      "--abs-card": Math.abs(offset),
                    } as React.CSSProperties
                  }
                >
                  <img src={"/media/" + src} alt={caption} loading="lazy" />
                  <figcaption>{caption}</figcaption>
                </figure>
              );
            })}
          </div>
          <footer className="deck-foot">
            <p>More paintings, notes, and moments after hours</p>
            <nav aria-label="Explore after hours">
              <a href="/off-track">
                <RollingText>After Hours</RollingText>
              </a>
              <a href="/off-track/paintings">
                <RollingText>Paintings</RollingText>
              </a>
              <a href="/notes">
                <RollingText>Notes</RollingText>
              </a>
              <a href="/about">
                <RollingText>About</RollingText>
              </a>
            </nav>
          </footer>
        </section>
        <DeckMotion />
      </main>
      <SiteFooter />
    </div>
  );
}
