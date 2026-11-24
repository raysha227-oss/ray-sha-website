import { personalGalleries } from "@/content/personal-galleries";
import { JournalPhoto } from "@/components/editorial/journal-photo";
import type { Metadata } from "next";
import { ProjectRecord } from "@/components/editorial/project-record";
import { galleries } from "@/content/galleries";
export const metadata: Metadata = {
  title: "Kirigami robot",
  description:
    "Photographs and a short record of Ray Sha’s flexible kirigami robot.",
};
export default function ProjectPage() {
  return (
    <ProjectRecord
      after={
        <>
          <section className="competition-plates" id="genius-olympiad">
            <h2>Conrad Challenge China &amp; GENIUS Olympiad</h2>
            <div>
              {[
                ...personalGalleries.conrad.slice(1),
                ...personalGalleries.genius,
              ].map((photo) => (
                <JournalPhoto key={photo.src} photo={photo} />
              ))}
            </div>
          </section>
        </>
      }
      number="01"
      title="Kirigami robot"
      photos={galleries.kirigami}
      specs={[
        ["Iterations", "04"],
        ["Material", "Laser-cut PET"],
        ["Role", "Lead designer"],
      ]}
    >
      <h2 id="iterations-title">Four versions.</h2>
      <p>
        I designed and laser-cut PET structures, modelled four iterations, and
        added water-quality and gas sensors. I tested movement in simulated
        environments and confined drainage spaces.
      </p>
      <p>
        The robot uses stretchable kirigami patterns inspired by paper-cutting.
        I worked as lead designer and hardware engineer, and I’m now building
        a new-generation drive head and mounting assembly from custom CAD parts.
      </p>

      <aside className="research-short-note">
        <h2 id="fieldwork-next-title">Project record.</h2>
        <p>
          China International College Students’ Innovation Competition finalist.
        </p>
        <a className="personal-link" href="/off-track#paper-craft">
          Paper craft
        </a>
      </aside>
    </ProjectRecord>
  );
}
