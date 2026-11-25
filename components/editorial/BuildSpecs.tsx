"use client";
import {useState} from "react";
import {RollingText} from "../layout/rolling-text";
import {BlockWipeReveal} from "./BlockWipeReveal";
const projects = [
  [
    "Pesticide Array",
    "/work/pesticide-array",
    "ECUST fieldwork · CoreS3 · SEN66 · BME688 · Jetson",
    "ACTIVE · 2026",
    "pesticide-array-roof-ray",
  ],
  [
    "Kirigami robot",
    "/work/kirigami",
    "Flexible PET · Water and gas sensors",
    "Finalist · 4 Iterations",
    "kirigami-head-probe",
  ],
] as const;

export function BuildSpecs() {
  const [active, setActive] = useState(0);
  const [name, href, focus, status, image] = projects[active];
  const specs = [
    [
      "Field tests",
      "14",
      "Second author & builder",
      "Ongoing agricultural-drone pesticide fieldwork, dual-node wireless sensor array verification, and Jetson edge inference.",
    ],
    [
      "Iterations",
      "04",
      "Lead designer",
      "Four laser-cut PET prototypes for environmental inspection, now in Grade 11 new-gen development.",
    ],
  ][active];
  return (
    <section className="ledger" id="research">
      <h2>
        Research &amp; <em>engineering</em>
      </h2>
      <BlockWipeReveal key={active}>
        <div className="spec-frame">
          <small>
            0{active + 1}
            {" // "}
            {["Pesticide Array", "Kirigami"][active]}
          </small>
          <div>
            <h3>{name}</h3>
            <p>{focus}</p>
            <dl>
              {[
                [specs[0], specs[1]],
                ["Role", specs[2]],
                ["Status", status],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd className={v.includes("ACTIVE") ? "status-active" : undefined}>
                    {v}
                  </dd>
                </div>
              ))}
            </dl>
            <p>{specs[3]}</p>
            <a href={href}>
              <RollingText>Open full process →</RollingText>
            </a>
          </div>
          <img src={"/media/" + image + ".jpg"} alt={name} />
        </div>
      </BlockWipeReveal>
      <div className="ledger-list">
        {projects.map(([title, url, detail, state, photo], i) => (
          <button
            type="button"
            key={url}
            className="ledger-row"
            aria-pressed={active === i}
            onFocus={() => setActive(i)}
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse") setActive(i);
            }}
            onClick={() => setActive(i)}
          >
            <small>0{i + 1}</small>
            <strong>{title}</strong>
            <span>{detail}</span>
            <small className={state.includes("ACTIVE") ? "status-pill-active" : undefined}>
              {state}
            </small>
            <span aria-hidden="true">↗</span>
            <img src={"/media/" + photo + ".jpg"} alt="" />
          </button>
        ))}
      </div>
    </section>
  );
}
