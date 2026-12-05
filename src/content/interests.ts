// What a user cares about, picked in onboarding. Breaky (the coach) uses these to tie quitting to their life.
// `angle` is guidance for the model, not text shown to users. No numbers or medical claims (coach hard rules).
export const INTERESTS = {
  sports: { label: "Sports", angle: "plays sports: breathing, stamina and recovery during practice and games" },
  gym: { label: "Gym / fitness", angle: "works out: lungs, endurance and feeling strong" },
  gaming: { label: "Gaming", angle: "games: focus, staying calm under pressure, and not needing a hit between matches" },
  music: { label: "Music", angle: "plays or sings music: breath control and voice" },
  art: { label: "Art / making things", angle: "makes art or builds things: focus and getting into flow without nicotine" },
  school: { label: "Grades / school", angle: "cares about school: focus, sleep and less anxiety before tests" },
  friends: { label: "Friends", angle: "cares about friends: handling pressure when friends vape, and being there for them" },
  money: { label: "Saving money", angle: "is saving money: what the money they used to spend could go toward" },
  family: { label: "Family", angle: "cares about family: being honest, and maybe telling a trusted adult" },
  sleep: { label: "Sleep / mood", angle: "wants better sleep and mood: nicotine's ups and downs, calmer days" },
} as const;

export type Interest = keyof typeof INTERESTS;

export function cleanInterests(values: unknown[]): Interest[] {
  const out = new Set<Interest>();
  for (const v of values) if (typeof v === "string" && v in INTERESTS) out.add(v as Interest);
  return [...out].slice(0, 5);
}
