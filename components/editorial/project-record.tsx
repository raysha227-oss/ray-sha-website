import { SiteHeader } from "../layout/site-header";
import { SiteFooter } from "../layout/site-footer";
import { RollingText } from "../layout/rolling-text";
import { HorizontalScrollStage } from "./HorizontalScrollStage";
import { JournalPhoto } from "./journal-photo";
import type { GalleryPhoto } from "./photo-slider";

export function ProjectRecord({
  number,
  title,
  specs,
  photos,
  children,
  after,
}: {
  number: "01" | "02" | "03";
  title: string;
  specs: string[][];
  photos: readonly GalleryPhoto[];
  children: React.ReactNode;
  after?: React.ReactNode;
}) {
  return (
    <div className="atlas">
      <SiteHeader active="Field Work" />
      <main className="project" id="main-content" tabIndex={-1}>
        <div className="project-spec">
          <small>
            {number}
            {" // "}
            {
              { "01": "Kirigami", "02": "Pesticide Array", "03": "Sensor" }[
                number
              ]
            }
          </small>
          {specs.map(([label, value]) => (
            <div key={label}>
              <small>{label}</small>
              <strong>{value}</strong>
            </div>
          ))}
        </div>
        <article className="project-intro">
          <a className="return" href="/work#research">
            <RollingText>← Back to Field Work</RollingText>
          </a>
          <h1>{title}</h1>
          {children}
        </article>
        <HorizontalScrollStage
          kicker={`Scroll to pan // ${String(photos.length).padStart(2, "0")} process plates`}
          heading="Build"
          accentHeading="process"
          className="project-hstage"
        >
          {photos.map((p, i) => (
            <div
              id={"step-" + (i + 1)}
              key={p.src}
              className={`hstage-card hstage-project-card ${i % 2 === 1 ? "hstage-offset" : ""}`}
            >
              <small className="hstage-index">
                Step {String(i + 1).padStart(2, "0")}
              </small>
              <JournalPhoto photo={p} priority={i === 0} />
            </div>
          ))}
        </HorizontalScrollStage>
        {after}
      </main>
      <SiteFooter />
    </div>
  );
}
