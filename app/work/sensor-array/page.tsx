import type { Metadata } from "next";
import { ProjectRecord } from "@/components/editorial/project-record";
import { galleries } from "@/content/galleries";
export const metadata: Metadata = {
  title: "Portable sensor array",
  description: "An ongoing portable air-quality sensing build by Ray Sha.",
};
export default function ProjectPage() {
  return (
    <ProjectRecord
      number="03"
      title="Portable sensor array"
      photos={galleries.sensors}
      specs={[
        ["Controller", "CoreS3"],
        ["Sensors", "SEN66 / BME688"],
        ["Stage", "Prototype"],
      ]}
    >
      <h2>The current build.</h2>
      <p>
        I’m combining particulate and gas sensors with GPS, weather data, and
        imaging. The hardware includes a CoreS3, SEN66, and BME688.
      </p>
      <p>
        I’m testing repeated measurements in moving conditions and exploring
        QGIS and AI-assisted processing to interpret the spatial data.
      </p>
      <p>
        The prototype is still being developed. Its air-quality signals have not
        demonstrated pesticide-specific detection.
      </p>

      <aside className="research-short-note">
        <h2>Project aim.</h2>
        <p>
          More affordable, portable equipment for field measurements and
          community science.
        </p>
      </aside>
    </ProjectRecord>
  );
}
