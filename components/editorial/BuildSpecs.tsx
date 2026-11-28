"use client";
import { useState } from "react";
import { RollingText } from "../layout/rolling-text";
import { BlockWipeReveal } from "./BlockWipeReveal";

type BuildProject = {
  index: string;
  tag: string;
  name: string;
  href: string;
  focus: string;
  status: string;
  specPhoto: string;
  specAlt: string;
  specPosition: string;
  hoverPhoto: string;
  metricLabel: string;
  metricValue: string;
  role: string;
  summary: string;
};

const PROJECTS: readonly BuildProject[] = [
  {
    index: "01",
    tag: "01 // Kirigami",
    name: "Kirigami robot",
    href: "/work/kirigami",
    focus: "Flexible PET · Water and gas sensors",
    status: "FINALIST · 4 ITERATIONS",
    specPhoto: "/media/robot-assembly.jpg",
    specAlt:
      "Flexible corrugated kirigami robot drive head with 3D-printed gear ring and mounted water-quality probe",
    specPosition: "50% 55%",
    hoverPhoto: "/media/robot-pumps.jpg",
    metricLabel: "Iterations",
    metricValue: "04",
    role: "Lead designer",
    summary:
      "Four laser-cut PET prototypes built for confined drainage and waterway inspection, now advancing into a new-generation CAD drive head.",
  },
  {
    index: "02",
    tag: "02 // Pesticide Array",
    name: "Pesticide Array",
    href: "/work/pesticide-array",
    focus: "ECUST fieldwork · CoreS3 · SEN66 · BME688 · Jetson",
    status: "ACTIVE · 2026",
    specPhoto: "/media/array-field-setup.webp",
    specAlt:
      "Ray wiring the portable CoreS3 environmental sensor array on a car roof beside green rice fields",
    specPosition: "50% 25%",
    hoverPhoto: "/media/pesticide-array-roof-ray.jpg",
    metricLabel: "Field tests",
    metricValue: "14 · ECUST",
    role: "Second author & builder",
    summary:
      "Active 2026 field platform pairing particulate, VOC, GPS, and RS-485 wind telemetry with dual-node verification and Jetson edge inference.",
  },
];

export function BuildSpecs() {
  const [active, setActive] = useState(0);
  const [hasSwitched, setHasSwitched] = useState(false);
  const current = PROJECTS[active];

  function selectProject(index: number) {
    if (index !== active) {
      setHasSwitched(true);
      setActive(index);
    }
  }

  return (
    <section className="ledger" id="research">
      <h2>
        Research &amp; <em>engineering</em>
      </h2>
      <BlockWipeReveal>
        <div className="spec-frame">
          <small className="spec-vertical-tag">{current.tag}</small>
          <div
            key={current.index}
            className={hasSwitched ? "spec-copy spec-swap-in" : "spec-copy"}
          >
            <h3>{current.name}</h3>
            <p className="spec-focus">{current.focus}</p>
            <dl>
              <div>
                <dt>{current.metricLabel}</dt>
                <dd>{current.metricValue}</dd>
              </div>
              <div>
                <dt>Role</dt>
                <dd>{current.role}</dd>
              </div>
              <div>
                <dt>Status</dt>
                <dd>
                  <span className="spec-status-badge">{current.status}</span>
                </dd>
              </div>
            </dl>
            <p className="spec-summary">{current.summary}</p>
            <a className="spec-cta" href={current.href}>
              <RollingText>Open full process →</RollingText>
            </a>
          </div>
          <div className="spec-media">
            {PROJECTS.map((project, i) => (
              <img
                key={project.specPhoto}
                src={project.specPhoto}
                alt={i === active ? project.specAlt : ""}
                aria-hidden={i !== active || undefined}
                data-active={i === active ? "true" : "false"}
                style={{ objectPosition: project.specPosition }}
              />
            ))}
          </div>
        </div>
      </BlockWipeReveal>

      <div className="ledger-label" aria-hidden="true">
        <small>No.</small>
        <small>Project</small>
        <small>Focus</small>
        <small>Status</small>
        <small className="ledger-arrow-col">↗</small>
      </div>

      {PROJECTS.map((project, i) => (
        <a
          key={project.href}
          href={project.href}
          className="ledger-row"
          data-active={active === i ? "true" : undefined}
          onFocus={() => selectProject(i)}
          onMouseEnter={() => selectProject(i)}
        >
          <small className="ledger-no">{project.index}</small>
          <strong>{project.name}</strong>
          <span className="ledger-detail">{project.focus}</span>
          <small className="ledger-status">{project.status}</small>
          <span className="ledger-arrow" aria-hidden="true">
            ↗
          </span>
          <img src={project.hoverPhoto} alt="" loading="lazy" />
        </a>
      ))}
    </section>
  );
}
