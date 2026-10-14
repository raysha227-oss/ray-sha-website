import { personalGalleries } from "@/content/personal-galleries";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { PhotoSlider } from "@/components/editorial/photo-slider";
import { ActivityRecord } from "@/components/editorial/activity-record";
import { galleries } from "@/content/galleries";

export const metadata: Metadata = {
  title: "Index",
  description:
    "Cooking, bike rides, photography, painting, erhu, friends, and life at school.",
};

export default function IndexPage() {
  return (
    <div className="site-shell">
      <SiteHeader active="Index" />
      <main id="main-content" tabIndex={-1}>
        <header className="personal-page-heading">
          <h1>A few things I like.</h1>
          <p>Photographs, people, and things I do because I enjoy them.</p>
          <nav
            className="personal-section-links"
            aria-label="Explore the personal index"
          >
            <a href="#cooking">Cooking</a>
            <a href="#cycling">Rides</a>
            <a href="#photography">Photography</a>
            <a href="#art">Art</a>
            <a href="#music">Music</a>
            <a href="#asb-events">School life</a>
          </nav>
        </header>

        <section id="cooking" className="personal-photo-story">
          <div>
            <h2>In the kitchen.</h2>
            <p>
              I like cooking at home. Preparing ingredients, checking on the
              oven, and making something to eat together.
            </p>
          </div>
          <PhotoSlider
            label="Cooking at home"
            photos={personalGalleries.cooking}
            priority
          />
        </section>
        <section
          id="cycling"
          className="personal-photo-story personal-photo-story-reverse"
        >
          <div>
            <h2>Out for a ride.</h2>
            <p>
              I ride my bike, stop by the water, and sometimes take photographs
              along the way. These are a few things I’ve stopped for.
            </p>
          </div>
          <PhotoSlider label="Bike rides" photos={personalGalleries.cycling} />
        </section>
        <section id="photography" className="personal-photo-story">
          <div>
            <h2>Behind the camera.</h2>
            <p>
              I photograph campus events and work with the school TV station.
              With the Portrait student blog, I also help make space for stories
              from around school.
            </p>
            <p>
              Some photographs are from the event itself. Others are the group
              photographs and moments around it.
            </p>
          </div>
          <PhotoSlider
            label="Cameras and friends"
            photos={personalGalleries.camera}
          />
        </section>

        <section
          id="notes"
          className="art-and-music"
          aria-label="Painting, paper, and music"
        >
          <article id="art">
            <h2>Brushstrokes & paper folds.</h2>
            <p>
              I paint Chinese landscapes and flower-and-bird paintings. I also
              make kirigami structures and fold paper planes.
            </p>
            <p>
              Once, while finishing a long landscape scroll, I kept wanting to
              add another rock texture. After tens of hours of painting, I sat
              back and left the empty space alone.
            </p>
            <a className="personal-link" href="/notes#art">
              A note about that painting
            </a>
          </article>
          <article id="music">
            <h2>Playing erhu.</h2>
            <p>
              I’ve been an amateur erhu player for three years. Practising is
              part of my week, alongside the other things I like doing.
            </p>
          </article>
          <article>
            <h2>On the tennis court.</h2>
            <p>I play for fun, often in the evening.</p>
            <PhotoSlider label="Tennis" photos={personalGalleries.tennis} />
          </article>
        </section>

        <ActivityRecord />

        <section id="club-activities" className="personal-photo-story">
          <div>
            <h2>With the E# club.</h2>
            <p>
              There are classroom meetings, water-sampling trips, drone surveys,
              and walks around school for the energy audit.
            </p>
            <p>
              I founded the club and work with the other members on these
              activities. The audit covered 22 classrooms; our water sampling
              took us to four rivers.
            </p>
          </div>
          <PhotoSlider label="E# club" photos={galleries.eclub} />
        </section>
        <section className="personal-photo-story personal-photo-story-reverse">
          <div>
            <h2>People I met at YYGS.</h2>
            <p>
              These are a few photographs from Yale Young Global Scholars:
              friends, campus, and our group together.
            </p>
          </div>
          <PhotoSlider label="YYGS friends" photos={personalGalleries.yygs} />
        </section>
        <section id="about" className="personal-small-ending">
          <h2>Rabbit, penguin, seal.</h2>
          <p>
            My mascots come along between my desk and my suitcase. They’re part
            of the picture, too.
          </p>
          <a className="personal-link" href="/about">
            A little more about me
          </a>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
