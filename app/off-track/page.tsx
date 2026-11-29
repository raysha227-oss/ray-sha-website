import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { OffTrackReel } from "@/components/editorial/OffTrackReel";
import { SubjectIndex } from "@/components/editorial/subject-index";

export const metadata = { title: "After Hours" };

export default function IndexPage() {
  return (
    <div className="atlas off-track">
      <SiteHeader active="After Hours" />
      <main id="main-content" tabIndex={-1}>
        <OffTrackReel />
        <SubjectIndex />
      </main>
      <SiteFooter />
    </div>
  );
}
