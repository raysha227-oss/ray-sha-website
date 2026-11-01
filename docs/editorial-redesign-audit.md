# Editorial redesign verification

## Em-dash audit

PASS. No em dashes in the five rendered main pages. Source checks also found zero in the five page implementations.

## Preservation audit

PASS. Removed or renamed URLs: none. Primary navigation labels changed: none. Form fields changed: none. Anchor IDs removed or renamed: none. Legal copy changed: none. Existing legacy project URLs remain implemented. The approved content and composition changes preserve the original anchors, including Notes’ friends, language, dinner, art, and travel IDs; Index’s asb-events and activity-title; and Work’s research and activity IDs. The Medium destination is unchanged.

## Brand fidelity audit

PASS. Light rust #a83d27, dark accent #eda28c, the existing light/dark palettes, and the Ray Sha Georgia wordmark are retained. Existing Geist remains the body/control font. Newsreader is the explicitly approved display-font addition and is self-hosted with its OFL license.

## Pre-flight

PASS for the implemented editorial surface. The agreed direction is a personal journal, with expressive composition, low motion, and airy density. Native CSS provides the aesthetic; this is not an implementation of Apple’s native UI framework. All pages use one sitewide theme at a time and the same accent. Editorial images are square-cornered; circular controls are functional gallery buttons. The original photography is accurately captioned; no photograph is claimed to show the landscape painting.

- Browser-checked Home, Index, Notes, About, and Work at 390px, 768px, and 1280px. All 15 checks returned no horizontal overflow, no unloaded/broken images after scrolling, and no em dashes. Screenshots were captured and visually reviewed at all three widths.
- Desktop and mobile have deliberate reading order, readable type, complete captions, and accessible labels. Native disclosure controls retain keyboard behavior. Headline and CTA placement were visually inspected; the Home invitation is visible in the first viewport.
- Contrast against the light background: foreground 14.66:1, muted 6.03:1, rust 5.81:1. Dark background: foreground 14.13:1, muted 8.21:1, accent 8.41:1. These text roles exceed 4.5:1.
- Gallery next button advanced from water to bridge and updated its caption. ArrowRight then advanced to trees with a visible 2px keyboard outline. Keyboard changes use instant scrolling; pointer scrolling respects the reduced-motion media query. Reduced-motion rules were verified in source; OS-level preference emulation was not performed.
- Dark-mode control was exercised and returned the expected dark background and accent. Notes #art deep-link positioned the section 32px below the viewport top.
- No new forms, marquees, logo walls, bento grids, progress bars, scroll hijacking, or decorative labels were introduced; their corresponding pre-flight checks are not applicable. Existing utility links and gallery controls may repeat an action where that is necessary for navigation.
- Scoped lint and formatting passed, and type checking passed. The existing content-schema tests passed 5/5. The final publication workflow repeats source checks and runs the production build before saving and deployment.

## Evidence and limits

Browser screenshots and machine-readable checks are in the ignored `outputs/editorial-qa` directory. The browser pass used the in-app Chromium browser; physical-device touch testing and screen-reader testing were not performed. The Impeccable detector was unavailable earlier because its engine cache could not be initialized; this report does not claim a detector pass or a formal WCAG conformance audit.

Publication must preserve the existing owner-only Site audience. A terminal successful deployment is required before reporting the site published.
