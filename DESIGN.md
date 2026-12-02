---
name: Mi recibida · Lic. Florencia Olivares
description: A one-page graduation invitation strung like a letter-bead bracelet on a lilac ground.
colors:
  lilac: "#edc9f4"
  lilac-pale: "#f8e9fb"
  lilac-deep: "#dfaef0"
  pink: "#f47fb0"
  pink-light: "#f9b9d6"
  pink-ink: "#df3f86"
  pink-btn: "#c3286d"
  pink-btn-hover: "#a91d5c"
  plum: "#3a1846"
  plum-soft: "#6b3a7d"
  paper: "#fffafd"
  bead-ink: "#17121b"
  thread: "rgb(255 255 255 / 0.85)"
typography:
  display:
    fontFamily: "Cherry Bomb One, Arial Rounded MT Bold, system-ui, sans-serif"
    fontSize: "clamp(3.6rem, 19vw, 6rem)"
    fontWeight: 400
    lineHeight: 0.95
    letterSpacing: "-0.01em"
  headline:
    fontFamily: "Cherry Bomb One, Arial Rounded MT Bold, system-ui, sans-serif"
    fontSize: "clamp(2.6rem, 12vw, 3.4rem)"
    fontWeight: 400
    lineHeight: 1
  caption-display:
    fontFamily: "Cherry Bomb One, Arial Rounded MT Bold, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 400
    lineHeight: 1.3
  title:
    fontFamily: "Figtree, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "clamp(1.25rem, 5.4vw, 1.6rem)"
    fontWeight: 800
    lineHeight: 1.2
    letterSpacing: "-0.01em"
  lede:
    fontFamily: "Figtree, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "clamp(1.35rem, 5.6vw, 1.7rem)"
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Figtree, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Figtree, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 800
    lineHeight: 1.15
  bead:
    fontFamily: "Archivo Black, Arial Black, sans-serif"
    fontSize: "calc(var(--s) * 0.54)"
    fontWeight: 400
    lineHeight: 1
  numeral:
    fontFamily: "Archivo Black, Arial Black, sans-serif"
    fontSize: "1.6rem"
    fontWeight: 400
    lineHeight: 1.2
    fontFeature: "tnum"
rounded:
  pill: "999px"
  tag: "1.75rem"
  player: "1.4rem"
  note: "1.25rem"
  field: "1rem"
  bead: "46% 46% 44% 44%"
spacing:
  gutter: "1.25rem"
  gutter-wide: "2.5rem"
  column: "40rem"
  section-top: "4.5rem"
  section-top-wide: "6rem"
  stack: "1rem"
components:
  button-primary:
    backgroundColor: "{colors.pink-btn}"
    textColor: "#ffffff"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0.8rem 1.5rem"
    height: "3.25rem"
  button-primary-hover:
    backgroundColor: "{colors.pink-btn-hover}"
  button-light:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.plum}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0.8rem 1.5rem"
    height: "3.25rem"
  button-light-hover:
    backgroundColor: "#ffffff"
    textColor: "{colors.pink-btn}"
  button-quiet:
    backgroundColor: "transparent"
    textColor: "{colors.plum}"
    rounded: "{rounded.pill}"
    padding: "0.55rem 1.1rem"
    height: "2.75rem"
  button-quiet-hover:
    backgroundColor: "{colors.plum}"
    textColor: "#ffffff"
  float-cta:
    backgroundColor: "{colors.plum}"
    textColor: "#ffffff"
    rounded: "{rounded.pill}"
    padding: "0.75rem 1.15rem"
  bead:
    textColor: "{colors.bead-ink}"
    typography: "{typography.bead}"
    rounded: "{rounded.bead}"
    size: "2.7rem"
  event-tag-white:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.plum}"
    rounded: "{rounded.tag}"
    padding: "3rem 1.5rem 1.75rem"
  event-tag-pink:
    backgroundColor: "{colors.pink-light}"
    textColor: "{colors.plum}"
    rounded: "{rounded.tag}"
    padding: "3rem 1.5rem 1.75rem"
  time-chip:
    backgroundColor: "{colors.plum}"
    textColor: "#ffffff"
    typography: "{typography.numeral}"
    rounded: "{rounded.pill}"
    padding: "0.3rem 1rem"
  note-card:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.plum}"
    rounded: "{rounded.note}"
    padding: "1.15rem 1.2rem 1.1rem"
  input-field:
    backgroundColor: "#ffffff"
    textColor: "{colors.plum}"
    typography: "{typography.body}"
    rounded: "{rounded.field}"
    padding: "0.8rem 1rem"
---

# Design System: Mi recibida · Lic. Florencia Olivares

## Overview

**Creative North Star: "The Letter-Bead Bracelet"**

The page is a kid's letter-bead bracelet stretched down a lilac scroll. White acrylic cubes with one chunky black letter each spell the section names, a pink plastic daisy is the clasp, and one elastic white cord runs from strand to strand through the whole page. Everything else hangs off that cord like charms: event tags with a punched hole, taped snapshots, a guestbook of slightly crooked notes.

The ground is drenched lilac edge to edge, never white. Surfaces are soft and rounded: hung and printed objects tilt a degree or three, everything lifted carries soft plum-tinted shadows, and sit on oversized pink five-petal blossoms. The type is bubblegum: a chunky rounded display face outlined in white like a vinyl sticker, a blocky bead face for letters and numbers, and a warm geometric sans for everything a guest has to read. Motion is toy-like: beads thread onto their arcs, tap and they boing, the grad cap drops and its tassel swings, and everything holds still under reduced motion.

The world refuses the formal invitation register: no gold, no metallic foil, no formal script lettering.

The build diverges from the direction contract in three places, and the build is the record: the ground is #edc9f4 (the contract said the #efc9f5 family), the hero title is 19vw on phones (the contract said ~22vw), and the hero carries a single KINESIÓLOGA strand with the daisy clasp under the name, because the user removed the LICENCIADA strand.

**Key Characteristics:**
- Drenched lilac ground with oversized lilac-deep and pink blossom blobs.
- Section headings are strands of letter beads on curved cords, not typeset headings.
- One page-long white cord links every strand and draws itself in as you scroll.
- Rounded, softly shadowed paper surfaces; tags, notes and snapshots hang slightly crooked.
- Pink for action and display, plum for reading, near-black only on beads.

## Colors

A sweet two-family palette: lilac for the ground, pink for display and action, deep plum for anything read.

### Primary
- **Bubblegum Ink** (pink-ink): display lettering (the hero title, event day names), the focused-field border and the selection highlight. It is a display color, not a text color for body copy.
- **Lipstick Button** (pink-btn): every primary action fill, the inline emphasis in the lede, and the browser accent color. White on it reads at 5.46:1.
- **Lipstick Pressed** (pink-btn-hover): the hover state of the primary pill only.

### Secondary
- **Blossom Pink** (pink): the big five-petal flower behind the portrait, the spacer beads, and the grad cap's button and tassel.
- **Candy Pink** (pink-light): the party event tag, every third guestbook note, and the tape on the snapshot.

### Neutral
- **Lilac Ground** (lilac): the page background everywhere, the punched hole in each tag, and the scrollbar track.
- **Lilac Mist** (lilac-pale): inset notes inside tags, and the third guestbook-note tint.
- **Deep Lilac** (lilac-deep): the background blossom blobs, the footer band, input borders at rest, and the dashed empty-guestbook frame.
- **Night Plum** (plum): body text, field labels, the time chip, the floating confirm, the focus outline and quiet-pill borders. 10.19:1 on lilac.
- **Dusk Plum** (plum-soft): secondary text such as details, counters, captions and the decline link. 5.64:1 on lilac.
- **Paper** (paper): every lifted surface: the white tag, notes, the form panel, the player and the light pills.
- **Bead Ink** (bead-ink): the letters on beads only.
- **Elastic** (thread): the cords, both the page-long thread and each strand's arc, plus the string each tag hangs from.

### Named Rules
**The Sticker Outline Rule.** Bubblegum Ink on the lilac ground reads at only 2.75:1, so display lettering set directly on lilac always carries the white outline (`-webkit-text-stroke: 0.09em #fff` painted under the fill). On Paper it may stand alone, at display sizes only (3.92:1).

**The Lipstick-for-Action Rule.** The lead commit action in any group (confirm, send) is filled with Lipstick Button and white text; its alternatives are Paper pills. Bubblegum Ink is never an action fill.

**The No-White-Ground Rule.** The page ground is always Lilac Ground. White and Paper exist only as lifted objects on it.

## Typography

**Display Font:** Cherry Bomb One (with Arial Rounded MT Bold, system-ui)
**Body Font:** Figtree, variable 300–900 (with system-ui, -apple-system, Segoe UI)
**Bead / Numeral Font:** Archivo Black (with Arial Black)

**Character:** A puffy, rounded display face that looks squeezed from a tube, paired with a friendly geometric sans run heavy (700–900) for anything that has to be read, plus a blocky black face that only ever appears as bead letters and clock times.

### Hierarchy
- **Display** (400, clamp(3.6rem, 19vw, 6rem); clamp(6rem, 8.4vw, 8rem) at 960px and up, line-height 0.95): the hero title only, in Bubblegum Ink with the white sticker outline, rotated -3deg.
- **Headline** (400, clamp(2.6rem, 12vw, 3.4rem), line-height 1): the event day ("Jueves 10") on tags.
- **Caption Display** (400, 1.15–1.25rem, line-height 1.2–1.3): handwritten-feeling captions under snapshots and the footer signature, in plum or Dusk Plum.
- **Title** (800, clamp(1.25rem, 5.4vw, 1.6rem), line-height 1.2): the graduate's name and the venue name on tags.
- **Lede** (700, clamp(1.35rem, 5.6vw, 1.7rem), line-height 1.3): the opening greeting, with an inline 900-weight emphasis in Lipstick Button.
- **Body** (400, 1.0625rem, line-height 1.6): all running copy, centred in measures of 30–32rem.
- **Label** (800, 0.92–1.0625rem, line-height 1.15–1.2): pills, field labels, the photo hint sticker and note signatures. Sentence case.
- **Bead** (400, 0.54 × bead size, line-height 1): one uppercase character per bead.
- **Numeral** (400, 1.6rem, tabular figures): clock times inside the plum time chip.

### Named Rules
**The Strung Heading Rule.** Section headings are bead strands: the heading element is the strand itself, one uppercase character per bead (up to about 10), with the real heading text in a visually hidden span. A strand never sits above a typeset heading as a decorative label; it is the heading.

**The Heavy Sans Rule.** Figtree carries every readable word, and anything that labels, names or calls to action runs at 700–900. The display face never sets body copy, labels or buttons.

## Layout

The layout is a single centred column (40rem max, 1.25rem gutters) on phones, opened from WhatsApp. Sections open with 4.5rem of top space and are introduced by their bead strand, followed by a centred intro paragraph (max 30rem) and one lifted object. The page-long cord snakes between strands: it leaves one strand's end, runs down the outside edge of the content column, and enters the next strand, alternating sides; strands that share a row are linked by a sagging span.

At 640px the guestbook notes flow into two masonry columns. At 960px the gutter grows to 2.5rem and section tops to 6rem. The hero becomes a two-column grid (words and CTA left, portrait right, 80rem max), the two event tags sit side by side (64rem), and the guestbook splits into a sticky form (26rem) beside a two-column note wall (68rem).

The first viewport always holds the title, the graduate's name, the KINESIÓLOGA strand, the capped portrait and the primary confirm pill. Once the hero CTA scrolls away, a plum floating confirm slides up from the bottom-right corner, and it hides again inside the RSVP section. Safe-area insets pad the hero top, the footer bottom and the floating confirm.

## Elevation & Depth

Depth is soft and physical: objects are lifted off the lilac by diffuse, plum-tinted shadows and given a slight tilt, as if they had been dropped on a bedspread. Shadows always blur wide and fall straight down. Beads get a glossy two-gradient face with a specular highlight and a faint inner shade, so they read as acrylic.

### Shadow Vocabulary
- **Charm drop** (`box-shadow: 0 14px 30px rgb(74 30 90 / 0.2)`): event tags, the largest hanging objects.
- **Print drop** (`box-shadow: 0 12px 26px rgb(74 30 90 / 0.16–0.24)`): the snapshot, the song player and the guestbook form panel.
- **Note drop** (`box-shadow: 0 8px 18px rgb(74 30 90 / 0.14)`): guestbook notes.
- **Sticker drop** (`box-shadow: 0 6px 14px rgb(74 30 90 / 0.22)`): the photo hint sticker.
- **Button glow** (`box-shadow: 0 6px 14px rgb(195 40 109 / 0.32)`): primary pills, tinted with their own fill. Light pills use `0 4px 10px rgb(74 30 90 / 0.14)`; the floating confirm uses `0 8px 20px rgb(58 24 70 / 0.35)`.
- **Cutout drop** (`filter: drop-shadow(0 10px 16px rgb(74 30 90 / 0.28))`): transparent photo cutouts and the daisy clasp, which need a shadow that follows their silhouette.

### Named Rules
**The Plum Shadow Rule.** Every shadow is tinted plum (or tinted with the fill it sits under), falls straight down and is blurred soft. Shadows are never neutral grey or black, and never hard-edged.

## Shapes

Everything is rounded and nothing is square. Actions and chips are full pills (999px). Hanging tags have big soft corners (1.75rem), the player 1.4rem, notes 1.25rem, fields and inset notes 1rem. Beads are slightly squashed rounded cubes (46% 46% 44% 44%), and spacer beads are small pink spheres. The recurring silhouettes are the five-petal blossom (background blobs and the portrait flower, which turns slowly once every 80s) and the eight-petal daisy (the strand clasp and the sticker on the song player).

Hung and printed objects tilt: the white tag -1.5deg, the pink tag 1.5deg, notes between -1deg and 1.2deg in a three-step cycle, the snapshot 3deg with its tape at -4deg, and the hint sticker -2deg. Tilt stays within ±3deg on content surfaces; strands tilt up to ±6deg.

### Named Rules
**The Crooked Print Rule.** Hung and printed objects (tags, notes, snapshots, stickers) sit slightly off-square (±0.4–3deg), the way a taped print or a hung tag would. Panels that hold controls (the form, the player) and pills stay square. Running text inside a tilted object is never rotated separately.

## Components

### Buttons
Chunky, glossy and thumb-sized.
- **Shape:** full pill (999px), minimum height 3.25rem (3.75rem for the big variant), an inline 1.35em icon before the label.
- **Primary:** Lipstick Button fill, white Label text, a pink glow shadow. Used for the hero confirm, the main RSVP choice and sending a guestbook message.
- **Hover / Active / Disabled:** the fill deepens to Lipstick Pressed; on press the pill scales to 0.97 with the out-expo ease (0.2s). While submitting it drops to 0.6 opacity with a progress cursor.
- **Light:** a Paper fill with Night Plum text for secondary RSVP choices; on hover it turns pure white with Lipstick text.
- **Quiet:** transparent with a 2px Night Plum inset ring, 2.75rem tall, 0.95rem text, used for map links and admin actions; on hover it fills plum with white text.
- **Floating confirm:** a compact Night Plum pill pinned bottom-right that slides in with a 0.45s ease-out.

### Chips
- **Time chip:** a Night Plum pill with white Archivo Black tabular times, centred on each event tag.

### Cards / Containers
- **Event tag:** 1.75rem corners, Paper (act) or Candy Pink (party), the Charm drop shadow and the Crooked Print tilt. A lilac punched hole sits at the top centre with an inset shade, and a 2.5px Elastic string rises out of it toward the cord. Inside: Headline day, Label month, time chip, Title venue, Dusk Plum detail, a Lilac Mist inset note (1rem corners), then a quiet pill.
- **Guestbook note:** 1.25rem corners. The background cycles Paper, Candy Pink, Lilac Mist with matching tilts, under the Note drop shadow. The signature line opens with a 1.9rem mini bead carrying the author's initial. New notes drop in with a 0.7s scale-and-rotate entrance.
- **Snapshot:** a Paper print frame (0.7rem border, open at the bottom for a Caption Display caption), tilted 3deg, with a translucent Candy Pink tape strip across the top edge.
- **Panels:** the form panel (1.75rem corners) and the song player (1.4rem corners, with a daisy sticker on its corner) are Paper with the Print drop shadow.

### Inputs / Fields
- **Style:** white fill, a 2px Deep Lilac border, 1rem corners, 0.8rem × 1rem padding, Body type at 1.0625rem. Labels sit above in 800 weight.
- **Focus:** the border turns Bubblegum Ink and gains a 4px `rgb(223 63 134 / 0.18)` halo; the native outline is removed only here, because the halo replaces it.
- **Error:** a red border and a bold red message below. The character counter sits right-aligned in Dusk Plum, in tabular figures.

### Navigation
There is no nav bar. Wayfinding is the cord itself plus in-page anchors: the hero pill and the floating confirm both jump to the RSVP section.

### Bead Strand (signature)
A row of letter beads rotated around a shared centre so they sit on a circular arc: a smile when `--R` is negative, a frown when it is positive, alternating section to section. Bead size scales to fit the column, capped at 2.7rem for section strands, 3rem in the footer and 3.1rem in the hero (4rem at 960px and up). An SVG arc drawn through the bead centres forms the strand's own cord. A pink-sphere spacer bead stands in for each word space, and the daisy clasp hangs off the start of hero and footer strands. On entry, beads slide one by one from off the left end of their arc into place (1.1s out-expo, 70ms stagger); tapping a bead makes it boing with the spring ease. Under reduced motion the beads are simply in place.

### Grad Cap (signature)
An inline SVG mortarboard in dark plum-blacks with a pink button and tassel. It drops onto the portrait 350ms after the photo loads (1.5s with an overshoot bounce), then the tassel swings. Tapping the photo tosses the cap and bursts confetti. Under reduced motion the cap is static and a tap gives only confetti.

## Do's and Don'ts

### Do:
- **Do** keep the page ground Lilac Ground (#edc9f4) edge to edge and put white only on lifted objects.
- **Do** spell every section heading as a bead strand with the real heading text visually hidden, alternating smile and frown curvature.
- **Do** connect every strand to the page-long Elastic cord (2.5px, round caps) so no strand floats alone.
- **Do** outline Bubblegum Ink display text in white (0.09em stroke) whenever it sits on lilac.
- **Do** fill the lead commit action in a group with Lipstick Button (#c3286d) and white text, with a minimum height of 3.25rem; give its alternatives Paper pills.
- **Do** tint every shadow plum (`rgb(74 30 90 / …)`, or the deeper `rgb(58 24 70 / …)` under plum objects) or with the fill it sits under, and keep it soft and straight down.
- **Do** tilt hung and printed objects ±0.4–3deg and vary the tilt between neighbours.
- **Do** give every animation a reduced-motion state in which the object is already in its final place.

### Don't:
- **Don't** set body copy, labels or buttons in Cherry Bomb One, or anything other than bead letters and clock times in Archivo Black.
- **Don't** use Bubblegum Ink (#df3f86) as body text or as a button fill; it fails as reading text on lilac (2.75:1).
- **Don't** put a bead strand above a typeset heading as a label; the strand is the heading.
- **Don't** use grey, black or hard-offset shadows.
- **Don't** introduce gold, metallic foil or formal script lettering.
- **Don't** use a white or near-white page ground.
