"use client";

import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="atlas">
      <SiteHeader />
      <main id="main-content" className="recovery">
        <p className="eyebrow">Something went wrong</p>
        <h1>Try again</h1>
        <p className="foundation-summary">
          The page could not be loaded. No information was lost.
        </p>
        <p>
          <button type="button" onClick={reset}>
            Reload this page
          </button>
        </p>
      </main>
      <SiteFooter />
    </div>
  );
}
