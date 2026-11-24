import type { Metadata } from "next";
import { ProjectRecord } from "@/components/editorial/project-record";
import { JournalPhoto } from "@/components/editorial/journal-photo";
import { galleries } from "@/content/galleries";
import { personalGalleries } from "@/content/personal-galleries";

export const metadata: Metadata = {
  title: "Pesticide Array",
  description:
    "Active field research and portable wireless sensor array work by Ray Sha on agricultural-drone pesticide dispersion and edge inference.",
};

export default function ProjectPage() {
  return (
    <ProjectRecord
      number="02"
      title="Pesticide Array"
      photos={galleries.pesticideArray}
      specs={[
        ["Status", "ACTIVE · 2026"],
        ["Hardware", "CoreS3 · SEN66 · BME688 · Jetson"],
        ["Field tests", "14 · ECUST"],
      ]}
      after={
        <section className="competition-plates" id="water-chemistry">
          <h2>Environmental science lab: COD, BOD &amp; DO</h2>
          <div>
            {personalGalleries.waterChemistry.map((photo) => (
              <JournalPhoto key={photo.src} photo={photo} />
            ))}
          </div>
        </section>
      }
    >
      <h2 id="sample-graph-title">Active field research &amp; hardware.</h2>
      <p>
        I worked with researchers under Prof. Zhou at ECUST on agricultural-drone
        pesticide deposition, persistence, and where residues collect. Across 14
        field tests, I helped collect samples from leaves, soil, plastic mulch,
        and the air, then worked on sample extraction and analysis as second
        author.
      </p>
      <p>
        Building on that fieldwork, I’m developing the portable Pesticide Array
        combining particulate and gas sensors (CoreS3, SEN66, BME688) with GPS,
        weather data, and wireless telemetry. I run outdoor dual-node
        verification tests and use an NVIDIA Jetson developer kit for edge
        inference alongside QGIS spatial mapping.
      </p>
      <p>
        The hardware build is ongoing. Its current air-quality signals measure
        environmental conditions and drift context, and have not yet
        demonstrated pesticide-specific detection.
      </p>

      <aside id="research-note" className="research-short-note">
        <h2 id="record-title">Project aim.</h2>
        <p>
          Lower-cost, portable field instrumentation for environmental
          measurements, spatial mapping, and community science.
        </p>
      </aside>
    </ProjectRecord>
  );
}
