"use client";
import { useState } from "react";

const TABLE: [string, string][] = [
  ["A", "xxm"],
  ["B", "xxmm"],
  ["C", "xox"],
  ["D", "xom"],
  ["E", "xomm"],
  ["F", "xoox"],
  ["G", "xoom"],
  ["H", "xoomm"],
  ["I", "bxx"],
  ["J", "bxm"],
  ["K", "bxmm"],
  ["L", "box"],
  ["M", "bom"],
  ["N", "bomm"],
  ["O", "boox"],
  ["P", "boom"],
  ["Q", "boomm"],
  ["R", "bbxx"],
  ["S", "bbxm"],
  ["T", "bbxmm"],
  ["U", "bbox"],
  ["V", "bbom"],
  ["W", "bbomm"],
  ["X", "bboox"],
  ["Y", "bboom"],
  ["Z", "bboomm"],
];

const ENCODE = Object.fromEntries(TABLE);
const DECODE = Object.fromEntries(TABLE.map(([k, v]) => [v, k]));

function encodeText(input: string): string {
  return input
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) =>
      [...word.toUpperCase()]
        .map((ch) => ENCODE[ch] ?? ch)
        .join("-"),
    )
    .join(" --- ");
}

function decodeText(input: string): string {
  return input
    .trim()
    .split(/\s*---\s*/)
    .filter(Boolean)
    .map((word) =>
      word
        .split(/\s*-\s*/)
        .filter(Boolean)
        .map((tok) => DECODE[tok.toLowerCase()] ?? "?")
        .join(""),
    )
    .join(" ");
}

export function CipherWidget() {
  const [text, setText] = useState("Hello Ray");
  const isCipher =
    text.trim().length > 0 &&
    /^[bxom\-\s]+$/i.test(text.trim()) &&
    text.includes("-");
  const output = isCipher ? decodeText(text) : encodeText(text);

  return (
    <div className="cipher-box">
      <label className="cipher-label" htmlFor="cipher-input">
        2022 8th-grade cipher · type English or paste code
      </label>
      <input
        id="cipher-input"
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Hello Ray"
        spellCheck={false}
        autoComplete="off"
      />
      <output className="cipher-out" aria-live="polite">
        {output || "—"}
      </output>
      <details className="cipher-key">
        <summary>A–Z key (26 letters · space = ---)</summary>
        <dl>
          {TABLE.map(([letter, code]) => (
            <div key={letter}>
              <dt>{letter}</dt>
              <dd>{code}</dd>
            </div>
          ))}
        </dl>
      </details>
    </div>
  );
}
