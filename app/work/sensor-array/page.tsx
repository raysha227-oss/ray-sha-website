import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { PhotoSlider } from "@/components/editorial/photo-slider";
import { galleries } from "@/content/galleries";

export const metadata: Metadata = {
  title: "Portable sensor array",
  description: "An ongoing portable air-quality sensing build by Ray Sha.",
};
export default function SensorArrayPage() {
  return (
    <div className="site-shell">
      <SiteHeader active="Work" />
      <main id="main-content" tabIndex={-1}>
        <header className="project-summary-heading">
          <a className="personal-link" href="/work#research">
            Back to work
          </a>
          <h1>Portable sensor array.</h1>
          <p>
            An ongoing build for air-pollution measurements while walking,
            cycling, or travelling in a car.
          </p>
        </header>
        <section className="research-photo-record">
          <PhotoSlider
            label="Portable sensor array"
            photos={galleries.sensors}
            priority
          />
          <div className="research-facts">
            <h2>The current build.</h2>
            <p>
              I’m combining particulate and gas sensors with GPS, weather data,
              and imaging. The hardware includes a CoreS3, SEN66, and BME688.
            </p>
            <p>
              I’m testing repeated measurements in moving conditions and
              exploring QGIS and AI-assisted processing to interpret the spatial
              data.
            </p>
            <p>
              The prototype is still being developed. Its air-quality signals
              have not demonstrated pesticide-specific detection.
            </p>
          </div>
        </section>
        <aside className="research-short-note">
          <h2>Project aim.</h2>
          <p>
            More affordable, portable equipment for field measurements and
            community science.
          </p>
        </aside>
      </main>
      <SiteFooter />
    </div>
  );
}
