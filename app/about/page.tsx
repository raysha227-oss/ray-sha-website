import { Signature } from "@/components/layout/signature";
import { RollingText } from "@/components/layout/rolling-text";
import { SpreadHeading } from "@/components/editorial/spread-heading";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";

export const metadata: Metadata = {
  title: "About",
  description:
    "Ray Sha, on friends, painting, music, family trips, and everyday life.",
};

export default function AboutPage() {
  return (
    <div className="atlas">
      <SiteHeader active="About" />
      <main id="main-content" tabIndex={-1}>
        <SpreadHeading first="About" last="Ray" />
        <section className="bio">
          <div className="bio-portraits">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/media/school-hosts.webp"
              alt="Hosting a school event with a fellow student"
              width={1440}
              height={1080}
              loading="eager"
              fetchPriority="high"
            />
            <img
              src="/media/cooking-together.jpg"
              alt="Making food together"
              loading="lazy"
            />
            <img
              src="/media/cycling-portrait.jpg"
              alt="Out for a bike ride"
              loading="lazy"
            />
          </div>
          <div className="personal-about-copy">
            <p>
              I’m Ray. With friends, I’m usually talking, making exaggerated
              faces, finding a meme, or telling a dad joke. Sometimes we end up
              arguing about the news. Sometimes we end up inventing a coded
              language, which a few of us actually did.
            </p>
            <p>
              At home, I’m often the one putting something together: LEGO, a
              robot, or IKEA furniture. I also plan our family trips, from the
              itinerary to checking what we’ve packed.
            </p>
            <p>
              A rabbit, penguin, and seal move between my desk and suitcase.
              They’re my mascots. They come along for the trips, too.
            </p>
            <Signature className="scroll-stroke" />
            <div className="about-personal-links">
              <a href="/off-track">
                <RollingText>After Hours</RollingText>
              </a>
              <a href="https://raysha1.medium.com/">
                <RollingText>Medium ↗</RollingText>
              </a>
              <a href="/notes">
                <RollingText>Notes</RollingText>
              </a>
              <a href="/work">
                <RollingText>Field Work</RollingText>
              </a>
            </div>
          </div>
        </section>
        <section
          className="about-colophon"
          aria-label="Design and motion reference"
        >
          <small>Colophon{" // "}Design &amp; motion reference</small>
          <p>
            Every photograph, hardware build, painting, and line of writing on
            this site is my own. Typography is set in open-source Barlow
            Condensed, Instrument Serif, Inter, and JetBrains Mono over an
            Obsidian, Light Gallery, and Field Pine palette anchored by my
            kirigami fold mark and handwritten signature. The scroll-linked
            choreography and smooth-scroll physics draw open craft inspiration
            from contemporary motorsport editorial web design—rebuilt from
            scratch in Next.js, CSS, and Lenis with zero shared assets, code, or
            affiliation.
          </p>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
