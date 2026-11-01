import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { JournalPhoto } from "@/components/editorial/journal-photo";
import { personalGalleries as photos } from "@/content/personal-galleries";
import { activityGroups } from "@/content/activity-events";

export const metadata: Metadata = {
  title: "Work",
  description:
    "A collected record of Ray Sha’s research, engineering, school media, and community activities.",
};
const projects = [
  {
    title: "Kirigami robot",
    body: "A flexible robot, four design iterations, and experiments with water-quality and gas sensors. China International College Students’ Innovation Competition finalist.",
  },
  {
    title: "Pesticide field research",
    body: "Sampling air, leaves, soil, and mulch with a university research team.",
  },
  {
    title: "Portable sensor array",
    body: "An ongoing build for air-pollution measurements with location and weather data.",
  },
];
export default function WorkPage() {
  return (
    <div className="site-shell">
      <SiteHeader active="Work" />
      <main id="main-content" tabIndex={-1} className="journal-work">
        <header className="journal-page-title">
          <h1>
            Some of
            <br />
            <span>my work.</span>
          </h1>
          <p>
            Things built, questions followed,
            <br />
            and work done with other people.
          </p>
        </header>
        <section
          id="research"
          className="work-archive"
          aria-labelledby="research-title"
        >
          <h2 id="research-title">Research & engineering</h2>
          <div>
            {projects.map((project) => (
              <article key={project.title}>
                <h3>{project.title}</h3>
                <p>{project.body}</p>
              </article>
            ))}
          </div>
        </section>
        <section id="school-media" className="work-media">
          <JournalPhoto photo={photos.camera[0]} />
          <div>
            <h2>
              School TV
              <br />& Portrait.
            </h2>
            <p>
              I photograph campus events, write news, and work on our student
              portrait blog. Over two years, I published 26 articles and
              co-founded Portrait.
            </p>
            <p>Quill & Scroll journalism nominee.</p>
          </div>
        </section>
        <section id="asb-events" className="work-archive">
          <h2 id="activity-title">School life, together</h2>
          <div>
            <p>
              I’ve been part of the ASB since Grade 9, first in the Secretariat,
              then as Vice President, and now as President.
            </p>
            <p>
              For the Welcome Party, we made room for different ways of
              socialising: somewhere quiet to talk, a group game, and food and
              drinks.
            </p>
            <details>
              <summary>Events & activities</summary>
              {activityGroups.map((group) => (
                <div key={group.title}>
                  <h3>{group.title}</h3>
                  <dl>
                    {group.events.map(([name, description]) => (
                      <div key={name}>
                        <dt>{name}</dt>
                        <dd>{description}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ))}
            </details>
          </div>
        </section>
        <section id="club-activities" className="work-archive">
          <h2>E# Environmental Club</h2>
          <div>
            <p>
              I founded and lead E#. We’ve sampled four rivers and audited 22
              classrooms, alongside meetings, drone surveys, and environmental
              discussions.
            </p>
            <p>
              After YYGS, I continued environmental advocacy as Shanghai Chapter
              President of Students for a Better Future, expanding the chapter
              to more than 100 students.
            </p>
          </div>
        </section>
        <section className="work-archive">
          <h2>More things I’ve pursued</h2>
          <div>
            <details>
              <summary>Debate, economics & other work</summary>
              <p>
                I take part in Model UN, British Parliamentary debate, and mock
                trial. I also coach cross-examination, objections, and briefs.
              </p>
              <p>
                HMUN China 2024 Best Large Delegation; ILMUN 2024 Commendation;
                WEMUN 2023 and 2024 Honorable Mention; Oxford BP 4th Speaker;
                SEMT Champion.
              </p>
              <p>
                Independent work on environmental discounting and climate
                economics. At YYGS Innovations in Science & Technology, a
                four-member capstone on a fungal gene-editing strategy for
                plastic degradation.
              </p>
              <p>
                Level 10 Chinese painting certification and more than 200 hours
                on paper craft.
              </p>
            </details>
            <a className="journal-link" href="/personal-index#art">
              The personal side of making <span aria-hidden="true">↗</span>
            </a>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
