"use client";
import { useRef, useState } from "react";
import { Signature } from "@/components/layout/signature";
import { RayMark } from "@/src/components/RayMark";
import { AppearanceSelect } from "./appearance-select";
import { RollingText } from "./rolling-text";
const links = [
  ["Home", "/"],
  ["Off Track", "/off-track"],
  ["Work", "/work"],
  ["Notes", "/notes"],
  ["About", "/about"],
];
const frames = [
  "econ-travel.jpg",
  "robot-control-board.jpg",
  "cooking-kitchen.jpg",
  "welcome-team.webp",
];
export function SiteHeader({ active = "Home" }: { active?: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [highlight, setHighlight] = useState(-1);
  return (
    <header className="mast">
      <a href="/" className="wordmark" aria-label="Ray Sha home">
        Ray <b>Sha</b>
      </a>
      <RayMark className="mast-signature" />
      <div className="mast-tools">
        <AppearanceSelect />
        <button
          className="menu-key"
          onClick={() => dialog.current?.showModal()}
          aria-haspopup="dialog"
        >
          <RollingText>Menu</RollingText> ☰
        </button>
      </div>
      <dialog
        className="atlas-menu"
        ref={dialog}
        aria-label="Site menu"
        data-lenis-prevent
      >
        <div className="menu-top">
          <span className="wordmark">
            Ray <b>Sha</b>
          </span>
          <Signature className="menu-signature" />
          <button className="menu-key" onClick={() => dialog.current?.close()}>
            Close ×
          </button>
        </div>
        <div className="menu-contours" aria-hidden="true" />
        <div className="menu-body">
          <div className="menu-photos" aria-hidden="true">
            {frames.map((f, i) => (
              <img
                key={f}
                src={"/media/" + f}
                alt=""
                loading="lazy"
                className={highlight === i ? "lit" : ""}
              />
            ))}
          </div>
          <nav
            aria-label="Primary navigation"
            onMouseLeave={() => setHighlight(-1)}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                setHighlight(-1);
              }
            }}
          >
            {links.map(([name, href], i) => (
              <a
                key={name}
                href={href}
                aria-current={name === active ? "page" : undefined}
                onMouseEnter={() => setHighlight(i - 1)}
                onFocus={() => setHighlight(i - 1)}
                onClick={() => dialog.current?.close()}
              >
                <RollingText>{name}</RollingText>
              </a>
            ))}
          </nav>
        </div>
      </dialog>
    </header>
  );
}
