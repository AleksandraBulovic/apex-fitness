# Design System: APEX Fitness

Status: **APEX direction approved and applied (2026-12-17).** The code uses the §3 palette. Headings use **Archivo** at its widest setting (`font-stretch: 125%`, weight 800, uppercase) as a first choice; it can be swapped if the logo's original font becomes known. §4 is kept as history.

All tokens live in [`src/app/globals.css`](src/app/globals.css). Components use only the Tailwind utilities generated from them (`bg-background`, `text-accent`, `font-heading`…), never raw hex values. So a palette change happens in one file.

## 1. Brand evidence: what the direction is based on

The direction is based only on material from APEX itself.

| Source | What it shows |
| --- | --- |
| **Logo** (sent by the client 2026-12-07, small JPEG) | Wordmark "APEX" in **red** with sharp, geometric, angular letters. Below it, "FITNESS" in small **white/light grey** capitals with very wide letter spacing. Set on a **dark grey** background. |
| **Gym photos** (sent by the client 2026-12-07) | Low-key, moody lighting. Bare **grey concrete** walls, **black** rubber floor and equipment. Kettlebells, battle ropes, plates, rings, plyo boxes. Athletic, raw and serious, not luxurious. Before/after photos are shot against an OSB board wall with artificial grass. |
| **Instagram bio** | Direct, motivating tone in Serbian. Addresses the reader as "ti". Uses a 🔥 emoji. Promise: fat loss and muscle in 45 minutes, "bez ludih dijeta". |
| **Instagram highlights** | "•Functional•", "APEX physio", "•People•", "•Pet Friendly•". The bullet "•" decoration also appears in the display name "•Apex•". |

**Not available:** Instagram's photos and videos could not be viewed with our tools, and the logo exists only as a small JPEG. Colors sampled from a compressed JPEG are approximate. See §6.

### 1.1 Measurements (2026-12-17, from the files in `images/originali/`)

| What | Method | Result |
| --- | --- | --- |
| Logo red | Median of 5,821 red pixels in the logo file | `#C81E29` |
| Logo red, second file | Median of 4,410 red pixels in the logo-on-plate post | `#CA1D28` |
| Logo background | Median of the plain area | `#212121` |
| "FITNESS" lettering | Too thin to measure reliably | Light grey to white |
| Training photos (12) | Mean color and saturation | Dark (luminance 16–117 of 255), almost colorless (saturation 0.02–0.17), concrete greys with a slight cool/green cast in daylight shots |
| Before/after photos (3) | Same | Warmer and more saturated (0.38–0.49) because of the OSB wood wall |

Logo shape, seen enlarged: the "APEX" letters are **wide (extended), heavy and geometric**. The "A" has a cut crossbar, and the "E" is drawn as three separate horizontal bars. "FITNESS" is a small, light sans-serif with very wide letter spacing.

## 2. What this means for the website

Phase 1 described a "calm, exclusive, premium" style: warm beige, ivory and an elegant serif font. **That does not match APEX.** The real brand is:

- **Red, black and white**, not beige.
- **Strong and geometric**, not delicate and classic.
- **Raw and energetic** (concrete, iron, dark light), not spa-like.

The site should feel like the photos look: dark, contrasty, physical, with red as the signature. It should still be clean and well organised, so it looks professional rather than cheap.

## 3. Proposed APEX direction (awaiting approval)

### 3.1 Colors

| Proposed token | Hex | Status | Role |
| --- | --- | --- | --- |
| `apex-red` | `#C81E29` | **Provisional**: median of two JPEG samples (§1.1); confirm with a vector logo or the designer's color code | Brand color: buttons, key highlights, large headings, active states |
| `apex-red-light` | `#EF4452` | Proposed | Red **small text** and links on dark backgrounds (passes AA) |
| `graphite` | `#171816` | Keep from Phase 1 | Page background (close to the black floor and equipment) |
| `charcoal` | `#242521` | Keep from Phase 1 | Cards, header, footer (close to the logo's dark grey `#212121`) |
| `white` | `#F5F5F4` | Proposed (replaces warm Ivory) | Main text, light sections. A neutral white, like the "FITNESS" lettering |
| `concrete` | `#77766F` | Keep the Phase 1 value, renamed from `smoke` | Borders, dividers, decorative elements, large text only |

Removed in this direction: **Sand `#C5AD8B`** and **Ivory `#F3F0E8`**. They do not appear anywhere in the APEX brand.

The semantic aliases stay the same, so components do not need rewriting: `background` → graphite, `surface` → charcoal, `foreground` → white, `accent` → apex-red, `muted` → concrete.

### 3.2 Contrast (WCAG 2.2 AA)

Body text needs 4.5:1. Large text (24 px+, or 18.7 px+ bold) and UI parts need 3:1.

| Combination | Ratio | Body text | Large text / UI |
| --- | --- | --- | --- |
| White `#F5F5F4` on Graphite | 16.33 | Yes | Yes |
| White `#F5F5F4` on Charcoal | 14.14 | Yes | Yes |
| White `#FFFFFF` on APEX Red (red button) | 5.58 | Yes | Yes |
| APEX Red on white | 5.58 | Yes | Yes |
| APEX Red Light `#EF4452` on Graphite | 4.77 | Yes | Yes |
| APEX Red on Graphite | 3.19 | **No** | Yes |
| APEX Red on Charcoal | 2.77 | **No** | **No** |

Ratios were calculated with `#CC1C29`. With `#C81E29` they are 3.12 on Graphite, 2.70 on Charcoal and 5.72 against white: at most 0.14 different, and no row changes from Yes to No. Recalculate once the official red is known.
| Concrete on Graphite | 3.91 | **No** | Yes |

Rules that follow:

- **Red buttons use white text.** That passes AA.
- **The logo red is for large things on dark backgrounds** (big headings, shapes, lines), not for small text. Small red text or links on dark backgrounds use `apex-red-light`.
- Avoid red elements on Charcoal surfaces unless they are large or have a white label.
- Concrete is never used for body text. Secondary text uses `text-white/70`.

### 3.3 Typography

**Proposal: replace Cormorant Garamond with a strong sans-serif for headings. Keep Manrope for body text.**

Why: Cormorant is a fine, elegant serif made for luxury and editorial brands. The APEX logo is the opposite: angular, heavy, geometric. A serif headline next to that logo would look like two different brands.

| Role | Proposal | Status |
| --- | --- | --- |
| Headings | A heavy, **wide (extended)** geometric sans-serif, used in capitals for big headlines, to echo the wide "APEX" letters | **Pending**: we first ask whether the logo designer used a specific font. If so, we match it. If not, we prepare a sample page with 2–3 wide candidates from Google Fonts (for example Archivo with its Expanded width, or Unbounded). Each candidate's Serbian Latin support (č ć š ž đ) is checked on the sample page before deciding. Condensed fonts (Oswald, Barlow Condensed) are ruled out because the logo letters are wide. |
| Body and UI | **Manrope** (no change) | Already installed. A clean geometric sans that suits the logo and reads well on phones. |
| Labels | Manrope, uppercase, wide letter spacing | Echoes "F I T N E S S" in the logo |

### 3.4 Photography and imagery

- **Real APEX photos only.** No stock photos presented as APEX.
- Available now: 12 training and space photos plus 2 brand images, listed with sizes and alt texts in [`src/config/images.ts`](src/config/images.ts). Most training photos show the same person, whose identity and consent are TO BE CONFIRMED.
- Before/after photos stay in `assets/pending-consent/`, outside `public/` and git, until consent is confirmed. They are warmer in color than the rest, so they need their own section on the site rather than being mixed into the gallery.
- Style to keep, as in the photos already taken: dark backgrounds, directional light, concrete and iron, people mid-effort. Black-and-white or desaturated treatments suit the brand. Red appears through the interface, not through color filters.
- Until real photos arrive, use **plain placeholders** marked "TODO: fotografija".
- Before/after images are shown only with consent (see `PROJECT_SPECIFICATION.md` §7).

### 3.5 Graphic details

- **Sharp corners** (no rounding, or `rounded-sm` at most). This matches the angular logo.
- A **"•" bullet** as a small decorative separator, as on Instagram ("•Functional•", "•Apex•").
- Thin red lines and accents as a signature element, used sparingly.

### 3.6 Voice (Serbian)

- Informal "ti", short and direct sentences, motivating but not aggressive. Example from the bio: "bez ludih dijeta".
- Emoji only where Instagram uses them, not on the website's main headings.

## 4. Current tokens in code (Phase 1, to be replaced after approval)

These are still active in `globals.css` so the project keeps building:

| Token | Hex | Will become |
| --- | --- | --- |
| `graphite` | `#171816` | Kept |
| `charcoal` | `#242521` | Kept |
| `sand` | `#C5AD8B` | Replaced by `apex-red` / `apex-red-light` |
| `ivory` | `#F3F0E8` | Replaced by `white` |
| `smoke` | `#77766F` | Renamed `concrete` |
| `font-heading` → Cormorant Garamond | | Replaced by the chosen heading font |
| `font-body` → Manrope | | Kept |

Tokens that do not change:

- Motion: `ease-premium` = `cubic-bezier(0.19, 1, 0.22, 1)`. Durations: 300 ms for hovers, 700–1000 ms for reveals. Animate only `opacity` and `transform`. Respect `prefers-reduced-motion`.
- Layout: content width `max-w-7xl`, horizontal padding `px-6 md:px-10`, section padding `py-24` (mobile) to `py-32` (desktop).
- Focus: 2 px outline in the accent color, 3 px offset, keyboard focus only.

## 5. Decision log

| Date | Decision | Reason |
| --- | --- | --- |
| 2026-12-17 | Project rebranded to APEX Fitness | Client request |
| 2026-12-17 | Beige / serif "premium" direction set aside | It does not match the APEX logo or photos |
| 2026-12-17 | Red / black / white direction proposed, not yet applied in code | Based on the logo and photos; waits for approval and a precise logo file |

## 6. Needed to finalise the design system

- [ ] Logo as **SVG, PDF or AI**, or at least a large PNG with a transparent background
- [ ] The **exact brand red** (HEX, RGB, CMYK or Pantone), if the logo designer has it
- [ ] The **font used in the logo**, if known
- [ ] Logo variants, if they exist (icon only, white version, horizontal version)
- [x] Gym photos: 12 usable photos received again (2026-12-17)
- [ ] More photos if available: the whole space, reception, yoga, physio, group training, team portraits
- [ ] 3–5 Instagram screenshots the owner considers most "on brand" (grid, stories, highlights covers)


## 7. Editorial patterns (applied 2026-12-18)

Rules that keep every page in the same language. Tokens are unchanged.

| Pattern | Rule | Where |
|---|---|---|
| Headings | Two lines: the first heavy (800), the second `font-light`. Red is no longer a text color in headings | All `h1`/`h2` |
| Eyebrow | Small muted uppercase text with an 8-unit APEX-red hairline in front | `Eyebrow` component |
| Red | Accent only: hairlines, the main "Zakaži termin" button, selected booking states, the PRIMER badge | Everywhere |
| Buttons | `primary` (red) for the main booking action; `light` (chalk block) over photos and in sections; `text` (hairline that draws on hover) as the secondary action; `arrow` for moving forward | `ButtonLink` |
| Photos | Two proportions: 4:5 portrait and 3:2 landscape. Slow zoom on hover (1.6 s) | Cards, gallery, strip |
| Motion | Hero: line-by-line entrance. Sections: `Reveal` on scroll. Everything is off under `prefers-reduced-motion`, and content is never hidden without JS | `globals.css`, `Reveal` |
| Numbering | `01`, `02` in small muted tracking, never large red numerals | Cards, values, team, menu |
