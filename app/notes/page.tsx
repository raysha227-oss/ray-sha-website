import { SpreadHeading } from "@/components/editorial/spread-heading";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { JournalPhoto } from "@/components/editorial/journal-photo";
import { CipherWidget } from "@/components/editorial/CipherWidget";
import { personalGalleries as photos } from "@/content/personal-galleries";

export const metadata: Metadata = {
  title: "Notes",
  description:
    "Painting, friends, conversations, and a few notes from Ray Sha’s everyday life.",
};

export default function NotesPage() {
  return (
    <div className="atlas">
      <SiteHeader active="Notes" />
      <main id="main-content" tabIndex={-1} className="notebook">
        <SpreadHeading first="Field" last="notes">
          <p>Conversations, observations, and unfinished thoughts.</p>
        </SpreadHeading>
        <div className="notebook-grid">
          <article id="art" className="first-note">
            <h2>An introverted hobby.</h2>
            <div>
              <p className="note-lead">
                Chinese painting is my introverted hobby—the quiet place where I
                find joy in improvising, creating, and relaxing without a
                checklist.
              </p>
              <p>
                On a meter-and-a-half landscape scroll, I spend hours layering
                ink, trying brushstrokes I didn’t plan, and figuring out when to
                step back and leave the paper alone.
              </p>
              <JournalPhoto
                photo={{
                  src: "/media/notes-ancient-woods.webp",
                  alt: "Ancient Woods among Verdant Ridges, a Chinese ink-and-color landscape painting.",
                  width: 1600,
                  height: 813,
                  caption: "Ancient Woods among Verdant Ridges — ink and color on paper.",
                }}
              />
              <a className="journal-link" href="/off-track/paintings">
                Chinese paintings
              </a>
            </div>
          </article>

          <article id="friends">
            <h2>The group chat version of me.</h2>
            <p>
              Internet memes, exaggerated faces, and a steady supply of dad
              jokes. The joke is usually there before I’ve thought of anything
              more sensible to say.
            </p>
            <JournalPhoto photo={photos.friends[0]} />
          </article>
          <article id="language">
            <h2>We made up a language.</h2>
            <p>
              Back in 8th grade (2022), my friends Alex, Daniel, and I invented
              our own coded language out of <code>b</code>, <code>x</code>,{" "}
              <code>o</code>, and <code>m</code>—just for the challenge and
              because it cracked us up. Try it below:
            </p>
            <CipherWidget />
          </article>
          <article id="dinner">
            <h2>News at the dinner table.</h2>
            <p>
              At home, I bring up the news, argue about politics, and talk about
              why a stock moved. With friends, the subject might jump to
              renewable energy, stem-cell ethics, or a ridiculous hypothetical.
            </p>
          </article>
          <article id="travel">
            <h2>Before a family trip.</h2>
            <p>
              I like making the itinerary and checking what needs to be packed.
              My family trusts me with both. I tend to arrive with more things
              prepared than everyone else.
            </p>
          </article>
          <article>
            <h2>
              A critique of <em>Law Without Order.</em>
            </h2>
            <p>I sometimes write on Medium, too.</p>
            <a
              className="journal-link"
              href="https://raysha1.medium.com/a-critique-of-law-without-order-1b7f234dfec4"
              target="_blank"
              rel="noreferrer"
            >
              Read on Medium <span aria-hidden="true">↗</span>
            </a>
          </article>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
