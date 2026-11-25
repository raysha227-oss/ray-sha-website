import type { Metadata } from "next";
import { HorizontalScrollStage } from "@/components/editorial/HorizontalScrollStage";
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
          <HorizontalScrollStage
            key={group.id}
            id={group.id}
            kicker={`Scroll to pan // 0${groupIndex + 1} · ${String(group.photos.length).padStart(2, "0")} works`}
            heading={group.title}
            className="painting-hstage"
          >
            {group.photos.map((photo, photoIndex) => {
              const lead = groupIndex === 0 && photoIndex === 0;
              return (
                <div
                  key={photo.src}
                  className={`hstage-card hstage-painting-card ${photoIndex % 2 === 1 ? "hstage-offset" : ""}`}
                >
                  <small className="hstage-index">
                    {String(photoIndex + 1).padStart(2, "0")}
                  </small>
                  <JournalPhoto
                    photo={photo}
                    previewSrc={photo.src.replace(".webp", "-preview.webp")}
                    priority={lead}
                  />
                </div>
              );
            })}
          </HorizontalScrollStage>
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
