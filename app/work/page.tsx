import {BuildSpecs} from "@/components/editorial/BuildSpecs";
import {BlockWipeReveal} from "@/components/editorial/BlockWipeReveal";

import { galleries } from "@/content/galleries";
import { SpreadHeading } from "@/components/editorial/spread-heading";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { JournalPhoto } from "@/components/editorial/journal-photo";
import { personalGalleries as photos } from "@/content/personal-galleries";


export const metadata: Metadata = {
  title: "Work",
  description:
    "A collected record of Ray Sha’s research, engineering, school media, and community activities.",
};
export default function WorkPage() {
  return (
    <div className="atlas">
      <SiteHeader active="Work" />
      <main id="main-content" tabIndex={-1} className="work-book">
        <SpreadHeading first="Selected" last="work">
          <img className="index-banner" src="/media/robot-assembly.jpg" alt="The kirigami robot in the field." />
        </SpreadHeading>
        <div className="work-stats">
          {[
            ["02", "Core builds"],
            ["14", "Field tests"],
            ["26", "Published articles"],
          ].map(([n, label]) => (
            <div key={label}>
              <b>{n}</b>
              <small>{label}</small>
            </div>
          ))}
        </div>
        <BuildSpecs/>
        <section className="motto"><BlockWipeReveal><small>Design premise // Systems &amp; friction</small><blockquote>Technology is not a magic wand to fix politics. But by designing correct systems that are cheaper/easier, we lower the economic friction of doing the right thing.</blockquote></BlockWipeReveal></section>
        <section className="experience"><header><small>2022–2026</small><h2>Experience &amp; development</h2><JournalPhoto photo={{src:"/media/work-experience-ray.webp",alt:"Ray looking back with a smile along a Shanghai street.",caption:"Out in Shanghai.",width:1024,height:768}}/></header><div className="milestones">{[
          ["ecosoc","ECOSOC Youth Forum 2026","Presented on water data equality, interoperability, and decentralized sensing—connecting my kirigami robot, low-cost drones, and edge computing to three governance proposals: a UNEP Global Decentralized Monitoring Standard (2030), an ISO/ITU Open Water Quality Data Protocol (2027), and a UNECE transboundary data-sharing compact."],
          ["asb-events","ASB President","Grade 9 Secretariat · Grade 10 Vice President (behind-the-scenes: NYP, SSBS Portrait, Fem Week, Charity Fair) · Grade 11 President (Welcome Party, Summer Bash, Club Fair, Fem Week, Charity Fair) · Grade 12 documentation & handoff."],
          ["club-activities","E# Environmental Club","Four rivers sampled and 22 classrooms audited."],
          ["school-media","School TV & Portrait","26 articles over two years. Co-founded Portrait."],
          ["greener-future","Students for a Greener Future","Chapter President (connected through Terry from YYGS). Shanghai chapter grew to more than 100 students; advocated for Plastic Free July, energy-saving initiatives, and river-cleaning advocacy."],
          ["capstone","YYGS capstone lead","2025 · Four-person science and technology capstone."],
          ["debate","Debate & mock trial","2023–2025 · WEMUN honors and SEMT champion."]
        ].map(([id,title,detail])=><article id={id} key={id}><h3>{title}</h3><p>{detail}</p></article>)}</div></section>
        <section className="seasons">{[
          ["2026","12","ECOSOC Youth Forum 2026 presentation on decentralized water sensing & data governance, ASB documentation and handoff, and active Pesticide Array verification and Jetson edge inference.",photos.ecosoc],
          ["2025","11","ASB President (Welcome Party, Summer Bash, Club Fair, Fem Week, and Charity Fair), Yale Young Global Scholars, and SEMT mock trial.",[...photos.welcome,photos.yygs[7],photos.mockTrial[0],photos.mockTrial[4]]],
          ["2024","10","ASB Vice President (behind-the-scenes work on New Year Party, organizing SSBS Portrait, Fem Week, and Charity Fair), HMUN China Best Large Delegation, ILMUN Commendation, and WEMUN Honorable Mention.",galleries.mockTrial.slice(0,3)],
          ["2023","9","ASB Secretariat and WEMUN Honorable Mention.",[]]
        ].map(([year,grade,detail,images])=><details key={String(year)}><summary>{String(year)} · Grade {String(grade)}</summary><p>{String(detail)}</p>{Array.isArray(images)&&images.length>0&&<div className="year-strip">{images.map(photo=><JournalPhoto key={photo.src} photo={photo}/>)}</div>}</details>)}</section>
        <section id="mock-trial" className="community-row">
          <div className="community-frames">
            <div className="trial-highlights">
              {[0, 4, 7, 11].map((i) => (
                <JournalPhoto key={i} photo={photos.mockTrial[i]} />
              ))}
            </div>
            <details>
              <summary>More mock trial photos</summary>
              <div className="trial-highlights">
                {photos.mockTrial
                  .filter((_, i) => ![0, 4, 7, 11].includes(i))
                  .map((photo) => (
                    <JournalPhoto key={photo.src} photo={photo} />
                  ))}
              </div>
            </details>
          </div>
          <div>
            <h2>More things I’ve pursued</h2>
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
            <a className="journal-link" href="/off-track#art">
              The personal side of making <span aria-hidden="true">↗</span>
            </a>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
