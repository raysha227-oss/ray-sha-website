import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { RollingText } from "@/components/layout/rolling-text";
import { Signature } from "@/components/layout/signature";
import {
  HeroCoverReveal,
  DeckMotion,
} from "@/components/editorial/HeroCoverReveal";
import { KineticManifesto } from "@/components/editorial/KineticManifesto";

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
            <small className="hud-index" aria-hidden="true">01 // SH</small>
            <span>Shanghai　31.23° N</span>
            <small>Kirigami · Sensors · Erhu</small>
          </div>
        </section>
        <div className="intro-strip">
          <p>
            Hi, I’m Ray. I build things, paint, play erhu, and take the long way
            home.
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
        <KineticManifesto
          kicker="Shanghai · 31.23° N // On & off the workbench"
          lines={[
            <span key="l1">
              Building <em>correct systems</em>,
            </span>,
            <span key="l2">
              painting <em>landscapes</em>,
            </span>,
            <span key="l3">
              playing <em>erhu</em>, and taking
            </span>,
            <span key="l4">
              the <em>long way</em> home.
            </span>,
          ]}
        />
        <img className="river-break" src="/media/water-independent-river.jpg" alt="River survey landscape" />
        <section className="artifact-band">
          <h2>
            Things in <em>motion</em>
          </h2>
          <div className="artifact-grid">
            {[
              [
                "Kirigami robot",
                "kirigami-pet-flex.jpg",
                "robot-wiring.jpg",
                "/work/kirigami",
              ],
              [
                "Pesticide fieldwork",
                "pesticide-drone-flight.jpg",
                "pesticide-air-samplers.jpg",
                "/work/pesticide-dispersion",
              ],
              [
                "ASB & hosting",
                "welcome-bracelets.jpg",
                "tv-filming-wide.jpg",
                "/work#asb-events",
              ],
              [
                "Ink & paper",
                "kirigami-prototype.jpg",
                "kirigami-pet-body.jpg",
                "/off-track/paintings",
              ],
            ].map(([label, still, action, href], index) => (
              <a key={href} href={href}>
                <div className="artifact-frame">
                  <img src={"/media/" + still} alt="" loading="lazy" />
                  <img src={"/media/" + action} alt="" loading="lazy" />
                  <small aria-hidden="true">{String(index + 1).padStart(2, "0")}</small>
                </div>
                <span>{label} <b>{index === 2 ? "2026" : "2025"}</b></span>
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
              "Environmental work",
              "/work/pesticide-dispersion",
              "pesticide-sampler-check.jpg",
            ],
            ["Hosting & ASB", "/work#asb-events", "asb-backstage-team.jpg"],
            ["Kirigami & sensors", "/work/kirigami", "robot-control-board.jpg"],
            ["Group chat & notes", "/notes#friends", "school-friends.jpg"],
          ].map(([label, href, image], i) => (
            <a className="ledger-row" key={href} href={href}>
              <small>0{i + 1}</small>
              {label}
              <span>↗</span>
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
        <h2 className="deck-title">Everyday <em>frames</em></h2>
        <section className="candid-deck" aria-label="Everyday photographs">
          {[
            ["library-friend.jpg", "At the library"],
            ["cooking.jpg", "In the kitchen"],
            ["asb-outdoor-setup.jpg", "Outdoor setup"],
            ["ride-trees.jpg", "Along the ride"],
            ["tennis-court.jpg", "Evening practice"],
          ].map(([src, caption], i) => (
            <figure
              key={src}
              style={{ "--card": i - 2 } as React.CSSProperties}
            >
              <img src={"/media/" + src} alt={caption} loading="lazy" />
              <figcaption>{caption}</figcaption>
            </figure>
          ))}
        </section>
        <DeckMotion />
      </main>
      <SiteFooter />
    </div>
  );
}
