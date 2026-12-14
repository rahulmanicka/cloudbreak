export const BREAKS = [
  { id: "court", place: "Seaside court", name: "Shoot five shots", time: "3 min",
    task: "Find a hoop and take five shots. Indoors? Toss a pair of rolled socks into a basket. Every try counts.",
    reason: "Think of the last time you reached for a vape. What could you keep within reach instead?",
    lesson: "nicotine-and-your-brain", interests: ["sports", "gym", "gaming"] },
  { id: "pier", place: "Sunset pier", name: "Play one song", time: "4 min",
    task: "Put on a song you love. Tap the beat, sing along or move with it. Listen for an instrument you usually miss.",
    reason: "Was it boredom, stress or just the usual time of day? Try putting that track on the next time you notice the same cue.",
    lesson: "know-your-triggers", interests: ["music", "friends"] },
  { id: "cliff", place: "Painter’s point", name: "Draw without looking", time: "2 min",
    task: "Grab a pen and pick something nearby. Keep your eyes on the object and draw it in one line. The weirder the drawing, the better.",
    reason: "What did you notice when your hands were busy? Keep a pen nearby for the next stressful moment.",
    lesson: "stress-without-vaping", interests: ["art", "school"] },
  { id: "beach", place: "Starlight beach", name: "Go on a color hunt", time: "5 min",
    task: "Choose a color. Walk somewhere familiar or look around from your seat. Find three things in that color, from lightest to darkest.",
    reason: "How does the urge feel now compared with when you started? It’s okay if it’s still there.",
    lesson: "cravings-pass", interests: ["sleep", "family"] },
] as const;

export const postcard = (id?: string) => BREAKS.find(card => card.id === id);
export const cover = (id?: string) => postcard(id) ? `/breaky/${id}.webp` : "/surf-cove.webp";

export function suggestBreak(collected: string[], interests: string[]) {
  const fresh = BREAKS.filter(b => !collected.includes(b.id));
  const options = fresh.length ? fresh : BREAKS;
  return options.find(b => b.interests.some(i => interests.includes(i))) ?? options[0];
}
