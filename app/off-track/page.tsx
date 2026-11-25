import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import {
  OffTrackHeroMorph,
  OffTrackReel,
} from "@/components/editorial/OffTrackReel";
import { SpreadHeading } from "@/components/editorial/spread-heading";
import { SubjectIndex } from "@/components/editorial/subject-index";

export const metadata = { title: "After Hours" };

export default function IndexPage() {
  return (
    <div className="atlas off-track">
      <SiteHeader active="After Hours" />
      <main id="main-content" tabIndex={-1}>
        <SpreadHeading first="After" last="hours">
          <OffTrackHeroMorph />
        </SpreadHeading>
        <OffTrackReel />
        <SubjectIndex />
      </main>
      <SiteFooter />
    </div>
  );
}
