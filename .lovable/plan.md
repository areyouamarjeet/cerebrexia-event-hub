# Recreate the Cerebrexia '26 homepage

A one-page copy of cerebrexiaigims.com: a dark, regal festival site with gold accents, using the original text and images.

## Sections (top to bottom)
1. Short "Initializing" loading screen with the logo.
2. Top bar: logo, links (Lore, Register, Events, Gallery, FAQ), Register button.
3. Opening banner: background poster, "India's Biggest Medical College Cultural & Sports Festival", big "CEREBREXIA'26" title, intro line, "Scroll" hint.
4. The Lore: "The Crowned Diagnosis" story, plus "The Crowned Intellect" card with the logo.
5. Choose Your Access: two cards — Explore Events (70+ competitions) and Basic Registration (pronites, 9+1 group offer).
6. Stats: counters animating up to 51st edition, 100+ colleges, 70+ events, 6 categories.
7. One Fest. Six Courts: events card with poster and "Enter the Arena".
8. Gallery: two rows of photos sliding sideways without stopping.
9. Title sponsor (Jeevandan Health, with link) and power sponsor.
10. FAQ: the 8 numbered questions and answers, opening one at a time.
11. Closing call to action and footer.

## Look
Near-black background, warm gold for headings and accents, serif display type for titles, clean sans for text, soft gold glow and fade-in on scroll.

## Technical details
- Single route `src/routes/index.tsx` with section components in `src/components/site/`; real title and description in head().
- Images are linked straight from the original site's addresses (logo, posters, gallery, sponsors).
- Fonts (Cinzel + Inter) loaded via link in `__root.tsx`; gold/dark tokens in `src/styles.css`.
- Buttons scroll to sections; real sign-in and registration are not included.
- Counters and gallery motion respect reduced-motion settings.
