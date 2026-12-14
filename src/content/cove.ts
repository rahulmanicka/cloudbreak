import { BREAKS } from "./breaks";

export const OUTFITS = [
  { id: "wave", name: "Classic", activity: "" },
  { id: "cheer", name: "Happy dance", activity: "" },
  { id: "cap", name: "All-star", activity: "court" },
  { id: "dj", name: "DJ Breaky", activity: "pier" },
  { id: "painter", name: "Artist", activity: "cliff" },
  { id: "stars", name: "Stargazer", activity: "beach" },
] as const;

export const ROOMS = [
  { id: "surf", name: "Surf shack", lessons: 0 },
  { id: "music", name: "Sunset lounge", lessons: 0 },
  { id: "studio", name: "Art studio", lessons: 1 },
  { id: "moon", name: "Moonlit loft", lessons: 4 },
] as const;

export type Look = {
  outfit: typeof OUTFITS[number]["id"];
  room: typeof ROOMS[number]["id"];
};
export const starter: Look = { outfit: "wave", room: "surf" };

export type Collection = { activities: string[]; lessons: number };

export function canWear(look: Look, earned: Collection) {
  const outfit = OUTFITS.find(x => x.id === look?.outfit);
  const room = ROOMS.find(x => x.id === look?.room);
  return !!outfit && !!room && room.lessons <= earned.lessons &&
    (!outfit.activity || earned.activities.includes(outfit.activity));
}

export function outfitFor(activity: string) {
  return OUTFITS.find(x => x.activity && x.activity === activity);
}

export function growth(earned: Collection, checkins: number) {
  const activities = BREAKS.filter(b => earned.activities.includes(b.id)).length;
  const points = earned.lessons + activities + checkins;
  const stages = [0, 1, 4, 10];
  const stage = stages.filter(min => points >= min).length;
  return { stage, points, remaining: (stages[stage] ?? points) - points, activities };
}

export function townDetails(earned: Collection, checkins: number) {
  const { activities, stage } = growth(earned, checkins);
  return [
    { id: "boat", name: "Sailboat", hint: "Finish one lesson", found: earned.lessons >= 1 },
    { id: "bike", name: "Beach cruiser", hint: "Try an off-screen activity", found: activities >= 1 },
    { id: "monarch", name: "Monarch butterfly", hint: "Check in once", found: checkins > 0 },
    { id: "balloon", name: "Hot air balloon", hint: "Grow your tree to full bloom", found: stage === 4 },
  ];
}
