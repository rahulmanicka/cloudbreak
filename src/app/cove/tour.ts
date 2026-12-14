import type { Stop } from "./trails";

// The map and the guide share their labels, hit areas and walking destinations.
export const places = [
  {
    key: "room", name: "Cottage", x: 24, y: 80,
    title: "Your profile",
    detail: "Hi, I’m Breaky! Tap the Cottage to change my outfit, pick a room or open your profile.",
  },
  {
    key: "court", name: "Court", x: 22, y: 55,
    title: "Games and quick breaks",
    detail: "Take five shots at the Court in Pier Hoops. Then grab a ball and try five more outside.",
  },
  {
    key: "light", name: "Lighthouse", x: 23, y: 27,
    title: "Short lessons",
    detail: "Start at the Lighthouse to learn what sets off a craving and practice what to do next.",
  },
  {
    key: "pier", name: "Boardwalk", x: 76, y: 30,
    title: "Your community",
    detail: "Visit the Boardwalk to read what’s helped other people or share a small win of your own.",
  },
  {
    key: "beach", name: "Beach", x: 77, y: 54,
    title: "A moment to breathe",
    detail: "Head to the Beach for the SOS toolkit. For a one-minute breather, tap the yellow waves below.",
  },
  {
    key: "garden", name: "Garden", x: 76, y: 80,
    title: "Watch your tree grow",
    detail: "Check-ins, new lessons and activities grow your Garden tree. Miss a day? Your tree stays put.",
  },
] as const satisfies readonly {
  key: Stop; name: string; x: number; y: number; title: string; detail: string;
}[];
