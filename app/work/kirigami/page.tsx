import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { PhotoSlider } from "@/components/editorial/photo-slider";
import { galleries } from "@/content/galleries";

export const metadata: Metadata = {
  title: "Kirigami robot",
  description:
    "Photographs and a short record of Ray Sha’s flexible kirigami robot.",
};
export default function KirigamiPage() {
  return (
    <div className="site-shell">
      <SiteHeader active="Work" />
      <main id="main-content" tabIndex={-1}>
        <header className="project-summary-heading">
          <a className="personal-link" href="/work#research">
            Back to work
          </a>
          <h1>Kirigami robot.</h1>
          <p>
            A low-cost, flexible robot for narrow drains, riverbanks, and other
            confined spaces.
          </p>
        </header>
        <section className="research-photo-record">
          <PhotoSlider
            label="Kirigami robot"
            photos={galleries.kirigami}
            priority
          />
          <div className="research-facts">
            <h2 id="iterations-title">Four versions.</h2>
            <p>
              I designed and laser-cut PET structures, modelled four iterations,
              and added water-quality and gas sensors. I tested movement in
              simulated environments and confined drainage spaces.
            </p>
            <p>
              The robot uses stretchable kirigami patterns inspired by
              paper-cutting. I worked as lead designer and hardware engineer.
            </p>
          </div>
        </section>
        <aside className="research-short-note">
          <h2 id="fieldwork-next-title">Project record.</h2>
          <p>
            China International College Students’ Innovation Competition
            finalist.
          </p>
          <a className="personal-link" href="/personal-index#art">
            Painting & paper craft
          </a>
        </aside>
      </main>
      <SiteFooter />
    </div>
  );
}
