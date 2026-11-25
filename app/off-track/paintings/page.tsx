import type { Metadata } from "next";
import { JournalPhoto } from "@/components/editorial/journal-photo";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { paintingCollection } from "@/content/paintings";

export const metadata: Metadata = {
  title: "Chinese paintings",
  description: "Landscapes, flowers, birds, and fruit painted by Ray Sha.",
};

export default function PaintingsPage() {
  return (
    <div className="atlas off-track gallery">
      <SiteHeader active="After Hours" />
      <main id="main-content" tabIndex={-1} className="painting-collection">
        <header className="spread-head">
          <a className="journal-link" href="/off-track#art">
            Back to Art
          </a>
          <h1>
            Chinese <em>paintings</em>
          </h1>
          <nav className="journal-index-nav" aria-label="Painting subjects">
            {paintingCollection.map((group) => (
              <a key={group.id} href={`#${group.id}`}>
                {group.title}
              </a>
            ))}
          </nav>
        </header>
        {paintingCollection.map((group, groupIndex) => (
          <section className="painting-section" id={group.id} key={group.id}>
            <h2>{group.title}</h2>
            <div className="painting-grid">
              {group.photos.map((photo, photoIndex) => {
                const lead = groupIndex === 0 && photoIndex === 0;
                return (
                  <JournalPhoto
                    key={photo.src}
                    photo={photo}
                    previewSrc={photo.src.replace(".webp", "-preview.webp")}
                    priority={lead}
                    className={lead ? "painting-lead" : undefined}
                  />
                );
              })}
            </div>
          </section>
        ))}
        <nav
          className="painting-return"
          aria-label="Leave the painting collection"
        >
          <a className="journal-link" href="/off-track#art">
            Back to Art
          </a>
        </nav>
      </main>
      <SiteFooter />
    </div>
  );
}
