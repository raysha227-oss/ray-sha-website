"use client";
import { useEffect, useState } from "react";
import { RollingText } from "../layout/rolling-text";
import { JournalPhoto } from "./journal-photo";
import { personalGalleries as photos } from "@/content/personal-galleries";
import { scrollToElement } from "@/lib/scroll-bus";

const subjects = [
  "All",
  "Rides",
  "Cooking",
  "Art & paper",
  "Music",
  "School life",
  "Photography",
];
const records = [
  {
    id: "cycling",
    subject: "Rides",
    title: "By the river",
    body: "I ride my bike, stop by the water, and sometimes take photographs along the way.",
    images: photos.cycling.slice(1, 3),
  },
  {
    id: "cooking",
    subject: "Cooking",
    title: "In the kitchen",
    body: "Preparing ingredients, checking the pastries, and making something to eat together.",
    images: [photos.cooking[1], photos.cooking[0]],
  },
  {
    id: "art",
    subject: "Art & paper",
    title: "Chinese paintings",
    body: "I paint landscapes, flowers, and birds.",
    images: [],
    link: ["See the paintings", "/off-track/paintings"],
  },
  {
    id: "paper-craft",
    subject: "Art & paper",
    title: "Cut and folded",
    body: "I make kirigami structures and fold paper planes.",
    images: [
      {
        src: "/media/kirigami-cut-structure.jpg",
        width: 1012,
        height: 1800,
        alt: "Opened kirigami structure",
        caption: "A cut structure, opened out.",
      },
    ],
    link: ["Kirigami robot", "/work/kirigami"],
  },
  {
    id: "music",
    subject: "Music",
    title: "Erhu practice",
    body: "I’ve played erhu as an amateur for three years. Practising is part of my week.",
    images: photos.erhu,
    link: [
      "Listen to my erhu playlist",
      "https://youtube.com/playlist?list=PLVKdPHXkK6YQ&si=b44_5LPVlcJklXAB",
    ],
  },
  {
    id: "photography",
    subject: "Photography",
    title: "Behind the camera",
    body: "I also do photography—from filming school events to shooting outdoor field sessions for my kirigami robot ahead of GENIUS Olympiad.",
    images: [photos.camera[1], photos.camera[3]],
  },
  {
    id: "asb-events",
    subject: "School life",
    title: "Onstage",
    body: "Hosting school events, from sharing a microphone to joining the group photograph.",
    images: photos.hosting.slice(1),
  },
  {
    id: "club-activities",
    subject: "School life",
    title: "On the tennis court",
    body: "Daytime rallies and practice under the lights.",
    images: [photos.tennis[2], photos.tennis[0]],
  },
  {
    id: "yygs",
    subject: "School life",
    title: "Yale Young Global Scholars",
    body: "Summer 2025 at Yale—living in Pierson College, presenting with my capstone group, YYGS family, and departure day.",
    images: [photos.yygs[0], photos.yygs[1], photos.yygs[2], photos.yygs[5]],
  },
  {
    id: "trips",
    subject: "Photography",
    title: "On trips",
    body: "Candid stops, ferry crossings, and goofy portraits with friends along the way.",
    images: photos.trips,
  },
  {
    id: "waic",
    subject: "Photography",
    title: "WAIC",
    body: "Walking the World Artificial Intelligence Conference floor—from AI compute racks to an articulated pipe robot built for CH4 inspection.",
    images: photos.waic,
  },
  {
    id: "ap-es",
    subject: "School life",
    title: "AP Environmental Science",
    body: "In-school APES lab experiments measuring COD, BOD, and dissolved oxygen (DO) across water samples.",
    images: photos.waterChemistry,
  },
  {
    id: "cars",
    subject: "Rides",
    title: "IONIQ 5 N & car engineering",
    body: "I love cars—not just how they run, but how their drivetrains, cooling, and suspension are engineered to hold up reliably. As for actually “driving” on the sim rig, I mostly crash out—which I guess is its own kind of fun.",
    images: photos.cars,
  },
];
export function SubjectIndex() {
  const [subject, setSubject] = useState("All");
  useEffect(() => {
    function revealChapter() {
      setSubject("All");
    }
    function onHashChange() {
      const id = location.hash.slice(1);
      if (!id) return;
      setSubject("All");
      requestAnimationFrame(() => {
        const target = document.getElementById(id);
        if (target) scrollToElement(target, -88);
      });
    }
    window.addEventListener("offtrack:reveal-chapter", revealChapter);
    window.addEventListener("hashchange", onHashChange);
    return () => {
      window.removeEventListener("offtrack:reveal-chapter", revealChapter);
      window.removeEventListener("hashchange", onHashChange);
    };
  }, []);
  return (
    <>
      <div className="filters" role="group" aria-label="Filter by subject">
        {subjects.map((s) => (
          <button
            key={s}
            aria-pressed={subject === s}
            onClick={() => setSubject(s)}
          >
            <RollingText>{s}</RollingText>
          </button>
        ))}
      </div>
      <div className="subject-list">
        {records
          .filter((r) => subject === "All" || subject === r.subject)
          .map((r) => (
            <section
              id={r.id}
              key={r.id}
              className="subject"
              data-count={r.images.length}
            >
              <header>
                <small>{r.subject}</small>
                <h2 id={r.id === "art" ? "notes" : undefined}>{r.title}</h2>
                <p>{r.body}</p>
                {r.link && <a href={r.link[1]}>{r.link[0]} ↗</a>}
              </header>
              <div>
                {r.images.map((photo) => (
                  <JournalPhoto photo={photo} key={photo.src} />
                ))}
              </div>
            </section>
          ))}
      </div>
      {subject === "All" && (
        <aside className="index-aside" id="about">
          <small>In my suitcase</small>
          <p>
            A rabbit, a penguin, and a seal. My mascots come along for the
            trips.
          </p>
          <a href="/about">About Ray ↗</a>
        </aside>
      )}
    </>
  );
}
