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
        ["Hardware", "CoreS3 · SEN66 · BME688 · Jetson"],
        ["Field tests", "14 · ECUST"],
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
        Building on that fieldwork, I’m developing the portable Pesticide Array
        combining particulate and gas sensors (CoreS3, SEN66, BME688) with GPS,
        an RS-485 wind vane and anemometer, and wireless telemetry. Learning the
        industrial RS-485 protocol and adapting the wind-speed and direction
        sensors onto my own platform lets me pair air-quality logs with live
        drift context. I run outdoor dual-node verification tests and use an
        NVIDIA Jetson developer kit for edge inference alongside QGIS spatial
        mapping.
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
