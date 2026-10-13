# Portfolio design refresh

## Audit and direction

This is a preservation redesign of Ray Sha's personal research portfolio for admissions readers and visitors. The existing identity is an editorial archive: cream paper, rust accent (#a83d27), Georgia headings, a serif name, monospace labels, sharp borders, and personal photographs. The structure includes Home, Index, Work, Notes, About, and three project stories. The primary paths are the project stories and the personal activities archive.

Preserve the page URLs, anchor IDs, primary navigation labels, metadata, no-index policy, project facts, personal photographs, and informal first-person voice. Retire the full-screen text opening, floating project rail, repeated uppercase labels, heavy offset button shadows, repeated image/text composition, and inverted section themes.

Design settings: DESIGN_VARIANCE 6, MOTION_INTENSITY 3, VISUAL_DENSITY 4. Native CSS evolves the existing React components. Motion is limited to action feedback and the existing photo transitions, with reduced-motion support.

## Design plan

| Token          | Light   | Dark    |
| -------------- | ------- | ------- |
| Background     | #f7f7f2 | #171b19 |
| Surface        | #fdfdf9 | #222823 |
| Text           | #1f2421 | #e4e9e2 |
| Secondary text | #58605c | #aab5ac |
| Divider        | #d4d9d3 | #3c463e |
| Rust accent    | #a83d27 | #eda28c |

Self-hosted Geist supplies headings and reading text. Georgia remains on the name and footer name to retain the site's recognizable wordmark. The bundled font's [official license](https://github.com/vercel/geist-font/blob/main/OFL.txt) is included in public/fonts/OFL.txt. Small labels use sentence case and the same reading family.

The opening pairs two short sentences with an authentic fieldwork photograph. Text stays left aligned. The next sections vary their composition: a making story, a full-width research section, the current sensor build, and a personal photograph strip.

```text
Ray Sha                           Index Work Notes About   Appearance

Making things.                    Real fieldwork photograph
Figuring things out.
Short introduction                Functional caption
Explore my work

Robot photographs                 Making story

Research story
                         Wide research gallery

Sensor photographs                Current build

Personal archive introduction
Speaking       Organizing         Cycling          Cooking
```

The first plan's oversized heading was reduced after desktop review. The mobile archive grid was changed to one actual column after its twelve-column gaps caused overflow. Authentic personal photos are retained rather than generating illustrative evidence of research that did not happen.

## Verification

- All eight pages render, expose primary navigation, and load their image files.
- Personal Index renders its own heading, ASB events, and club activities.
- Phone review at 390px found no horizontal page overflow on all eight pages.
- Desktop review at 1440px: header is 76px; the homepage heading fits two lines and its primary action remains above the fold.
- Light and dark themes were visually reviewed. Theme selection persists between pages; System respects the device setting.
- Gallery next-button and keyboard ArrowRight navigation advanced the visible photo count correctly.
- Secondary thumbnail navigation is disclosed with “Choose a photo” rather than always competing with the main image.
- Priority is passed into gallery images, and the homepage photograph and local font load eagerly with reserved dimensions.
- TypeScript, targeted lint, content contracts, route/image checks, and production builds are used as release checks.

The design skills' preflight was applied contextually to a preservation redesign. Detailed research prose, real photo counts, scientific process numbering, and existing navigation paths have functional purposes and remain. There are no new fabricated metrics, stock imagery, decorative animation loops, image overlays, or external font requests. Lighthouse is unavailable in the provided browser tooling; no measured Web Vitals or Lighthouse score is claimed.
