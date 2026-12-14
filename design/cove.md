# Cloudbreak · The Cove

A person opening Cloudbreak during a craving may only have a minute between classes. At `/cove` the first decision is how strong the urge feels. The date opens the log. The yellow wave button starts a one-minute exercise from either screen.

![The illustrated check-in, a breathing exercise at dusk and the daily log](cove-overview.webp)

These are screenshots from the working app. The log uses an isolated test account. Day counts and estimated savings are computed from its quit plan.

## Try the concept

Use the local setup in the [README](../README.md). Start with a test database. The guest flow needs no account.

1. Open `/cove`. Choose a face to see a suggestion. Guests can try this privately. Signed-in users save the choice in the same daily record as the main app.
2. Tap **Ride it out**. The sun goes down, Breaky takes a seat and the rest of the app gets out of the way. A ring guides six breaths. The speaker turns on locally synthesized surf sounds. Pause, resume or leave at any time.
3. Open **My log** to see a saved plan, edit today's use entry or tap a previous day. Guests see a path to sign up or log in.
4. Open `/home` for the full redesign. The Cove is a separate exploration of Today, breathing and My log. The lesson library is shared with the main app. Lessons opened from the Cove include a return link. SOS, setup and account links use the shared app screens.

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

## Desktop preview

![Cloudbreak’s main Today screen in the desktop phone frame](desktop-preview.webp)

The phone fits the available window height and uses its own scroll area. The upper-right button expands the current view. On phones, the app uses the display directly.

## Implementation

- [Cove](../src/app/cove/Cove.tsx) manages the tabs. Its [server page](../src/app/cove/page.tsx) only passes the signed-in user’s log and plan to the UI.
- [Breath](../src/app/cove/Breath.tsx) uses elapsed time. Audio is off on entry. Reduced motion keeps timing and text cues while suppressing the expanding ring.
- [DeviceFrame](../src/components/DeviceFrame.tsx) and [device styles](../src/app/device.css) provide the preview. The app adapts to its container.
- The two original illustrations in `public/surf-cove.webp` and `public/still-cove.webp` were generated with ChatGPT Image using Cloudbreak’s existing Breaky artwork as the character reference. All controls and text are rendered by the app.

See the [screen audit](screen-audit.md) for design findings and changes.
