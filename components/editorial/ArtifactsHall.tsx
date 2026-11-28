"use client";
import { useRef, useState } from "react";
import { RollingText } from "../layout/rolling-text";

type ArtifactItem = {
  id: string;
  index: string;
  title: string;
  year: string;
  status: string;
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
    title: "Kirigami Robot",
    year: "2025",
    status: "FINALIST · 4 ITERATIONS",
    subtitle: "Laser-cut PET crawling actuator",
    image: "/media/kirigami-pet-result.jpg",
    alt: "Laser-cut PET kirigami robot body",
    specs: [
      ["Status", "FINALIST · 4 ITERATIONS"],
      ["Material", "Laser-cut PET"],
      ["Role", "Lead designer"],
    ],
    summary:
      "Four laser-cut PET kirigami prototypes built for low-cost environmental pipe and field inspection.",
    href: "/work/kirigami",
    cta: "Open full process",
  },
  {
    id: "pesticide-fieldwork",
    index: "02",
    title: "ECUST Pesticide Fieldwork",
    year: "2025",
    status: "2ND AUTHOR · 14 TESTS",
    subtitle: "Drone drift & tripod air sampling",
    image: "/media/pesticide-tripod-samplers.jpg",
    alt: "Tripod air samplers set up along rice paddies",
    specs: [
      ["Status", "2ND AUTHOR · 14 TESTS"],
      ["Institution", "ECUST"],
      ["Scope", "Leaves, soil, mulch & air"],
    ],
    summary:
      "Fourteen field tests measuring agricultural-drone pesticide deposition, persistence, and spray drift across rice paddies.",
    href: "/work/pesticide-array",
    cta: "Open full process",
  },
  {
    id: "pesticide-array",
    index: "03",
    title: "Pesticide Array",
    year: "2026",
    status: "ACTIVE · 2026",
    subtitle: "CoreS3 · SEN66 · BME688 · GPS telemetry",
    image: "/media/array-readout.jpg",
    alt: "Portable CoreS3 environmental sensor array readout",
    specs: [
      ["Status", "ACTIVE · 2026"],
      ["Hardware", "CoreS3 · SEN66 · BME688"],
      ["Role", "Builder"],
    ],
    summary:
      "Active 2026 portable wireless sensor array logging synchronized PM2.5, VOC, wind, and GPS drift context alongside Jetson edge inference.",
    href: "/work/pesticide-array",
    cta: "Open full process",
  },
  {
    id: "ecosoc",
    index: "04",
    title: "ECOSOC Youth Forum 2026",
    year: "2026",
    status: "YOUTH DELEGATE · 2026",
    subtitle: "Water data equality & decentralized sensing",
    image: "/media/ecosoc-presentation.jpg",
    alt: "Ray presenting the decentralized edge-computing water monitoring framework for ECOSOC Youth Forum 2026",
    specs: [
      ["Status", "YOUTH DELEGATE · 2026"],
      ["Focus", "SDG 6 × SDG 17"],
      ["Proposals", "UNEP · ISO/ITU · UNECE"],
    ],
    summary:
      "Presented decentralized sensing and edge-computing water-monitoring proposals connecting hardware fieldwork to open global standards.",
    href: "/work#ecosoc",
    cta: "Read ECOSOC record",
  },
];

export function ArtifactsHall() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState<ArtifactItem | null>(null);

  function openItem(item: ArtifactItem) {
    setSelected(item);
    dialogRef.current?.showModal();
  }

  function closeDialog() {
    dialogRef.current?.close();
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
          Select any card to inspect the full photograph, technical specs, and
          process record.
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
            <span className="hall-card-index">
              {item.index}
              {" // "}
              {item.year}
            </span>
            <div className="hall-card-img">
              <img src={item.image} alt={item.alt} loading="lazy" />
            </div>
            <div className="hall-card-meta">
              <strong>{item.title}</strong>
              <small>{item.status}</small>
            </div>
          </button>
        ))}
      </div>

      <dialog
        ref={dialogRef}
        className="hall-dialog"
        data-lenis-prevent
        aria-label={selected?.title ?? "Build record details"}
        onClose={() => setSelected(null)}
        onClick={(e) => {
          if (e.target === dialogRef.current) closeDialog();
        }}
      >
        {selected && (
          <div className="hall-dialog-inner">
            <div className="hall-dialog-top">
              <small>
                {selected.index}
                {" // "}
                {selected.status}
              </small>
              <button
                type="button"
                className="hall-close"
                aria-label="Close build details"
                onClick={closeDialog}
              >
                Close ×
              </button>
            </div>
            <div className="hall-dialog-body">
              <img src={selected.image} alt={selected.alt} loading="lazy" />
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
                <a
                  className="pine-pill"
                  href={selected.href}
                  onClick={() => {
                    if (selected.href.startsWith("/work#")) closeDialog();
                  }}
                >
                  <RollingText>{`${selected.cta} →`}</RollingText>
                </a>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
