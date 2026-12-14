# Cloudbreak · The Cove

A person opening Cloudbreak during a craving may only have a minute between classes. At `/cove` the first decision is how strong the urge feels. The date opens the log. The yellow wave button starts a one-minute exercise from either screen.

![The illustrated check-in, a breathing exercise at dusk and the daily log](cove-overview.webp)

These are screenshots from the working app. The log uses an isolated test account. Day counts and estimated savings are computed from its quit plan.

## Try the concept

Use the local setup in the [README](../README.md). Start with a test database. The guest flow needs no account.

1. Open `/cove`. Choose a face to see a suggestion. Guests can try this privately. Signed-in users save the choice in the same daily record as the main app.
2. Tap **Ride it out**. The sun goes down, Breaky takes a seat and the rest of the app gets out of the way. A ring guides six breaths. The speaker turns on locally synthesized surf sounds. Pause, resume or leave at any time.
3. Open **My log** to see a saved plan, edit today's use entry or tap a previous day. Guests see a path to sign up or log in.
4. Open `/home` for the full redesign. The Cove is a separate exploration of Today, breathing and My log. Learn, SOS, setup and account links use the shared app screens.

## Desktop preview

![Cloudbreak’s main Today screen in the desktop phone frame](desktop-preview.webp)

The phone fits the available window height and uses its own scroll area. The upper-right button expands the current view. On phones, the app uses the display directly.

## Implementation

- [Cove](../src/app/cove/Cove.tsx) manages the tabs. Its [server page](../src/app/cove/page.tsx) only passes the signed-in user’s log and plan to the UI.
- [Breath](../src/app/cove/Breath.tsx) uses elapsed time. Audio is off on entry. Reduced motion keeps timing and text cues while suppressing the expanding ring.
- [DeviceFrame](../src/components/DeviceFrame.tsx) and [device styles](../src/app/device.css) provide the preview. The app adapts to its container.
- The two original illustrations in `public/surf-cove.webp` and `public/still-cove.webp` were generated with ChatGPT Image using Cloudbreak’s existing Breaky artwork as the character reference. All controls and text are rendered by the app.

See the [screen audit](screen-audit.md) for design findings and changes.
