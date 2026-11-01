import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { JournalPhoto } from "@/components/editorial/journal-photo";
import { personalGalleries as photos } from "@/content/personal-galleries";

export default function Home() {
  return (
    <div className="site-shell">
      <SiteHeader />
      <main id="main-content" tabIndex={-1} className="journal-home">
        <section className="journal-cover" aria-labelledby="opening-title">
          <div className="cover-copy">
            <h1 id="opening-title">
              A closer look,
              <br />
              <span>then another.</span>
            </h1>
            <p>
              I’m Ray. I paint, play erhu, take the long way home, and stop for
              photographs when something catches my eye.
            </p>
            <a className="journal-link" href="#thread-title">
              Follow a thread <span aria-hidden="true">↗</span>
            </a>
          </div>
          <JournalPhoto
            photo={photos.cycling[1]}
            priority
            className="cover-landscape"
          />
          <JournalPhoto photo={photos.cycling[0]} className="cover-portrait" />
          <p className="cover-margin-note">
            A few things from
            <br />
            my everyday life.
          </p>
        </section>
        <section className="thread-introduction" aria-labelledby="thread-title">
          <div>
            <h2 id="thread-title">
              One thing
              <br />
              leads to another.
            </h2>
            <p>
              A ride becomes a photograph. A conversation becomes a made-up
              language. A few things from my life, connected by the attention I
              give them.
            </p>
          </div>
          <details className="thread-discovery">
            <summary>
              Find a small detail <span aria-hidden="true">+</span>
            </summary>
            <p>
              A rabbit, a penguin, and a seal travel between my desk and my
              suitcase. They’re my mascots.
            </p>
            <a className="journal-link" href="/about">
              A little more about me <span aria-hidden="true">↗</span>
            </a>
          </details>
        </section>
        <section
          id="everyday"
          className="journal-noticing"
          aria-labelledby="noticing-title"
        >
          <div className="section-intro">
            <h2 id="noticing-title">
              Taking the
              <br />
              <span>long way home.</span>
            </h2>
            <p>
              Water, a bridge, trees overhead. I go out on my bike and sometimes
              stop for photographs.
            </p>
            <a className="journal-link" href="/personal-index#cycling">
              Along the way <span aria-hidden="true">↗</span>
            </a>
          </div>
          <JournalPhoto photo={photos.cycling[3]} />
          <JournalPhoto photo={photos.cycling[2]} />
        </section>
        <section className="journal-making" aria-labelledby="fragments-title">
          <div className="making-copy">
            <h2 id="fragments-title">
              One more
              <br />
              brushstroke?
            </h2>
            <p>
              I spent tens of hours on a landscape scroll, and still wanted to
              add another rock texture. Then I sat back and left the empty space
              alone.
            </p>
            <a className="journal-link" href="/notes#art">
              The painting was already finished{" "}
              <span aria-hidden="true">↗</span>
            </a>
          </div>
          <div className="making-kitchen">
            <JournalPhoto photo={photos.cooking[0]} />
            <div>
              <h3>Back in the kitchen.</h3>
              <p>
                Preparing ingredients, checking the oven, making something to
                eat together.
              </p>
              <a className="journal-link" href="/personal-index#cooking">
                Come in <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        </section>
        <section className="journal-people" aria-labelledby="people-title">
          <JournalPhoto photo={photos.people[0]} />
          <div>
            <h2 id="people-title">
              The people
              <br />
              <span>in the pictures.</span>
            </h2>
            <p>
              Rehearsals, conversations backstage, and the group photograph
              afterward. Then a dad joke, probably.
            </p>
            <a className="journal-link" href="/personal-index#asb-events">
              Life together <span aria-hidden="true">↗</span>
            </a>
          </div>
        </section>
        <aside id="work" className="journal-ending">
          <h2>
            There’s more
            <br />
            between the lines.
          </h2>
          <div>
            <a className="journal-link" href="/notes">
              Conversations & notes <span aria-hidden="true">↗</span>
            </a>
            <a className="journal-link" href="/work">
              A little of my work <span aria-hidden="true">↗</span>
            </a>
          </div>
        </aside>
      </main>
      <SiteFooter />
    </div>
  );
}
