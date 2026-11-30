import type { Metadata } from "next";
import { ProjectRecord } from "@/components/editorial/project-record";
import { galleries } from "@/content/galleries";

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
        ["Field tests", "14 · ECUST"],
        ["Hardware", "CoreS3 · SEN66 · BME688 · Jetson"],
      ]}
    >
      <h2 id="sample-graph-title">Active field research &amp; hardware.</h2>
      <p>
        It started in spring 2025, my first time out in the rice fields. Seeing
        strips of plastic mulch laid across the wet ridges stuck with me—and
        because I fly drones, I already knew agricultural spraying drones were
        part of the same system. Curious about where those pesticides actually
        end up, I joined Prof. Zhou’s team at ECUST.
      </p>
      <p>
        Across 14 field tests with the ECUST researchers, I studied
        agricultural-drone pesticide deposition, persistence, and where residues
        collect—collecting samples from leaves, soil, plastic mulch, and the
        air, then working on sample extraction and analysis as second author.
      </p>
      <p>
        Building on that fieldwork, my portable CoreS3 + SEN66 + BME688 + GPS
        platform is actively deployed in 2026 for live particulate, VOC,
        meteorological, and spray-drift telemetry. Learning the industrial
        RS-485 protocol and adapting a wind vane and three-cup anemometer onto
        my own board lets me pair air-quality logs directly with live drift
        context, alongside outdoor dual-node verification tests, an NVIDIA
        Jetson developer kit for edge inference, and QGIS spatial mapping.
      </p>
      <p>
        In this active 2026 build, the field telemetry reliably tracks
        environmental conditions and spray-drift context while ongoing lab
        calibration works toward pesticide-specific signal separation—it has not
        yet demonstrated pesticide-specific detection on its own.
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
