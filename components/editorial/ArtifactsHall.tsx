"use client";
import { useRef, useState } from "react";
import { RollingText } from "../layout/rolling-text";

type ArtifactItem = {
  id: string;
  index: string;
  title: string;
  year: string;
  subtitle: string;
  image: string;
  alt: string;
  specs: [string, string][];
  summary: string;
  href: string;
  cta: string;
};

const ARTIFACTS: ArtifactItem[] = [
  {
    id: "kirigami",
    index: "01",
    title: "Kirigami robot",
    year: "2025",
    subtitle: "Laser-cut PET crawling actuator",
    image: "/media/kirigami-pet-result.jpg",
    alt: "Laser-cut PET kirigami robot body",
    specs: [
      ["Iterations", "04"],
      ["Role", "Lead designer"],
      ["Status", "Finalist"],
    ],
    summary:
      "Four laser-cut PET kirigami prototypes built for low-cost environmental pipe and field inspection.",
    href: "/work/kirigami",
    cta: "Open full process",
  },
  {
    id: "pesticide",
    index: "02",
    title: "Pesticide fieldwork",
    year: "2025",
    subtitle: "Drone drift & tripod air sampling",
    image: "/media/pesticide-tripod-samplers.jpg",
    alt: "Tripod air samplers set up along rice paddies",
    specs: [
      ["Field tests", "14"],
      ["Role", "Second author"],
      ["Institution", "ECUST"],
    ],
    summary:
      "Multi-day paddy fieldwork measuring spray drift dispersion with tripod air samplers and filter prep.",
    href: "/work/pesticide-dispersion",
    cta: "Open full process",
  },
  {
    id: "sensor",
    index: "03",
    title: "Mobile sensor array",
    year: "2025",
    subtitle: "CoreS3 PM2.5, VOC & GPS logger",
    image: "/media/array-readout.jpg",
    alt: "Portable CoreS3 environmental sensor array readout",
    specs: [
      ["Hardware", "CoreS3"],
      ["Role", "Builder"],
      ["Status", "Deployed"],
    ],
    summary:
      "A portable roof-mounted sensor array logging synchronized PM2.5, VOC, humidity, and GPS tracks.",
    href: "/work/sensor-array",
    cta: "Open full process",
  },
  {
    id: "asb",
    index: "04",
    title: "ASB & school media",
    year: "2026",
    subtitle: "Presidency, hosting & Portrait",
    image: "/media/asb-vice-president.jpg",
    alt: "Ray speaking onstage during ASB event",
    specs: [
      ["Articles", "26"],
      ["Role", "ASB President"],
      ["Span", "2023–2026"],
    ],
    summary:
      "From Secretariat and School TV to ASB President—organizing school-wide events and publishing 26 articles.",
    href: "/off-track#asb-events",
    cta: "See onstage frames",
  },
];

export function ArtifactsHall() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState<ArtifactItem>(ARTIFACTS[0]);

  function openItem(item: ArtifactItem) {
    setSelected(item);
    dialogRef.current?.showModal();
  }

  return (
    <section className="artifacts-hall" id="hall-of-builds">
      <div className="hall-head">
        <div>
          <small>Build archive{" // "}Click to inspect</small>
          <h2>
            Builds <em>Hall of Fame</em>
          </h2>
        </div>
        <p>
          Select any build card to inspect the full photograph, technical specs,
          and process record.
        </p>
      </div>

      <div className="hall-grid">
        {ARTIFACTS.map((item) => (
          <button
            key={item.id}
            type="button"
            className="hall-card"
            onClick={() => openItem(item)}
          >
            <span className="hall-card-index">{item.index}</span>
            <div className="hall-card-img">
              <img src={item.image} alt={item.alt} loading="lazy" />
            </div>
            <div className="hall-card-meta">
              <strong>{item.title}</strong>
              <small>{item.year}</small>
            </div>
          </button>
        ))}
      </div>

      <dialog
        ref={dialogRef}
        className="hall-dialog"
        aria-label={selected.title}
        onClick={(e) => {
          if (e.target === dialogRef.current) dialogRef.current?.close();
        }}
      >
        <div className="hall-dialog-inner">
          <div className="hall-dialog-top">
            <small>
              {selected.index}
              {" // "}
              {selected.year}
            </small>
            <button
              type="button"
              className="hall-close"
              onClick={() => dialogRef.current?.close()}
            >
              Close ×
            </button>
          </div>
          <div className="hall-dialog-body">
            <img src={selected.image} alt={selected.alt} />
            <div className="hall-dialog-info">
              <h3>{selected.title}</h3>
              <p className="hall-dialog-sub">{selected.subtitle}</p>
              <dl>
                {selected.specs.map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
              <p>{selected.summary}</p>
              <a className="pine-pill" href={selected.href}>
                <RollingText>{`${selected.cta} →`}</RollingText>
              </a>
            </div>
          </div>
        </div>
      </dialog>
    </section>
  );
}
