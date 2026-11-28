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
  "kirigami-prototype.jpg",
  "cooking-kitchen.jpg",
  "econ-travel.jpg",
  "asb-summer-bash-1.jpg",
];
type MenuHighlight = number | "all";
export function SiteHeader({ active = "Home" }: { active?: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [highlight, setHighlight] = useState<MenuHighlight>(-1);
  return (
    <header className="mast">
      <a href="/" className="wordmark" aria-label="Ray Sha home">
        Ray <b>Sha</b>
      </a>
      <RayMark className="mast-signature" />
      <div className="mast-tools">
        <button
          type="button"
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
        onClose={() => setHighlight(-1)}
      >
        <div className="menu-top">
          <span className="wordmark">
            Ray <b>Sha</b>
          </span>
          <Signature className="menu-signature" />
          <button
            type="button"
            className="menu-key"
            onClick={() => dialog.current?.close()}
          >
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
                className={
                  highlight === "all" || highlight === i ? "lit" : undefined
                }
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
            {links.map(([name, href], i) => {
              const targetHighlight: MenuHighlight = i === 0 ? "all" : i - 1;
              return (
                <a
                  key={name}
                  href={href}
                  aria-current={name === active ? "page" : undefined}
                  onMouseEnter={() => setHighlight(targetHighlight)}
                  onFocus={() => setHighlight(targetHighlight)}
                  onClick={() => {
                    setHighlight(-1);
                    dialog.current?.close();
                  }}
                >
                  <small aria-hidden="true">0{i + 1}</small>
                  <RollingText>{name}</RollingText>
                </a>
              );
            })}
          </nav>
        </div>
      </dialog>
    </header>
  );
}
