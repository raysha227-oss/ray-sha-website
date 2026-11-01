# Ray Sha: an artist’s editorial journal

The portfolio introduces the life between the application materials: noticing, making, and sharing everyday experiences. Original photographs and specific first-person stories lead. Work is a compact secondary archive. No fabricated artworks, anecdotes, or achievements.

## Visual system

The active presentation layer is `app/editorial.css`, imported after the existing utility and legacy styles in `app/globals.css`. The earlier refinement and personal-redesign layers are no longer imported. Legacy project routes and their components remain available.

- Headings: locally hosted Newsreader, regular weight, optical sizing from the variable font. Body and controls: existing locally hosted Geist, named Archive Sans. The Ray Sha wordmark retains Georgia bold.
- Light: background #f7f7f2, foreground #1f2421, muted #58605c, rust #a83d27. Dark: background #171b19, foreground #e4e9e2, muted #aab5ac, accent #eda28c. Theme follows the existing saved/system preference.
- Maximum content width 1200px; desktop gutters 48px, tablet 32px, mobile 20px. Desktop heading scale 64–88px; mobile 40–48px. Long reading passages are capped, while short editorial columns deliberately use narrower measures.
- Original photographs remain uncropped except the approved cover framing and functional gallery thumbnails. No rotated prints, fabricated paper texture, or floating metadata.

## Composition

Home uses an asymmetric photograph cover and distinct passages about rides, painting/cooking, and friends. Index combines a native image sequence, paired kitchen images, a typography-led art/music passage, and a friends contact sheet. Notes leads with the painting anecdote, then a staggered two-column journal that becomes a single reading column on mobile. About pairs a portrait with a concise introduction. Work presents research and activities in a restrained archive with native disclosures.

## Interaction

Image exploration uses native overflow scrolling and snap points, with buttons, keyboard navigation, captions, and live announcements. Keyboard arrow changes are instant. Pointer gallery scrolling respects reduced motion. Controls use 120ms press feedback and 180ms transitions with cubic-bezier(0.23,1,0.32,1). No decorative entrance choreography or automatic slide advancement. Reduced motion removes spatial transitions.

## Preservation

Keep route paths, primary navigation labels, original anchor IDs, form fields, legal copy, and access settings stable. Newsreader is an explicitly approved addition; the original sans, accent, and wordmark survive. Preserve the Medium destination. Legacy project pages are accessible directly but are not promoted as extra academic pages.
