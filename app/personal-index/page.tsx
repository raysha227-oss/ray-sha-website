import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { PhotoSlider } from "@/components/editorial/photo-slider";
import { JournalPhoto } from "@/components/editorial/journal-photo";
import { personalGalleries as photos } from "@/content/personal-galleries";

export const metadata: Metadata = {
  title: "Index",
  description:
    "A personal collection of photographs, painting, cooking, music, and everyday life.",
};
export default function IndexPage() {
  return (
    <div className="site-shell">
      <SiteHeader active="Index" />
      <main id="main-content" tabIndex={-1} className="journal-index">
        <header className="journal-page-title">
          <h1>
            A few things
            <br />
            <span>I like.</span>
          </h1>
          <nav
            className="journal-index-nav"
            aria-label="Explore the personal index"
          >
            <a href="#cycling">Rides</a>
            <a href="#cooking">Cooking</a>
            <a href="#photography">Photography</a>
            <a href="#art">Art</a>
            <a href="#music">Music</a>
            <a href="#asb-events">School life</a>
          </nav>
        </header>
        <section id="cycling" className="index-rides">
          <PhotoSlider
            label="Bike rides"
            photos={photos.cycling.slice(1)}
            priority
          />
          <div className="index-caption">
            <h2>Out for a ride.</h2>
            <p>
              I ride my bike, stop by the water, and sometimes take photographs
              along the way.
            </p>
          </div>
        </section>
        <section id="cooking" className="index-kitchen">
          <div>
            <h2>
              Something
              <br />
              <span>in the oven.</span>
            </h2>
            <p>
              Preparing ingredients, checking on the pastries, and making
              something to eat together.
            </p>
          </div>
          <JournalPhoto photo={photos.cooking[1]} />
          <JournalPhoto photo={photos.cooking[3]} />
        </section>
        <section id="notes" className="index-art">
          <article id="art">
            <h2>
              Brushstrokes
              <br />& paper folds.
            </h2>
            <p>
              I paint Chinese landscapes and flower-and-bird paintings. I also
              make kirigami structures and fold paper planes.
            </p>
            <a className="journal-link" href="/notes#art">
              A note about leaving space <span aria-hidden="true">↗</span>
            </a>
          </article>
          <figure className="index-art-object">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/media/kirigami-cut-structure.jpg"
              alt="A flexible, cut kirigami structure seen from above"
              width={1012}
              height={1800}
              loading="lazy"
            />
            <figcaption>A cut structure, opened out.</figcaption>
          </figure>
          <article id="music">
            <h2>
              And music,
              <br />
              <span>too.</span>
            </h2>
            <p>
              I’ve played erhu as an amateur for three years. Practising is part
              of my week.
            </p>
          </article>
        </section>
        <section id="photography" className="index-camera">
          <JournalPhoto photo={photos.camera[0]} />
          <div>
            <h2>
              Behind
              <br />
              the camera.
            </h2>
            <p>
              Sometimes I’m filming the event. Sometimes I’m in the group
              photograph afterward.
            </p>
          </div>
        </section>
        <section id="asb-events" className="index-friends">
          <header>
            <h2 id="activity-title">
              The photograph
              <br />
              <span>afterward.</span>
            </h2>
            <p>Friends, rehearsals, and conversations backstage.</p>
          </header>
          <div className="contact-sheet">
            {photos.people.slice(0, 3).map((photo) => (
              <JournalPhoto key={photo.src} photo={photo} />
            ))}
          </div>
        </section>
        <section id="club-activities" className="index-small-stories">
          <article>
            <h2>Out together.</h2>
            <p>
              Water-sampling trips with E#, a walk around campus, an evening on
              the tennis court. There’s a lot of life around the activities.
            </p>
          </article>
          <JournalPhoto photo={photos.tennis[0]} />
        </section>
        <aside id="about" className="journal-ending">
          <h2>
            Rabbit, penguin,
            <br />
            seal.
          </h2>
          <div>
            <p>My mascots come along between my desk and my suitcase.</p>
            <a className="journal-link" href="/about">
              A little more about me <span aria-hidden="true">↗</span>
            </a>
          </div>
        </aside>
      </main>
      <SiteFooter />
    </div>
  );
}
