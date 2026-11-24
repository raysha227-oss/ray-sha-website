import type { Metadata } from "next";
import { ProjectRecord } from "@/components/editorial/project-record";
import { galleries } from "@/content/galleries";
export const metadata: Metadata = {
  title: "Pesticide field research",
  description:
    "A short record of agricultural-drone pesticide sampling with university researchers.",
};
export default function ProjectPage() {
  return (
    <ProjectRecord
      number="02"
      title="Pesticide field research"
      photos={galleries.fieldwork}
      specs={[
        ["Field tests", "14"],
        ["Team", "ECUST"],
        ["Credit", "Second author"],
      ]}
    >
      <h2 id="sample-graph-title">The fieldwork.</h2>
      <p>
        I worked with researchers under Prof. Zhou at ECUST on pesticide
        deposition, persistence, and where residues collect. Across 14 field
        tests, I helped collect samples from leaves, soil, plastic mulch, and
        the air, then worked on sample extraction and analysis.
      </p>
      <p>
        I also talked with drone operators about their equipment and the
        practical details of spraying.
      </p>

      <section id="research-note" className="research-short-note">
        <h2 id="record-title">Research record.</h2>
        <p>
          My role: researcher and second author. The work follows where residues
          collect and how long they remain on different surfaces.
        </p>
      </section>
      <aside id="mobile-sensing" className="research-short-note">
        <h2 id="mobile-title">Other work.</h2>
        <a className="personal-link" href="/work/sensor-array">
          Portable sensor array
        </a>
      </aside>
    </ProjectRecord>
  );
}
