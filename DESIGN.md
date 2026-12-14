# Cloudbreak design direction

Started from **Direction A** (`design/A-duolingo-bright.png`), then at Rahul's direction moved off the Duolingo look:
soft light-sky blue, Nunito (bubbly, like the mockup), real icons (lucide) instead of emoji, soft shadows instead of chunky 3D buttons, mint (not green) for success.
Directions B (Kurzgesagt deep-space) and C (calm hybrid) were explored and not chosen.

## Tokens (source of truth: `src/app/globals.css` `@theme`)
| Role | Color | Use |
|---|---|---|
| sky | `#7CC8F8` (text/links: `#1673AD`) | primary fills; dark navy text on top for contrast |
| sun | `#FFB020` | XP, money kept, the sun |
| grass (mint) | `#10B39B` | correct answers, success |
| coral | `#F2545B` | SOS, crisis/988 button, blocked states |
| ink | `#141B34` | text, primary button backgrounds |
| cloud / line | `#F5F7FC` / `#E6E9F2` | surfaces, borders |

- Type: **Nunito** (rounded, bubbly; heavy weights for headings), matching the mockup.
- Buttons: rounded, `btn-3d` = soft lift shadow + gentle press. Icons: lucide-react. No emoji in UI.
- Cards: `rounded-card`, soft tinted backgrounds (`*-soft`), no heavy shadows.
- Mascot: round cloud creature with a sunbeam breaking through it, used on home, the SOS screen and empty states.

## Non-negotiable UI rules
- The "Get real help" entry is visible on every screen.
- Every seeded community item carries a "Sample post · demo data" tag.
- Held/blocked content is **never** rendered to non-admins. Only a placeholder with the reason category is shown.
- Signed-in phones have five bottom tabs for Today, Learn, Coach, Community and SOS. The Help link stays in the header alongside the profile avatar. Guests get Today, Learn and SOS with the same Help shortcut.

## Responsive layout

Desktop opens in a height-aware iPhone frame over the park illustration. The corner button expands the current screen. Actual phones and the native app have no frame. Container queries follow the width of the app inside the device. Forms and reading pages stay centered. Signed-in Today, Profile and SOS move to a two-column workspace from 48rem. Bottom tabs move to a fixed navigation rail at 64rem. Today pairs check-in and next steps at tablet widths. On screens at least 80rem wide, the coach shortcut has room beside the workspace. Launch opens the Cove map. Today, breathing, the log and the cottage are one tap away. Breaky walks along the paths between landmarks. Reduced motion opens the chosen destination immediately.

## Artwork and interaction

The full-width Bay Area park illustration in `public/bayside.webp` was created with ChatGPT Image for Cloudbreak. Its center crop carries through to Today. Existing lesson and mascot illustrations retain their roles. Home screen icons and favicon use the existing iOS AppIcon artwork. Use the shared colors and radii in `globals.css` and the same Nunito family throughout.

Keep tab changes immediate. Reserve movement for brief press feedback, the coach dialog, state changes, explanatory lesson illustrations and the game. Respect reduced motion with fixed cloud targets and stationary controls. See [the screen audit](design/screen-audit.md) for the detailed changes.
