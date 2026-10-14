import type { Metadata } from "next";
import { PhotoSlider } from "@/components/editorial/photo-slider";
import { personalGalleries } from "@/content/personal-galleries";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";

export const metadata: Metadata = {
  title: "Notes",
  description:
    "Memes, a language made up with friends, dinner conversations, and a few personal notes.",
};

const notes = [
  {
    id: "friends",
    title: "The group chat version of me.",
    body: "Internet memes, exaggerated faces, and a steady supply of dad jokes. That’s a fairly ordinary conversation with my friends. The joke is usually there before I’ve thought of anything more sensible to say.",
  },
  {
    id: "language",
    title: "We made up a language.",
    body: "A few friends and I once built our own coded language. We did it for the challenge and because the idea amused us. It was one of those conversations that became something we actually tried.",
  },
  {
    id: "dinner",
    title: "News at the dinner table.",
    body: "At home, I bring up the news, argue about politics, and talk about why a stock moved. With friends, the subject might jump to renewable energy, stem-cell ethics, or a ridiculous hypothetical.",
  },
  {
    id: "art",
    title: "The painting was already finished.",
    body: "I was working on a landscape scroll about a metre and a half long. After tens of hours, I still wanted to add another rock texture or another brushstroke. I sat back, looked at the whole thing, and left the empty space alone.",
  },
  {
    id: "travel",
    title: "Before a family trip.",
    body: "I like making the itinerary and checking what needs to be packed. My family trusts me with both. I tend to arrive with more things prepared than everyone else.",
  },
];

export default function NotesPage() {
  return (
    <div className="site-shell">
      <SiteHeader active="Notes" />
      <main id="main-content" tabIndex={-1}>
        <header className="personal-page-heading">
          <h1>Things we end up talking about.</h1>
          <p>A few conversations and moments I wanted to keep here.</p>
        </header>
        <PhotoSlider label="Friends" photos={personalGalleries.friends} />
        <section className="personal-note-list" aria-label="Personal notes">
          {notes.map((note) => (
            <article id={note.id} key={note.id}>
              <h2>{note.title}</h2>
              <p>{note.body}</p>
            </article>
          ))}
        </section>
        <aside className="personal-writing">
          <h2>Something I’ve written.</h2>
          <p>I sometimes write on Medium, too.</p>
          <a
            className="personal-link"
            href="https://raysha1.medium.com/a-critique-of-law-without-order-1b7f234dfec4"
            target="_blank"
            rel="noreferrer"
          >
            A critique of Law Without Order
          </a>
        </aside>
      </main>
      <SiteFooter />
    </div>
  );
}
