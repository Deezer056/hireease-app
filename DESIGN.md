---
name: HireEase
description: A match shown from both sides, with the reason and the gap in plain words
colors:
  deep: "#04363b"
  deep-raised: "#0a4a50"
  teal: "#006a6c"
  mist: "#dcefea"
  line: "#b5d1cc"
  ink: "#06282b"
  ink-soft: "#3f5b5d"
  off: "#6b8887"
  coral: "#ff9676"
  coral-light: "#ffb39b"
  focus: "#d1502c"
  problem: "#b0301a"
  problem-dark: "#96250f"
  problem-pale: "#fde9e4"
  white: "#ffffff"
typography:
  display:
    fontFamily: "Instrument Sans, Segoe UI, system-ui, sans-serif"
    fontSize: "min(14.4vw, 30svh)"
    fontWeight: 600
    lineHeight: 0.82
    letterSpacing: "-0.055em"
  section:
    fontSize: "clamp(2.566rem, 6.6vw, 6.583rem)"
    fontWeight: 600
    lineHeight: 0.98
    letterSpacing: "-0.045em"
  page:
    fontSize: "clamp(2.027rem, 3.6vw, 3.247rem)"
    fontWeight: 600
    lineHeight: 1.05
    letterSpacing: "-0.03em"
  heading:
    fontSize: "1.424rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.015em"
  lead:
    fontSize: "1.266rem"
    lineHeight: 1.42
  body:
    fontSize: "1.125rem"
    lineHeight: 1.5
  small:
    fontSize: "1rem"
    lineHeight: 1.4
rounded:
  control: "6px"
  search: "10px"
  panel: "14px"
  full: "9999px"
spacing:
  gutter: "clamp(1.25rem, 3.4vw, 3.5rem)"
  column: "clamp(0.75rem, 1.7vw, 1.75rem)"
components:
  button-primary:
    backgroundColor: "{colors.coral}"
    textColor: "{colors.deep}"
    rounded: "{rounded.control}"
    padding: "0 22px"
    height: "48px"
  button-primary-hover:
    backgroundColor: "{colors.coral-light}"
  button-danger:
    backgroundColor: "{colors.problem}"
    textColor: "{colors.white}"
---

# Design System: HireEase

The approved look is the Balanced landing page with the Lagoon colours. The values live in `apps/web/src/index.css`. If this file and the code disagree, fix the one that is wrong in the same change. Run `npm run dev` and open `/design` to see every part, or `/design/sign-in` to see the screens with sample data.

## Overview

Every screen answers "why does this fit, and what is missing?" for both people. A match is two columns of words meeting at a round tick or dash. It is never a percentage.

The recruiter and the candidate get equal weight. Large, tight headings and real portraits carry the character; everything else stays quiet.

## Colors

One family of greens and **one accent**.

- **Coral** is the accent. It marks the one thing to act on or talk about: the main button, the gap in a match, the step an application has reached, the current menu item. Never coral text on white.
- **Deep**: the header and dark panels. **Teal**: selected things and finished steps. **Mist**: quiet panels, loading shapes, unavailable buttons.
- **Ink** and **soft ink**: text and supporting text. No pure grey.
- **Problem** is a warning, not an accent: only errors and deleting.

**The Gap Rule.** A gap is always marked by a dash icon and words, not by colour alone.

## Hierarchy

1. One dominant thing per screen: the largest text, or a deep panel.
2. One coral button per view. The next action is `outline`, and a way out such as Withdraw is `quiet`. The landing page has one for each side, because both sides are equal.
3. Everything else is body size, and supporting facts are soft ink.

## Typography

Instrument Sans only, from our own files. Sizes are 16px multiplied by 1.125 some number of times: `small` 16, `body` 18, `lead` 20, `heading` 23, `page` up to 52, `section` up to 105. `display` fills the width of the screen and is used once, on the landing page. Jump several steps between a heading and its text; neighbours on the scale look like a mistake. Nothing is smaller than 16px, except the sample chat inside the laptop and phone photos. Keep paragraphs under about 65 characters wide.

## Layout

- `grid-12` is the grid for every screen: twelve columns from `desk` up, four below it. Place things with `col-span-*`. The space between columns is `gap-x-column`, and `px-gutter` is the side space.
- Let things start on different columns. The landing page steps its portraits down the grid (6, 3, 3) and indents the first sentence to column 4. Tick **Grid** in the `/design` preview to see the columns.
- Usual splits: 8 and 4 for work beside a note, 5 and 7 for words beside results, 5 and 7 for sign in.
- `desk` (54rem) is the main change from phone to desktop. `sm` is 30rem and `wide` is 80rem.
- Each screen is designed at 390px and 1440px, and must not scroll sideways at 320px.
- Buttons, fields and menu items are at least 44px high.

## Elevation & Depth

Flat. Depth comes from deep, mist and white next to each other. `shadow-lifted` is only for something being dragged.

## Shapes

6px for buttons, fields and photos. 10px for the search bar, job cards and notices. 14px for panels and dialogs. Lines are 1px between rows and 1.5px around controls.

## Components

Shared parts live in `apps/web/src/components`: `ui` for general ones, `hiring` for people, jobs and applications.

- **Button**: `primary`, `outline`, `quiet`, `danger`. The label names the action. `busyLabel` replaces the words and blocks a second press.
- **SearchBar**: one box for a sentence, with its button.
- **Fields**: the label is above, always visible. Optional fields say so. An error says what is wrong and how to fix it.
- **ChoiceGroup**: pick one of two or three, with a line explaining each.
- **Dialog**: only for a short task that needs full attention, such as writing a message or confirming a delete.
- **PersonCard, JobCard**: how many conditions are met, then the reason or gap. Missing photos show initials. Use the dark `best` job card once in a list.
- **MatchTable**: what one side asks, beside what the other has.
- **StageTracker, StatusTag**: where an application stands. Ended applications say so instead of showing steps.
- **Every screen uses the landing page's parts.** `PageHero` opens it: deep, one giant line (`HeroTitle`), photos drawn with WebGL (`LivePhotos`) that open, drift and ripple. Below it, `FillHeading` and the bars fill with the scroll, lists are large rows that fill with coral when pointed at (`fill-row`), and `Part` keeps a large heading beside its content. The shared effects live in `components/motion/effects.css`. What changes often while working, such as the next applicant, moves faster (`quick`).
- **Search screens** (Find people, Find jobs): the giant line asks for a sentence, then becomes it, and a coral line goes under each part the search understood. Results are `ResultRow`s, closest first, and opening one shows the MatchTable and one action. The sentence lives in the address (`?q=`). Say so when the AI is away and only words were compared.
- **Messages**: a deep list beside the conversation from `desk` up, two steps on a phone. The opening folds into a bar as it scrolls, and the way back to the list never leaves the screen. Every conversation is about one job. Text that failed to send stays on the page with Try again.
- **Pages about one thing** (job details, offer, company): the giant line is the thing itself: the job title, the salary, the name. The one action sits under it. A job shows the candidate's application instead of Apply once there is one. An offer is answered through `ConfirmDialog`, because an answer is final.
- **Company**: the form opens with the public page's own opening (`CompanyOpening`), changing while typing. `Logo` shows initials when there is none.
- **SaveBar**: stays at the bottom while a form has changes, and says whether they were saved.
- **Recruiter screens**: the dashboard opens with who is waiting, and its counts use the StageTracker bars (coral for people nobody has looked at). Applicants are a list beside one person from `desk` up, and two steps on a phone, with the person kept in the address so Back works.
- **Forms under a live view**: the profile and the job form open with what the other side will see, changing while typing. Its height is fixed so the form stays still.
- **EmptyState, LoadError, LoadingArea, Notice**: every list and form needs its empty, failed, loading and saved versions.

Put `on-dark` on any dark panel so the focus ring turns coral, and `on-light` on a white panel inside one.

### Motion

- Everything follows `data-motion` on the page (`components/motion/motion.ts`), which is set from the computer's own "animation effects" setting. With `less`, nothing is held in view and everything shows finished. The `/design` preview has its own Motion box and starts with it on.
- **Hero** (`pages/landing/heroScene.ts`, WebGL, no library): one photo starts as two offset panels, one for each person. Scrolling slides them together without distortion, a soft coral seam shows where they meet, and the match appears between them. The pointer makes ripples. It stops drawing when nothing moves or it is off screen. Without WebGL the whole photo shows.
- **Scroll-linked**: `useScrollProgress` sets `--p` from 0 to 1. It fills in the example sentences, moves portraits at different speeds, lights the four steps row by row, moves Kavin's card and opens the conversation scene. It follows the scrollbar with a short glide, and everything in a section must use the same value, so nothing drifts apart. Three sections stay in view while scrolled through: the hero, the steps and the board.
- **Scrolling** on the landing page glides (`components/motion/smoothScroll.ts`, Lenis), because many computers scroll in hard steps. Touch keeps its own scrolling. Do not add bending, shaking or colour splitting to scrolling; the pointer ripple is the only distortion.
- **Staggered reveal**: wrap a group in `Reveal` and give each child `rise` and `style={beat(i)}`. The first child leads and the gaps shrink.
- **Working screens** use `rise-quick`: once, when the screen opens, finished within about half a second.
- **Small responses**: buttons press to 0.97, menu underlines grow, ticks and dashes are drawn, switches stretch, job rows fill with coral, job cards lift, photos move closer and the chosen side of the closing photo widens.
- Entering uses `ease-out`; moving across the screen uses `ease-in-out`.

## Do's and Don'ts

### Do:

- **Do** say why, in words, wherever a match appears.
- **Do** label sample people, companies and jobs as examples.
- **Do** test every part with a long name, a missing photo and an empty list.

### Don't:

- **Don't** invent users, quotes or numbers.
- **Don't** put small labels above headings, or cards inside cards.
- **Don't** use emoji or text symbols as icons. Add to `icons.tsx` with the same 2.2 stroke.
- **Don't** add a colour, size or corner that is not listed here.
