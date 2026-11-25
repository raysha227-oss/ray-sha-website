"use client";
import { useRef, useState } from "react";
import { Signature } from "@/components/layout/signature";
import { RayMark } from "@/src/components/RayMark";
import { RollingText } from "./rolling-text";
const links = [
  ["Home", "/"],
  ["Field Work", "/work"],
  ["After Hours", "/off-track"],
  ["Notes", "/notes"],
  ["About", "/about"],
];
const frames = [
  "econ-travel.jpg",
  "robot-control-board.jpg",
  "cooking-kitchen.jpg",
  "welcome-team.webp",
];
const linkToFrame = [0, 1, 2, 3, 0];
export function SiteHeader({ active = "Home" }: { active?: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [highlight, setHighlight] = useState(-1);
  return (
    <header className="mast">
      <a href="/" className="wordmark" aria-label="Ray Sha home">
        <span>Ray</span>
        <b>Sha</b>
      </a>
      <RayMark className="mast-signature" />
      <div className="mast-tools">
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
            <span>Ray</span>
            <b>Sha</b>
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
              <div
                key={f}
                className={highlight === i ? "menu-photo-slot lit" : "menu-photo-slot"}
              >
                <img
                  src={"/media/" + f}
                  alt=""
                  loading="lazy"
                  className={highlight === i ? "lit" : ""}
                />
              </div>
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
                onMouseEnter={() => setHighlight(linkToFrame[i])}
                onFocus={() => setHighlight(linkToFrame[i])}
                onClick={() => dialog.current?.close()}
              >
                <small aria-hidden="true">0{i + 1}</small>
                <RollingText>{name}</RollingText>
              </a>
            ))}
          </nav>
        </div>
      </dialog>
    </header>
  );
}
