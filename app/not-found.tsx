import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
export default function NotFound() {
  return (
    <div className="atlas">
      <SiteHeader />
      <main id="main-content" className="recovery">
        <p className="eyebrow">404</p>
        <h1>Not found</h1>
        <p className="foundation-summary">
          This page is not part of the archive yet. <a href="/">Return home</a>.
        </p>
      </main>
      <SiteFooter />
    </div>
  );
}
