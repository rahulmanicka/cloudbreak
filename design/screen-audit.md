# Cloudbreak screen audit

I applied No AI Design Slop’s checks for hierarchy, consistency, truthful data, interaction and accessibility. These are the main findings and changes by screen. The existing Nunito, sky, mint, sun, coral, ink and Breaky identity guided the work.

| Screen | What the review flagged | What changed |
| --- | --- | --- |
| App navigation | A fixed simulated phone clipped long pages on laptops. The same mascot represented both home and profile. | Guests have three bottom tabs and signed-in users have five. Desktop opens in a phone frame that fits the window. Scrolling stays inside the glass and the tabs clear the home indicator. A corner button expands the current screen and moves the tabs into a rail when space allows. The profile avatar uses the same art as community posts, with an initial while loading or if the image fails. |
| Guest Today | The marketing header and phone mockup stood between launch and the first action. | Open Today with a real date, a five-level in-memory craving check, a suggested action, a playable lesson and quit plan setup. SOS stays one tap away. |
| Log in | Password mistakes were hard to spot, and help was missing. | Added a password visibility control, added an in-form retry message when the account database is unavailable, and added a back control to Today alongside SOS and human help. |
| Sign up | Repeated privacy copy and late validation made the form harder to finish. | Anchor the form below the park scene or beside it on large screens. Put username and password requirements next to each input. Preserve the selected age range and consent on errors. |
| Quit plan | Users could select more interests than the server saved. | Show a live selection count, disable unselected interests at five, and allow deselection. Keep quit date and spending in the same form. |
| Today | Tall colored tiles displaced check-in and showed zero while counting up. | A circular day counter shows progress toward the next milestone. The daily log supports edits and a separate five-level craving entry. The plan shows actual totals, setup guidance or a future quit date. Count confirmed days without use. The estimate follows the same rule. Offer an optional amount comparison after a use entry. |
| Calendar | A static month and color-only marks made older entries hard to interpret. | Tap a day to read the saved craving level and use log. Previous, next and Today controls browse saved months. Shapes, labels, totals and a current-day outline distinguish the entries. |
| Learn | A winding path made titles hard to scan and left labels outside the tap area. | Feature the next lesson and make the rest searchable by topic or title. Signed-in progress comes from completed lessons. Guests can practice without a fabricated progress count. |
| Lesson and quiz | A decorative progress bar started partially full. Review attempts looked like new rewards. | Named steps, a previous reading step, selected answers, retry after a failed save and a distinct review result make the flow clearer. Guest practice shows the actual score without writing progress. |
| Coach | Suggested messages sent immediately. An overlapping launcher covered small-screen inputs. | A larger Breaky illustration leads into a list of suggestions that fill an editable draft. A labeled composer stays above navigation. The desktop shortcut uses a keyboard-dismissible dialog and the same chat component. |
| Chat history and past chats | A single tap could erase a day. Empty history offered little direction. | Added a confirmation with Cancel, clearer day labels, a read-only view and a path to today’s chat. |
| Community | Different filter colors competed with selection. Votes could appear twice, and the down arrow did nothing. | Underlined the active board and added a Write a post menu with board descriptions. Saved votes and totals now come from the database. Public activity excludes demo posts. |
| Board | The composer lacked an accessible name and allowed blank attempts. | Labeled the field, disabled blank submissions and kept the moderation notice and editing feedback next to the draft. |
| Thread and replies | Low-contrast controls and a report menu that could overflow made actions hard to use. | Larger targets, a wrapping report menu with Cancel, shared vote behavior and a clear board link. Held content stays behind moderation placeholders. |
| SOS | Background tabs slowed the countdown. Some static tips looked like links. | A deadline-based timer supports pause, resume, reset and reload within the same tab. The timer gives breathing cues. Static tips lose chevrons. The call action sits before the game. |
| Clear the Storm | Animated positions caused layout work and static targets could overlap. | Targets move using transforms. Reduced motion gives them fixed positions in a grid and clears the mascot from the play area. Keyboard play remains available. |
| Profile and settings | The weather stages made a new account look like it was failing. | Start in the sunny Cove. Let the user preview, earn and pin postcards, then show cumulative activity and settings. |
| Shared postcard | Day counts on public links revealed more than the art needed. | Display the pinned illustration and title alone. Explain that the link follows the pin. |
| Get real help | Repeated high-intensity cards and action labels that differed from link destinations. | Grouped resources by need, separated urgent support, and matched labels and icons to phone, text and web actions. |
| Terms | Long sections were cramped in the simulated phone. | A centered reading column uses larger section headings and generous paragraph spacing. |
| Privacy | Policy text and the contact information blended together. | The shared reading layout separates the contact line and wraps footer navigation at small widths. |
| Moderation | Small action targets and many equally emphasized badges slowed scanning. | Larger controls, readable decision details and dedicated crisis styling preserve the existing moderator permissions. |
| Error recovery | Vague failure copy gave little direction. | A clear retry action accompanies connection guidance. The prior one-time automatic reload for stale builds remains. |
| Offline SOS | The iPhone fallback used different colors and lost a second every time the timer resumed. | The shell bundles Nunito, reads the shared theme and keeps help pinned. Its timer uses elapsed time and announces breathing cues. |
| Offline lessons | Each step scrolled away from the lesson. Completion incorrectly implied automatic credit after reconnecting. | Keep the current step in view, return focus to the selected lesson and explain offline practice. |

## The Cove concept

| Screen | What the review flagged | What changed |
| --- | --- | --- |
| Cove Today | A row of numbers made it hard to decide what to do during a craving. | The five Breaky expressions lead to a tailored suggestion, with a one-minute breathing exercise always available. The date and Help stay within reach as the illustration scrolls away. |
| Ride it out | Competing prompts and a running clock could distract from the breathing cue. | One dusk scene frames a ring timed to four seconds in and six seconds out. Six segments show elapsed breaths. The ring stays still with reduced motion. Sound is optional. |
| My log | An empty calendar could suggest a new visitor had already missed check-ins. | Guests see how to start a plan. Account holders see only their own progress, log and calendar. |

## Coast trail

| Screen | What the review flagged | What changed |
| --- | --- | --- |
| Library | Repeated icons and long lists made chapters hard to distinguish. | Eight illustrated covers, one next lesson, full-text topic search and a distinct review state. |
| Lesson | Every step looked like another reading card. | Begin with a school-day situation, explain the idea and give the activity its own screen. Keep Help, progress and an exit within reach. |
| Practice | A generic prompt gave little chance to apply the idea. | Each chapter now has a different activity. All work by keyboard and touch. Practice choices and sample amounts stay in the exercise. |
| Quiz and results | A sticky action could hide feedback on a short screen. | Scroll feedback into view, label the correct answer and let learners review missed questions. Separate practice, first completion, replay and retry states. |
| Offline course | The previous bundle skipped the interactive part. | Bundle the shared exercises and illustrations. Local practice clearly explains that progress is unsaved. |

## Breaks and school

| Screen | Flag | Change |
| --- | --- | --- |
| Today and My log | A use entry could erase visible progress. Missing days looked like abstinence. | Compare recorded use with actual entries for each week. State when use was lower. |
| Breaks | Identical tiles gave games and longer activities the same weight. | Feature one idea with time and art. Keep both games visible and list the other choices. |
| Pier Hoops | Timed input excluded some players. The initial court lacked the Cove’s detail. | Add manual aiming, reduced motion, a painted court and a five-shot finish with an off-screen option. |
| Clear the Storm | Instructions missed the gesture. | Explain the tap action, show time and pop count, and offer a color hunt. |
| Activity and reflection | A required photo could turn a break into homework. | Accept self-report, then offer a private preview after the postcard is earned. A related lesson follows a reflection question. |
| School code | Entering a code could imply consent. | Name the school before opt-in. Show status, expiry and disconnect controls. |
| Staff dashboard | Personal metrics would reveal more than completion requires. | Use a reference, expiry and status. Issue codes individually and allow either side to stop sharing. |

## Explore the Cove

| Screen | Flag | Change |
| --- | --- | --- |
| Launch and navigation | A back arrow on the new start screen suggested a previous page. | Start on the map with Profile or Log in in the header. Keep Today, My log and breathing in the bottom bar. |
| Map | Straight moves cut across buildings. | Route Breaky along the painted forks with alternating steps. Recalculate from the current position on a second tap and skip movement when reduced motion is on. |
| Place details | A full screen of links hid the landmark. | Give each place a short action sheet with a close button, outside tap and Escape. Keep breathing and Help available. |
| Cottage | Blank thumbnails appeared during image loading and short phones pushed Save below the tabs. | Load the small room files directly, compact the scene at shorter heights and distinguish previews from saved looks. Each locked item explains how to earn it. |
| Garden | An isolated tree icon felt separate from the rest of the town. | Show four illustrated stages with the chosen Breaky. Label previews and explain each permanent town addition. |
| Activity result | A new look was hard to find after a break. | Link directly to the earned outfit for a preview. The current outfit stays until the user saves. |

## First signed-in visit

| Screen | What got in the way | Change |
| --- | --- | --- |
| Cove tour | Six equally prominent labels made it hard to connect the text to one destination. | Keep the real map visible, light the current stop and let Breaky walk there. A single panel names the next stop and stays clear of the landmarks. |
| Profile | A separate tutorial banner would compete with the postcard and account actions. | Put the replay link alongside the other Cove shortcuts. |

## Finding your way around the Cove

| Screen | What got in the way | Change |
| --- | --- | --- |
| Map | People had to remember which building opened which feature. | Label each landmark with the feature and a matching icon, including a book for Lessons and chat bubbles for Community. |
| Tour | The next button named a landmark before explaining its purpose. | Use the same feature names as the map for each step and its next button. Explain the setting in the guide text. |
| Destination menus | The lighthouse menu asked people to continue a trail without saying where it led. | Keep the selected feature as the heading and name the action, such as Open lesson or Read community posts. |
| My tree and Customize | Links back to features used different names from the navigation. | Use Browse lessons and Customize Breaky for shortcuts and match the map and tab labels. |

## Motion and evidence

Frequent tab changes are immediate. Press feedback uses a 120 ms scale transition. The occasional coach dialog uses a 280 ms transform and opacity transition. Reduced motion removes movement and keeps the game playable. A breathing ring follows the timer cues and disappears with reduced motion. Capacitor handles haptics for timer actions, craving selections and saved milestones. Physical iPhone timing and native notification permissions still need device verification.

The illustration in `public/bayside.webp` was generated for Cloudbreak with ChatGPT Image using the supplied layout references as direction. It was encoded as WebP for delivery. The mascot and avatar art came from this repository. ChatGPT Image generated the eight Coast trail illustrations using Breaky and the Cove artwork as references. No user totals, app ratings, sample testimonials or account activity were invented for the shipped pages.
