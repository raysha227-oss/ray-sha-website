import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { PhotoSlider } from "@/components/editorial/photo-slider";
import { galleries } from "@/content/galleries";

export const metadata: Metadata = {
  title: "Pesticide field research",
  description:
    "A short record of agricultural-drone pesticide sampling with university researchers.",
};
export default function PesticidePage() {
  return (
    <div className="site-shell">
      <SiteHeader active="Work" />
      <main id="main-content" tabIndex={-1}>
        <header className="project-summary-heading">
          <a className="personal-link" href="/work#research">
            Back to work
          </a>
          <h1>Pesticide field research.</h1>
          <p>
            Collecting samples with a university research team after
            agricultural-drone spraying.
          </p>
        </header>
        <section className="research-photo-record">
          <PhotoSlider
            label="Pesticide fieldwork"
            photos={galleries.fieldwork}
            priority
          />
          <div className="research-facts">
            <h2 id="sample-graph-title">The fieldwork.</h2>
            <p>
              I worked with researchers under Prof. Zhou at ECUST on pesticide
              deposition, persistence, and environmental impact. Across 14 field
              tests, I helped collect samples from leaves, soil, plastic mulch,
              and the air, then worked on sample extraction and analysis.
            </p>
            <p>
              I also talked with drone operators about their equipment and the
              practical details of spraying.
            </p>
          </div>
        </section>
        <section id="research-note" className="research-short-note">
          <h2 id="record-title">Research record.</h2>
          <p>
            My role: researcher and second author. The work follows where
            residues collect and how long they remain on different surfaces.
          </p>
        </section>
        <aside id="mobile-sensing" className="research-short-note">
          <h2 id="mobile-title">Other work.</h2>
          <a className="personal-link" href="/work/sensor-array">
            Portable sensor array
          </a>
        </aside>
      </main>
      <SiteFooter />
    </div>
  );
}
