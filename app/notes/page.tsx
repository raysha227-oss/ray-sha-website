import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { JournalPhoto } from "@/components/editorial/journal-photo";
import { personalGalleries as photos } from "@/content/personal-galleries";

export const metadata: Metadata = {
  title: "Notes",
  description:
    "Painting, friends, conversations, and a few notes from Ray Sha’s everyday life.",
};

export default function NotesPage() {
  return (
    <div className="site-shell">
      <SiteHeader active="Notes" />
      <main id="main-content" tabIndex={-1} className="journal-notes">
        <header className="journal-page-title">
          <h1>
            Notes from
            <br />
            <span>everyday life.</span>
          </h1>
          <p>
            Conversations that wander.
            <br />
            Little things that stay with me.
          </p>
        </header>
        <article id="art" className="note-feature">
          <h2>
            The painting
            <br />
            was already
            <br />
            <span>finished.</span>
          </h2>
          <div>
            <p className="note-lead">
              A landscape scroll, a metre and a half long. Tens of hours of
              painting. And still, I wanted to add something.
            </p>
            <p>
              Another rock texture. Another brushstroke. I sat back, looked at
              the whole thing, and left the empty space alone.
            </p>
            <a className="journal-link" href="/personal-index#art">
              Painting & paper <span aria-hidden="true">↗</span>
            </a>
          </div>
        </article>
        <div className="notes-spread">
          <article id="friends">
            <h2>
              The group chat
              <br />
              version of me.
            </h2>
            <p>
              Internet memes, exaggerated faces, and a steady supply of dad
              jokes. The joke is usually there before I’ve thought of anything
              more sensible to say.
            </p>
            <JournalPhoto photo={photos.friends[0]} />
          </article>
          <article id="language">
            <h2>
              We made up
              <br />a language.
            </h2>
            <p>
              A few friends and I built our own coded language. We did it for
              the challenge and because the idea amused us. One of those
              conversations that became something we actually tried.
            </p>
            <JournalPhoto photo={photos.yygs[1]} />
          </article>
          <article id="dinner">
            <h2>
              News at the
              <br />
              dinner table.
            </h2>
            <p>
              At home, I bring up the news, argue about politics, and talk about
              why a stock moved. With friends, the subject might jump to
              renewable energy, stem-cell ethics, or a ridiculous hypothetical.
            </p>
          </article>
          <article id="travel">
            <h2>
              Before a<br />
              family trip.
            </h2>
            <p>
              I like making the itinerary and checking what needs to be packed.
              My family trusts me with both. I tend to arrive with more things
              prepared than everyone else.
            </p>
          </article>
        </div>
        <aside className="journal-writing">
          <h2>A longer read.</h2>
          <p>I sometimes write on Medium, too.</p>
          <a
            className="journal-link"
            href="https://raysha1.medium.com/a-critique-of-law-without-order-1b7f234dfec4"
            target="_blank"
            rel="noreferrer"
          >
            A critique of Law Without Order <span aria-hidden="true">↗</span>
          </a>
        </aside>
      </main>
      <SiteFooter />
    </div>
  );
}
