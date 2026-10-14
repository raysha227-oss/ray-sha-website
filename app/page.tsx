import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";

export default function Home() {
  return (
    <div className="site-shell">
      <SiteHeader />
      <main id="main-content" tabIndex={-1}>
        <section className="personal-opening" aria-labelledby="opening-title">
          <div className="personal-introduction">
            <h1 id="opening-title">Hi, I’m Ray.</h1>
            <p>
              I like a long bike ride, a good conversation, and a very bad joke.
            </p>
            <a className="personal-link" href="/personal-index">
              Take a look around
            </a>
          </div>
          <div className="opening-album">
            <figure className="album-portrait">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/media/cycling-portrait.jpg"
                alt="A selfie outdoors, wearing a cycling helmet"
                width={1350}
                height={1800}
                loading="eager"
                fetchPriority="high"
              />
              <figcaption>Out for a ride.</figcaption>
            </figure>
            <figure className="album-small">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/media/kitchen-pastries.jpg"
                alt="Checking the pastries in the oven"
                width={1800}
                height={1350}
                loading="eager"
              />
              <figcaption>Back in the kitchen.</figcaption>
            </figure>
          </div>
        </section>

        <section
          id="everyday"
          className="everyday-stories"
          aria-label="A few things I enjoy"
        >
          <article className="everyday-story cooking-story">
            <a className="story-image-link" href="/personal-index#cooking">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/media/cooking.jpg"
                alt="Preparing ingredients in the kitchen"
                width={1600}
                height={1200}
                loading="lazy"
              />
            </a>
            <h2>Making dinner.</h2>
            <p>
              I like cooking at home. These are a few evenings in the kitchen:
              preparing ingredients, checking the oven, and making food
              together.
            </p>
            <a className="personal-link" href="/personal-index#cooking">
              In the kitchen
            </a>
          </article>
          <article className="everyday-story ride-story">
            <a className="story-image-link" href="/personal-index#cycling">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/media/ride-water.jpg"
                alt="Evening light reflected on the water during a ride"
                width={1800}
                height={1350}
                loading="lazy"
              />
            </a>
            <h2>Taking the long way.</h2>
            <p>
              I go out on my bike and sometimes stop for photographs. Water, a
              bridge, trees overhead. Most rides are just rides.
            </p>
            <a className="personal-link" href="/personal-index#cycling">
              A few photographs from the road
            </a>
          </article>
        </section>

        <section className="people-section" aria-labelledby="people-title">
          <div className="people-intro">
            <h2 id="people-title">The people in the pictures.</h2>
            <p>
              School events also mean rehearsals, group photographs,
              conversations backstage, and staying to clean up together.
            </p>
          </div>
          <figure className="people-photo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/media/welcome-selfie.jpg"
              alt="A group selfie with friends at the Welcome Party"
              width={1800}
              height={1350}
              loading="lazy"
            />
            <figcaption>At the Welcome Party.</figcaption>
          </figure>
          <a className="personal-link" href="/personal-index#asb-events">
            More from school life
          </a>
        </section>

        <section
          className="personal-fragments"
          aria-labelledby="fragments-title"
        >
          <h2 id="fragments-title">A few more things about me.</h2>
          <div className="fragment-columns">
            <article>
              <h3>Brushes & paper</h3>
              <p>
                I paint Chinese landscapes and flower-and-bird paintings. I also
                fold paper planes and make kirigami structures.
              </p>
              <a href="/personal-index#art">Painting and paper</a>
            </article>
            <article>
              <h3>Erhu</h3>
              <p>
                I’ve played for three years. I’m an amateur, and I like having
                music as part of my week.
              </p>
              <a href="/personal-index#music">Music, too</a>
            </article>
            <article>
              <h3>Conversations that wander</h3>
              <p>
                My friends know the memes and dad jokes. They also know a
                conversation can turn into a strange hypothetical very quickly.
              </p>
              <a href="/notes">Things we talk about</a>
            </article>
            <article>
              <h3>Rabbit, penguin, seal</h3>
              <p>
                Three mascots that come along between my desk and my suitcase.
              </p>
              <a href="/about">A little more about me</a>
            </article>
          </div>
        </section>

        <aside id="work" className="work-footnote">
          <h2>Some work I’ve been doing.</h2>
          <p>
            School media, student events, environmental club activities, and a
            few engineering and research projects.
          </p>
          <a className="personal-link" href="/work">
            Browse the work collection
          </a>
        </aside>
      </main>
      <SiteFooter />
    </div>
  );
}
