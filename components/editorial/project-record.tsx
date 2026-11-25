import { SiteHeader } from "../layout/site-header";
import { SiteFooter } from "../layout/site-footer";
import { RollingText } from "../layout/rolling-text";
import { ProcessSteps } from "./process-steps";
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
          <small>{number}{" // "}{{ "01": "Kirigami", "02": "Pesticide", "03": "Sensor" }[number]}</small>
          {specs.map(([label, value]) => (
            <div key={label}>
              <small>{label}</small>
              <strong>{value}</strong>
            </div>
          ))}
        </div>
        <div className="project-split">
          <article>
            <a className="return" href="/work#research">
              <RollingText>← Back to work</RollingText>
            </a>
            <h1>{title}</h1>
            {children}
            <ProcessSteps
              labels={photos.map((photo) => photo.caption || photo.alt)}
            />
          </article>
          <div className="project-plates">
            {photos.map((p, i) => (
              <div id={"step-" + (i + 1)} key={p.src}>
                <small>Step {String(i + 1).padStart(2, "0")}</small>
                <JournalPhoto photo={p} priority={i === 0} />
              </div>
            ))}
          </div>
        </div>
        {after}
      </main>
      <SiteFooter />
    </div>
  );
}
