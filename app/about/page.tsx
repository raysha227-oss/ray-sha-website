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
    <div className="site-shell">
      <SiteHeader active="About" />
      <main id="main-content" tabIndex={-1}>
        <section className="personal-about" aria-labelledby="about-title">
          <div className="about-portrait">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/media/cycling-portrait.jpg"
              alt="Ray wearing a cycling helmet, out on the bike"
              width={1350}
              height={1800}
              loading="eager"
              fetchPriority="high"
            />
          </div>
          <div className="personal-about-copy">
            <h1 id="about-title">A little about me.</h1>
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
              I’ve spent years painting Chinese landscapes and flower-and-bird
              paintings. I like watching the brushstrokes gradually become a
              scene. I fold paper planes, make kirigami, and play erhu as an
              amateur.
            </p>
            <p>
              I cycle, cook, take photographs, and play tennis. A rabbit,
              penguin, and seal move between my desk and suitcase. They’re my
              mascots.
            </p>
            <p>
              At school, I work with the ASB, the TV station, the Portrait blog,
              and the E# club. I also build environmental tools and join field
              research. You can find those projects in the work collection.
            </p>
            <div className="about-personal-links">
              <a href="/personal-index">Photographs & everyday life</a>
              <a href="/notes">Conversations & notes</a>
              <a href="/work">School work & projects</a>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
