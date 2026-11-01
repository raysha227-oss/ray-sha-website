import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";

export default function Home() {
  return (
    <div className="site-shell">
      <SiteHeader />
      <main id="main-content" tabIndex={-1}>
        <section className="portfolio-opening" aria-labelledby="opening-title">
          <div className="portfolio-intro">
            <h1 id="opening-title">
              Hi, I’m Ray.
              <br />
              <span>Look around.</span>
            </h1>
            <p>
              Photographs, painting, long bike rides, good conversations, and a
              very bad joke. A little collection of my everyday life.
            </p>
            <a className="personal-link" href="/personal-index">
              Explore the collection
            </a>
          </div>
          <figure className="portfolio-opening-photo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/media/ride-water.jpg"
              alt="Evening light reflected on the water during a bike ride"
              width={1200}
              height={1600}
              fetchPriority="high"
            />
            <figcaption>Somewhere along the way.</figcaption>
          </figure>
        </section>
        <section
          id="everyday"
          className="portfolio-story"
          aria-labelledby="fragments-title"
        >
          <div className="portfolio-story-copy">
            <h2 id="fragments-title">Knowing when to leave the page alone.</h2>
            <p>
              I was working on a landscape scroll about a metre and a half long.
              After tens of hours, I still wanted to add another rock texture or
              another brushstroke.
            </p>
            <p>
              I sat back, looked at the whole thing, and left the empty space
              alone.
            </p>
            <a className="personal-link" href="/notes#art">
              A note about painting
            </a>
          </div>
          <figure className="portfolio-detail-photo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/media/ride-trees.jpg"
              alt="Looking up at trees along a bike ride"
              width={1200}
              height={1600}
              loading="lazy"
            />
            <figcaption>Looking up, on a ride.</figcaption>
          </figure>
        </section>
        <section
          className="portfolio-collection"
          aria-labelledby="people-title"
        >
          <div className="portfolio-collection-heading">
            <h2 id="people-title">A life in little pieces.</h2>
            <p>
              Food, friends, music, photographs, and the things I make along the
              way.
            </p>
          </div>
          <div className="portfolio-pair">
            <figure>
              <a href="/personal-index#cooking">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/media/kitchen-pastries.jpg"
                  alt="Checking pastries in the oven"
                  width={1800}
                  height={1350}
                  loading="lazy"
                />
              </a>
              <figcaption>
                In the kitchen. <a href="/personal-index#cooking">Come in</a>
              </figcaption>
            </figure>
            <figure>
              <a href="/personal-index#asb-events">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/media/welcome-selfie.jpg"
                  alt="A group selfie with friends at the Welcome Party"
                  width={1800}
                  height={1350}
                  loading="lazy"
                />
              </a>
              <figcaption>
                With friends.{" "}
                <a href="/personal-index#asb-events">Meet the people</a>
              </figcaption>
            </figure>
          </div>
          <div className="portfolio-links">
            <a href="/personal-index#art">
              Painting & paper <span>↗</span>
            </a>
            <a href="/personal-index#music">
              Music <span>↗</span>
            </a>
            <a href="/notes">
              Conversations & notes <span>↗</span>
            </a>
          </div>
        </section>
        <aside id="work" className="portfolio-work">
          <h2>And a little of my work.</h2>
          <p>
            Some projects, school activities, and things I’ve made with other
            people.
          </p>
          <a className="personal-link" href="/work">
            Visit the work collection
          </a>
        </aside>
      </main>
      <SiteFooter />
    </div>
  );
}
