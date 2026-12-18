# Cloudbreak · The Cove

The web app, installed web app and iPhone shell start at `/cove`. Tap any of six places and Breaky walks there along the painted paths. Tap a second destination during a walk to change course at the nearest shared path. With reduced motion enabled, destinations open immediately. Tap Breaky for an off-screen idea based on your interests. The yellow wave button starts a one-minute breathing exercise from anywhere in the Cove.

![The interactive map, Breaky’s cottage and the garden](cove-town.webp)

These screenshots use an isolated test account. The map, four new looks, cottage interiors, town objects and tree growth stages were illustrated with ChatGPT Image using Cloudbreak’s mascot and coastal art. The map controls and collectible items are rendered separately.

| Map label | Landmark | What to try |
| --- | --- | --- |
| Lessons | Lighthouse | Open your next lesson or browse the library. |
| Community | Boardwalk | Read posts with an account or take a music break. |
| Games | Court | Shoot five baskets or choose a different game or activity. |
| Breathe & SOS | Beach | Breathe with the waves or open SOS. |
| Customize | Cottage | Preview outfits and rooms. Shuffle unlocked combinations, undo or save. |
| My tree | Garden | Preview four stages of the tree and see what adds each object to the map. |

### Make it yours

The first time you reach the map while signed in, Breaky walks you through the six landmarks. Use the arrows or tap another landmark to jump ahead. Tap the highlighted place to visit it, or follow the tour to the Garden and choose **See my tree**. You can take a breathing break and return to the same stop.

Cloudbreak remembers when you skip the tour, finish it or enter a highlighted place. This applies to existing accounts on their first visit after the update, too. To see it again, open **Profile → Take the Cove tour**. Guests explore freely.

Start with two free looks and two rooms. Try basketball, music, drawing and the color hunt to earn the cap, headphones, beret and nightcap. The art studio opens after one lesson and the moonlit loft after four. Existing completions count. Guests can wear a free look in their browser tab. Signed-in choices are saved on the account. Your public postcard and school status stay separate.

The garden grows once for each calendar day checked in, distinct lesson completed and distinct activity tried. It changes at one, four and ten steps. Both use answers and craving check-ins count. Gaps cost nothing. Check the [unlock rules](../src/content/cove.ts) and [tests](../scripts/cove.test.ts).

![The illustrated check-in, a breathing exercise at dusk and the daily log](cove-overview.webp)

The earlier surf concept above is still available under Today, Breathe and My log. The tab bar has changed since this screenshot.

## Try the concept

Use the local setup in the [README](../README.md). Start with a test database. The guest flow needs no account.

1. Open `/cove?view=today`. Choose a face to see a suggestion. Guests can try this privately. Signed-in users save the choice in the same daily record as the main app.
2. Tap **Ride it out**. The sun goes down, Breaky takes a seat and the rest of the app gets out of the way. A ring guides six breaths. The speaker turns on locally synthesized surf sounds. Pause, resume or leave at any time.
3. Open **My log** to see a saved plan, edit today's use entry or tap a previous day. Guests see a path to sign up or log in.
4. Tap Today → Open full dashboard to reach `/home`. The map header opens Profile or Log in. The lesson library, games, account, SOS and community use shared app screens.

## Coast trail

![The lesson library, an example craving wave and the interactive calculator](coast-trail.webp)

Open `/learn?from=cove` and choose any chapter. Every lesson pairs an original situation with a short explanation, an optional activity and three questions. Check an answer to see its explanation. Review missed questions on the results screen. The original lesson addresses still resolve, and existing completions carry over. Guests can practice without an account. XP is awarded for the first signed-in completion only.

| Chapter | Practice |
| --- | --- |
| Why your brain wants another hit | Put a familiar cue, an urge and a different response in order. |
| Ride out a craving | Move the sun along an example wave to see what might help at each stage. |
| Get ready for day one | Pack a practice kit for the first day. |
| Spot your triggers | Sort three scenes by the strongest cue. |
| Find the words to ask for help | Assemble the opening lines of a conversation. The app never sends the message. |
| A reset for stressful moments | Try a guided breath with a reduced-motion option. |
| Start again after a slip | Pick a situation and rehearse a response for next time. |
| What could you save? | Adjust a weekly amount and a savings target without editing the quit plan. |

The [lesson content](../src/content/lessons.ts) contains the sources, including the [CDC](https://www.cdc.gov/tobacco/e-cigarettes/youth.html), [Smokefree Teen](https://teen.smokefree.gov/quit-vaping/deal-with-vape-cravings), [EPA](https://www.epa.gov/hw/how-safely-dispose-e-cigarettes-information-individuals) and [California Education Code](https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=EDC&sectionNum=48900). The [activities](../src/app/%28app%29/learn/%5Bslug%5D/Practice.tsx) are shared with the offline iPhone bundle. The two trail illustration sheets were generated with ChatGPT Image using Breaky and the Cove painting as references. Offline practice awards no XP.

## Breaks and postcards

![Take a break, Pier Hoops and Breaky’s postcard collection](postcards.webp)

Screenshots show the running app with a local test account. ChatGPT Image created four new Breaky scenes and an empty court. The hoop, ball, shot trajectory, aiming and scoring run in the app.

- Open `/play` from Today, the Cove, SOS or Profile. Tap the court or use Shoot. Turn on manual aiming for a stationary target. After five attempts try the challenge away from the screen.
- Choose basketball, music, drawing or a color hunt. Cloudbreak suggests a new activity based on the interests in your quit plan. After trying it, reflect on the prompt or open the related lesson. An optional photo exists only as a temporary on-device preview.
- Signed-in users collect each scene permanently. Preview any postcard, tap the activity to unlock it or pin an earned scene. Shared links show the pinned illustration and title and update if the pin changes.
- Log use and optionally record whether it was less than usual. The weekly view distinguishes unknown days from both answers. Savings estimates use days explicitly logged without use since the plan began, including today. Earlier versions inferred savings from gaps, so some existing estimates may decrease.

## School pilot

This is a voluntary course completion view for testing. A school decides what counts. A code neither verifies identity nor awards disciplinary credit. Before a real pilot, agree with the school on authorization, consent, review, retention and criteria for credit.

1. Verify the staff member outside Cloudbreak. Use a dedicated adult account in a test database. The operator runs `npm run school-office -- staffUsername "School name"` against that database.
2. The staff member opens Profile → School dashboard and issues a code for one student. Give it privately. Match the random reference outside Cloudbreak. Only the code hash is stored. Codes expire 30 days after issue.
3. The student opens Profile → School completion code, checks the school name and chooses whether to share. Preview creates no connection. Only one school can be connected at a time.
4. Refresh the issuing account’s dashboard. The reference changes from Waiting to Connected. Complete means all eight Coast trail quizzes were submitted while signed in. Previous completions count. No grade threshold, check-in, photo, game or off-screen task is required.
5. Either party can end access. Account deletion removes associated codes. Expired codes stop working immediately and MongoDB cleans up expired records. To revoke staff access and remove their issued records, run `npm run school-office -- staffUsername --remove`.

## Desktop preview

![Cloudbreak’s main Today screen in the desktop phone frame](desktop-preview.webp)

The phone fits the available window height and uses its own scroll area. The upper-right button expands the current view. On phones, the app uses the display directly.

## Implementation

- [Cove](../src/app/cove/Cove.tsx) manages the tabs. Its [server page](../src/app/cove/page.tsx) only passes the signed-in user’s log and plan to the UI.
- [Breath](../src/app/cove/Breath.tsx) uses elapsed time. Audio is off on entry. Reduced motion keeps timing and text cues while suppressing the expanding ring.
- [DeviceFrame](../src/components/DeviceFrame.tsx) and [device styles](../src/app/device.css) provide the preview. The app adapts to its container.
- The two original illustrations in `public/surf-cove.webp` and `public/still-cove.webp` were generated with ChatGPT Image using Cloudbreak’s existing Breaky artwork as the character reference. All controls and text are rendered by the app.

See the [screen audit](screen-audit.md) for design findings and changes.
