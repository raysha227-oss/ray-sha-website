import { ArtifactsHall } from "@/components/editorial/ArtifactsHall";
import { BuildSpecs } from "@/components/editorial/BuildSpecs";
import {
  HorizontalScrollGallery,
  type HorizontalReelItem,
} from "@/components/editorial/HorizontalScrollGallery";
import { KineticManifesto } from "@/components/editorial/KineticManifesto";
import { WorkStatStage } from "@/components/editorial/WorkStatStage";

import { galleries } from "@/content/galleries";
import { SpreadHeading } from "@/components/editorial/spread-heading";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { JournalPhoto } from "@/components/editorial/journal-photo";
import { personalGalleries as photos } from "@/content/personal-galleries";

export const metadata: Metadata = {
  title: "Field Work",
  description:
    "A collected record of Ray Sha’s research, engineering, school media, and community activities.",
};

const SEASONS_LEDGER = [
  [
    "2026",
    "Grade 12",
    "ASB President",
    "School-wide Welcome Party & student leadership",
  ],
  [
    "2025",
    "Grade 11",
    "YYGS & SEMT Champion",
    "Innovations in Science & Tech capstone; Mock Trial",
  ],
  [
    "2024",
    "Grade 10",
    "HMUN · ILMUN · WEMUN",
    "Best Large Delegation, Commendation & Honorable Mention",
  ],
  [
    "2023",
    "Grade 09",
    "ASB Secretariat",
    "School TV reporting & WEMUN Honorable Mention",
  ],
] as const;

const REEL_ITEMS: HorizontalReelItem[] = [
  { year: "2026", tag: "Welcome Party", photo: photos.welcome[0] },
  { year: "2026", tag: "ASB Planning", photo: photos.welcome[1] },
  { year: "2025", tag: "SEMT Finals", photo: photos.mockTrial[0] },
  { year: "2025", tag: "Cross-Exam", photo: photos.mockTrial[4] },
  { year: "2025", tag: "PPMT Round", photo: photos.mockTrial[7] },
  { year: "2025", tag: "Team Brief", photo: photos.mockTrial[11] },
  { year: "2024", tag: "Mock Trial", photo: galleries.mockTrial[0] },
  { year: "2024", tag: "Preparation", photo: galleries.mockTrial[1] },
  { year: "2023", tag: "ASB Campaign", photo: galleries.asb[2] },
];

export default function WorkPage() {
  return (
    <div className="atlas">
      <SiteHeader active="Field Work" />
      <main id="main-content" tabIndex={-1} className="work-book">
        <SpreadHeading first="Field" last="work">
          <img
            className="index-banner"
            src="/media/work-field-banner.webp"
            alt="Flooded rice paddies reflecting clouds beneath power lines along the field-study horizon."
          />
        </SpreadHeading>
        <WorkStatStage />

        <section className="seasons-plain" aria-label="Seasons and milestones">
          <div className="seasons-plain-head">
            <small>2023–2026{" // "}Record</small>
            <h2>
              Seasons &amp; <em>milestones</em>
            </h2>
          </div>
          <div className="seasons-table" role="table">
            <div className="seasons-row seasons-th" role="row">
              <span role="columnheader">Year</span>
              <span role="columnheader">Grade</span>
              <span role="columnheader">Role / Honors</span>
              <span role="columnheader">Focus</span>
            </div>
            {SEASONS_LEDGER.map(([year, grade, role, focus]) => (
              <div key={year} className="seasons-row" role="row">
                <strong role="cell">{year}</strong>
                <span role="cell">{grade}</span>
                <span role="cell" className="seasons-role">
                  {role}
                </span>
                <span role="cell" className="seasons-focus">
                  {focus}
                </span>
              </div>
            ))}
          </div>
        </section>

        <HorizontalScrollGallery
          kicker="Scroll to pan // 2023–2026"
          heading="Field & competition highlights"
          items={REEL_ITEMS}
        />

        <ArtifactsHall />

        <BuildSpecs />

        <KineticManifesto />

        <section className="experience">
          <header>
            <small>2022–2026</small>
            <h2>Experience &amp; development</h2>
            <JournalPhoto
              photo={{
                src: "/media/work-experience-ray.webp",
                alt: "Ray looking back with a smile along a Shanghai street.",
                caption: "Out in Shanghai.",
                width: 1024,
                height: 768,
              }}
            />
          </header>
          <div className="milestones-accordion">
            {[
              [
                "ecosoc",
                "2026",
                "ECOSOC Youth Forum 2026",
                "UN Governance & Water Data",
                "Presented on water data equality, interoperability, and decentralized sensing—connecting my kirigami robot, low-cost drones, and edge computing to three governance proposals: a UNEP Global Decentralized Monitoring Standard (2030), an ISO/ITU Open Water Quality Data Protocol (2027), and a UNECE transboundary data-sharing compact.",
              ],
              [
                "asb-events",
                "2023–2026",
                "ASB President",
                "Student Government",
                "Grade 9 Secretariat · Grade 10 Vice President (behind-the-scenes: NYP, SSBS Portrait, Fem Week, Charity Fair) · Grade 11 President (Welcome Party, Summer Bash, Club Fair, Fem Week, Charity Fair) · Grade 12 documentation & handoff.",
              ],
              [
                "club-activities",
                "2024–2026",
                "E# Environmental Club",
                "Field Audits",
                "Four rivers sampled and 22 classrooms audited across campus energy and water monitoring drives.",
              ],
              [
                "school-media",
                "2023–2025",
                "School TV & Portrait",
                "Editorial & Video",
                "26 articles published over two years. Co-founded SSBS Portrait and led campus video production.",
              ],
              [
                "greener-future",
                "2025–2026",
                "Students for a Greener Future",
                "Shanghai Chapter",
                "Chapter President (connected through Terry from YYGS). Shanghai chapter grew to more than 100 students; advocated for Plastic Free July, energy-saving initiatives, and river-cleaning advocacy.",
              ],
              [
                "capstone",
                "2025",
                "YYGS Capstone Lead",
                "Yale IST",
                "Four-person Innovations in Science & Technology capstone at Yale Young Global Scholars.",
              ],
              [
                "debate",
                "2023–2025",
                "Debate & Mock Trial",
                "Competitions",
                "HMUN Best Large Delegation, Oxford BP 4th Speaker, SEMT Champion, ILMUN & WEMUN Honorable Mention.",
              ],
            ].map(([id, year, title, scope, detail]) => (
              <details id={id} key={id} className="work-detail-row">
                <summary>
                  <small>{year}</small>
                  <strong>{title}</strong>
                  <span className="detail-plus" aria-hidden="true">+</span>
                </summary>
                <div className="work-detail-body">
                  <span className="work-detail-scope">{scope}</span>
                  <p>{detail}</p>
                </div>
              </details>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
