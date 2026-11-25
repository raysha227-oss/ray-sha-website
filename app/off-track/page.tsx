import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { SpreadHeading } from "@/components/editorial/spread-heading";
import { SubjectIndex } from "@/components/editorial/subject-index";
export const metadata = { title: "Off Track" };
export default function IndexPage() {
  return (
    <div className="atlas off-track">
      <SiteHeader active="Off Track" />
      <main id="main-content" tabIndex={-1}>
        <SpreadHeading first="Off" last="track">
          <img
            className="index-banner"
            src="/media/tennis-serve.webp"
            alt="Ray on the daytime tennis court."
          />
        </SpreadHeading>
        <SubjectIndex />
      </main>
      <SiteFooter />
    </div>
  );
}
