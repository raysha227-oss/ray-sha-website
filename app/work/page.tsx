import { personalGalleries } from "@/content/personal-galleries";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { ActivityRecord } from "@/components/editorial/activity-record";
import { PhotoSlider } from "@/components/editorial/photo-slider";
import { galleries } from "@/content/galleries";

export const metadata: Metadata = {
  title: "Work",
  description:
    "School media, student events, art, community activities, and research by Ray Sha.",
};
const projects = [
  {
    title: "Kirigami robot",
    href: "/work/kirigami",
    copy: "A flexible robot, four design iterations, and experiments with water-quality and gas sensors.",
  },
  {
    title: "Pesticide field research",
    href: "/work/pesticide-dispersion",
    copy: "Sampling air, leaves, soil, and mulch with a university research team.",
  },
  {
    title: "Portable sensor array",
    href: "/work/sensor-array",
    copy: "An ongoing build for air-pollution measurements with location and weather data.",
  },
];
export default function WorkPage() {
  return (
    <div className="site-shell">
      <SiteHeader active="Work" />
      <main id="main-content" tabIndex={-1}>
        <header className="personal-page-heading">
          <h1>Things I’ve been part of.</h1>
          <p>
            School media, events, conversations, and things made with other
            people.
          </p>
        </header>
        <section id="school-media" className="personal-photo-story">
          <div>
            <h2>School TV & Portrait.</h2>
            <p>
              I photograph campus events, write news, and work on our student
              portrait blog. Sometimes I’m behind the camera; sometimes I’m in
              the group photograph afterward.
            </p>
            <p>
              Over two years, I published 26 articles and co-founded the
              Portrait blog.
            </p>
          </div>
          <PhotoSlider
            label="School media"
            photos={personalGalleries.camera}
            priority
          />
        </section>
        <ActivityRecord />
        <section
          id="club-activities"
          className="personal-photo-story personal-photo-story-reverse"
        >
          <div>
            <h2>E# Environmental Club.</h2>
            <p>
              I founded and lead E#. We’ve sampled four rivers and audited 22
              classrooms, alongside meetings, drone surveys, and environmental
              discussions.
            </p>
            <p>
              We take equipment out together, compare readings, and write up
              what we find.
            </p>
          </div>
          <PhotoSlider label="E# club" photos={galleries.eclub} />
        </section>
        <section className="personal-photo-story">
          <div>
            <h2>Speaking, debating, and mock trial.</h2>
            <p>
              I take part in Model UN, British Parliamentary debate, and mock
              trial. I also coach cross-examination, objections, and briefs.
            </p>
            <p>
              The photographs here include the team, the rounds, and a few
              moments between them.
            </p>
          </div>
          <PhotoSlider label="Mock trial" photos={galleries.mockTrial} />
        </section>
        <section
          className="work-other-interests"
          aria-label="Art and community work"
        >
          <article>
            <h2>Painting & paper craft.</h2>
            <p>
              Chinese landscape and flower-and-bird painting, kirigami
              architecture, and paper planes. I have a Level 10 Chinese painting
              certification and have spent more than 200 hours on paper craft.
            </p>
            <a className="personal-link" href="/personal-index#art">
              The personal side of it
            </a>
          </article>
          <article>
            <h2>Students for a Better Future.</h2>
            <p>
              After YYGS, I continued environmental advocacy as Shanghai Chapter
              President, expanding the chapter to more than 100 students.
            </p>
          </article>
        </section>
        <section
          id="research"
          className="research-shelf"
          aria-labelledby="research-title"
        >
          <h2 id="research-title">Research & engineering.</h2>
          <p>
            A few projects I’ve worked on, collected here for a closer look.
          </p>
          <div className="research-project-list">
            {projects.map((project) => (
              <a key={project.href} href={project.href}>
                <h3>{project.title}</h3>
                <p>{project.copy}</p>
                <span>Open project</span>
              </a>
            ))}
          </div>
          <details className="activity-record-details">
            <summary>A few other activities and recognitions</summary>
            <ul>
              <li>
                Independent work on environmental discounting and climate
                economics.
              </li>
              <li>
                YYGS Innovations in Science & Technology: four-member capstone
                on a fungal gene-editing strategy for plastic degradation.
              </li>
              <li>
                China International College Students’ Innovation Competition
                finalist for the kirigami robot.
              </li>
              <li>
                HMUN China 2024 Best Large Delegation, ILMUN 2024 Commendation,
                and WEMUN 2023 and 2024 Honorable Mention.
              </li>
              <li>Oxford BP 4th Speaker and SEMT Champion.</li>
              <li>Quill & Scroll journalism nominee.</li>
            </ul>
          </details>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
