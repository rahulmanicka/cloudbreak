// Original lesson scenarios. Keep the slugs stable for saved completions and the offline course.
export type Activity = "loop" | "wave" | "pack" | "sort" | "message" | "reset" | "restart" | "money";

export interface Citation {
  title: string;
  org: string;
  url: string;
}

export interface QuizQuestion {
  q: string;
  options: string[];
  answer: number; // index into options
  explain: string;
}

export interface Lesson {
  slug: string;
  track: string;
  title: string;
  art: number;
  activity: Activity;
  cards: { title: string; body: string }[];
  quiz: QuizQuestion[];
  citations: Citation[];
}

const SRC = {
  cdcYouth: {
    title: "E-Cigarette Use Among Youth",
    org: "Centers for Disease Control and Prevention (CDC)",
    url: "https://www.cdc.gov/tobacco/e-cigarettes/youth.html",
  },
  nida: {
    title: "Legal Doesn’t Mean Harmless · Nicotine and the reward system",
    org: "National Institute on Drug Abuse (NIDA), NIH",
    url: "https://nida.nih.gov/sites/default/files/mod2_69.pdf#page=3",
  },
  cravings: {
    title: "Deal With Vape Cravings",
    org: "Smokefree Teen, National Cancer Institute",
    url: "https://teen.smokefree.gov/quit-vaping/deal-with-vape-cravings",
  },
  withdrawal: {
    title: "Vaping Addiction and Nicotine Withdrawal",
    org: "Smokefree Teen, National Cancer Institute",
    url: "https://teen.smokefree.gov/quit-vaping/vaping-addiction-nicotine-withdrawal",
  },
  firstDay: {
    title: "Your First Day Without Vaping",
    org: "Smokefree Teen, National Cancer Institute",
    url: "https://teen.smokefree.gov/quit-vaping/your-first-day-without-vaping",
  },
  triggers: {
    title: "Understand Your Vaping Triggers",
    org: "Smokefree Teen, National Cancer Institute",
    url: "https://teen.smokefree.gov/quit-vaping/understand-your-vaping-triggers",
  },
  howToQuit: {
    title: "How to Quit Vaping",
    org: "Smokefree Teen, National Cancer Institute",
    url: "https://teen.smokefree.gov/quit-vaping/how-to-quit-vaping",
  },
  stress: {
    title: "Anxiety, Stress, and Vaping",
    org: "Smokefree Teen, National Cancer Institute",
    url: "https://teen.smokefree.gov/quit-vaping/anxiety-stress-vaping",
  },
  realityCheck: {
    title: "Vaping Reality Check",
    org: "Smokefree Teen, National Cancer Institute",
    url: "https://teen.smokefree.gov/vaping-reality-check",
  },
  stickWithIt: {
    title: "Stick With It",
    org: "Smokefree.gov, National Cancer Institute",
    url: "https://smokefree.gov/challenges-when-quitting/stick-with-it",
  },
  ab2711: {
    title: "California Education Code §48900 (as amended by AB 2711, Stats. 2024, Ch. 840)",
    org: "California Legislative Information",
    url: "https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=EDC&sectionNum=48900",
  },
  edc48901: {
    title: "California Education Code §48901(d), defining “tobacco product” via Bus. & Prof. Code §22950.5(d), which includes electronic cigarettes",
    org: "California Legislative Information",
    url: "https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=EDC&sectionNum=48901",
  },
  disposal: {
    title: "How to Safely Dispose of E-Cigarettes",
    org: "US Environmental Protection Agency",
    url: "https://www.epa.gov/hw/how-safely-dispose-e-cigarettes-information-individuals",
  },
} satisfies Record<string, Citation>;

export const LESSONS: Lesson[] = [
  {
    slug: "nicotine-and-your-brain", track: "vaping", art: 0, activity: "loop",
    title: "Why your brain wants another hit",
    cards: [
      {
        title: "The last bell rings",
        body: "You head for the bus and reach into your pocket before you’ve even thought about vaping. How did that moment get tied to nicotine?",
      },
      {
        title: "A shortcut your brain learns",
        body: "Most vapes contain nicotine. Nicotine increases dopamine in your brain’s reward system. That signal helps teach your brain to repeat what just happened.",
      },
      {
        title: "Why the bus stop matters",
        body: "With repetition, the place itself can bring on an urge. Teen brains are still developing, and nicotine can affect focus, learning, mood and impulse control. A first step is noticing the cue.",
      },
    ],
    quiz: [
      {
        q: "What can turn the bus stop into a cue?",
        options: ["The walk to the bus is too short", "Vaping there many times", "You forgot your headphones"],
        answer: 1, explain: "A familiar place can become linked to a repeated habit.",
      },
      {
        q: "Which chemical messenger is part of the reward signal?",
        options: ["Dopamine", "Melatonin", "Insulin"],
        answer: 0, explain: "Nicotine increases dopamine in the brain’s reward system.",
      },
      {
        q: "Why does nicotine matter for a teen brain?",
        options: ["The brain is already fully developed", "It only affects your sense of smell", "It can affect learning and attention"],
        answer: 2, explain: "The areas involved in learning, attention, mood and impulse control are still developing.",
      },
    ],
    citations: [SRC.cdcYouth, SRC.nida, SRC.triggers],
  },
  {
    slug: "cravings-pass", track: "vaping", art: 1, activity: "wave",
    title: "Ride out a craving",
    cards: [
      {
        title: "Halfway through homework",
        body: "An urge hits and the same sentence keeps sliding past your eyes. You want to get through the next few moments. Where do you start?",
      },
      {
        title: "An urge changes shape",
        body: "Think of a wave building, cresting and falling. An urge can feel intense at its peak. It can also pass without you acting on it. There’s no fixed countdown.",
      },
      {
        title: "Change one thing",
        body: "Stand up and walk to another room. Or try a slow breath in through your nose and out through your mouth. If you need company, text someone who knows you’re quitting.",
      },
    ],
    quiz: [
      {
        q: "What does the wave tell you?",
        options: ["Every urge lasts exactly one minute", "An urge stays at its peak until you vape", "The intensity can change on its own"],
        answer: 2, explain: "The shape is a reminder that cravings pass. The timing varies.",
      },
      {
        q: "Homework is a cue for you. What could interrupt that routine?",
        options: ["Keep staring at the same sentence", "Take a short walk and come back", "Keep a vape on your desk"],
        answer: 1, explain: "A small change in activity can help you get through an urge.",
      },
      {
        q: "You still feel an urge after a breathing break. What now?",
        options: ["Try another tool or reach out", "Assume you’ve failed"],
        answer: 0, explain: "You can switch strategies. One breathing break doesn’t have to do all the work.",
      },
    ],
    citations: [SRC.cravings],
  },
  {
    slug: "first-week", track: "vaping", art: 2, activity: "pack",
    title: "Get ready for day one",
    cards: [
      {
        title: "Pack for tomorrow",
        body: "Tomorrow is your quit day. The morning rush is a hard time to make decisions. What can you get ready tonight?",
      },
      {
        title: "Make some space",
        body: "Get vapes and pods out of reach. Ask a trusted adult to help take used vapes to a household hazardous waste collection site. Keep them out of regular trash and recycling.",
      },
      {
        title: "Plan for a bumpy start",
        body: "Nicotine withdrawal can make you irritable, hungry or tired. You might find it harder to focus. Pack water and a snack, get some sleep and tell someone when you’d like a check-in.",
      },
    ],
    quiz: [
      {
        q: "Where should a used vape go?",
        options: ["Household hazardous waste collection", "The recycling bin", "A regular trash can"],
        answer: 0, explain: "Vapes can contain nicotine and lithium batteries. Ask an adult to help find a safe collection site.",
      },
      {
        q: "Which feeling could be nicotine withdrawal?",
        options: ["Suddenly needing less sleep forever", "Being unusually irritable or distracted"],
        answer: 1, explain: "Irritability and trouble concentrating can happen while your body adjusts.",
      },
      {
        q: "Which request gives a friend a clear way to help?",
        options: ["“Fix everything for me.”", "“Guess when I need you.”", "“Can you check in after lunch tomorrow?”"],
        answer: 2, explain: "A specific time and a simple request give your friend something they can do.",
      },
    ],
    citations: [SRC.firstDay, SRC.withdrawal, SRC.disposal],
  },
  {
    slug: "know-your-triggers", track: "vaping", art: 3, activity: "sort",
    title: "Spot your triggers",
    cards: [
      {
        title: "Three paths to the same urge",
        body: "A friend offers a vape. You open your phone after dinner. You’re buzzing after a win. All three moments could bring on a craving.",
      },
      {
        title: "Find the strongest clue",
        body: "A person or an offer can be a social trigger. A familiar place or routine can be an everyday trigger. A feeling, even excitement, can be an emotional trigger.",
      },
      {
        title: "Decide ahead of time",
        body: "Try an if–then plan. “If someone offers me a vape at lunch, then I’ll say I’m quitting and go shoot hoops.” Make your next move easy to picture.",
      },
    ],
    quiz: [
      {
        q: "A friend offers a vape at a party. What’s the social cue?",
        options: ["The time on the clock", "The offer from a friend", "Your excitement"],
        answer: 1, explain: "The offer is social. The same situation can include other triggers too.",
      },
      {
        q: "Could winning a game trigger a craving?",
        options: ["Yes, even excitement can be a cue", "No, only difficult feelings count"],
        answer: 0, explain: "A positive feeling can also be associated with vaping.",
      },
      {
        q: "Which plan names both a cue and a response?",
        options: ["“I’ll do better.”", "“I hope nobody asks.”", "“If I’m bored on the bus, I’ll start a puzzle.”"],
        answer: 2, explain: "It links a specific moment to an action you can take.",
      },
    ],
    citations: [SRC.triggers, SRC.howToQuit],
  },
  {
    slug: "asking-for-help-is-safe", track: "vaping", art: 4, activity: "message",
    title: "Find the words to ask for help",
    cards: [
      {
        title: "Five minutes before class",
        body: "You’re outside the counselor’s office. You’d like help quitting, but you’re worried about what might happen if you say so. What’s a good first sentence?",
      },
      {
        title: "Start with a question",
        body: "You can ask what stays private and what a counselor has to share. Then explain what you want help with. A trusted adult, a clinician or a quit line can help you make a plan.",
      },
      {
        title: "A protection in California",
        body: "Under California Education Code §48900(h)(2), a student who voluntarily discloses tobacco use to seek support can’t be suspended solely for that disclosure. Separate conduct can still have consequences. Other places have different rules.",
      },
    ],
    quiz: [
      {
        q: "What does California’s protection cover?",
        options: ["Every incident with a vape", "A promise that no adult will be told", "The disclosure itself when you voluntarily ask for help"],
        answer: 2, explain: "The protection concerns suspension solely for that disclosure. It doesn’t promise confidentiality.",
      },
      {
        q: "You’re unsure who will hear about the conversation. What can you ask?",
        options: ["“What would you have to share, and with whom?”", "“Can we assume this is always private?”"],
        answer: 0, explain: "Ask about privacy before sharing details so you know what to expect.",
      },
      {
        q: "Which request gives a trusted adult a concrete next step?",
        options: ["“You should know what to do.”", "“Can we look for quitting support together after school?”", "“I’ll handle everything alone.”"],
        answer: 1, explain: "An action and a time make it easier to say yes and follow through.",
      },
    ],
    citations: [SRC.ab2711, SRC.edc48901, SRC.howToQuit],
  },
  {
    slug: "stress-without-vaping", track: "vaping", art: 5, activity: "reset",
    title: "A reset for stressful moments",
    cards: [
      {
        title: "A notification lights up",
        body: "It’s the grade you’ve been waiting for. Your shoulders tense up and your first thought is to vape. Could you give yourself a moment before deciding what to do?",
      },
      {
        title: "Notice the signal",
        body: "Stress can bring on cravings. Quitting can temporarily leave you feeling more anxious or irritable too. Notice the feeling and give it a name.",
      },
      {
        title: "Pick a small reset",
        body: "Try a slow breath, a short walk or a conversation with someone you trust. If anxiety keeps getting in the way of everyday life, reach out to a health professional.",
      },
    ],
    quiz: [
      {
        q: "What can a tense moment trigger?",
        options: ["A sudden craving", "A permanent change in your mood"],
        answer: 0, explain: "Stress can be a cue. Noticing it gives you a chance to choose a response.",
      },
      {
        q: "What can happen to mood soon after quitting?",
        options: ["It always improves immediately", "It stays the same for everyone", "You may temporarily feel more irritable"],
        answer: 2, explain: "Mood can shift while your body adjusts to being without nicotine.",
      },
      {
        q: "Anxiety keeps getting in the way at school. Who could help?",
        options: ["Nobody until the end of the year", "A health professional or a trusted adult"],
        answer: 1, explain: "You can ask someone you trust to help you find support.",
      },
    ],
    citations: [SRC.stress, SRC.withdrawal],
  },
  {
    slug: "setbacks-arent-failure", track: "vaping", art: 6, activity: "restart",
    title: "Start again after a slip",
    cards: [
      {
        title: "One hard afternoon",
        body: "You went several days without vaping, then took a hit at a party. The thought “I’ve ruined everything” shows up. What would you tell a friend in that situation?",
      },
      {
        title: "Replay the moment",
        body: "Working out what led to the slip can help you change the next attempt. Who was there? What were you feeling? What had worked earlier in the week?",
      },
      {
        title: "Keep what you learned",
        body: "Pick one thing to try differently next time. You can start again today. In Cloudbreak, logging use restarts the day counter while your completed lessons, XP and earlier check-ins stay with you.",
      },
    ],
    quiz: [
      {
        q: "What could help after a slip?",
        options: ["Avoid thinking about it forever", "Wait for a perfect week", "Notice the cue and adjust your plan"],
        answer: 2, explain: "A specific cue gives you something concrete to plan around.",
      },
      {
        q: "What happens to completed Cloudbreak lessons after a use entry?",
        options: ["They stay completed", "They disappear", "You lose the XP"],
        answer: 0, explain: "Your day counter and your learning history are separate.",
      },
      {
        q: "What would you tell a friend who needed another attempt?",
        options: ["“You only get one try.”", "“Let’s work out what might help next time.”"],
        answer: 1, explain: "Setbacks happen. A supportive next step can help someone get back on track.",
      },
    ],
    citations: [SRC.cravings, SRC.stickWithIt],
  },
  {
    slug: "money-math", track: "vaping", art: 7, activity: "money",
    title: "What could you save?",
    cards: [
      {
        title: "A ticket for the summer",
        body: "Suppose you want a $60 concert ticket. If you put aside $15 a week instead of spending it on vapes, how long would it take?",
      },
      {
        title: "Work in weeks",
        body: "Four weeks at $15 adds up to $60. For a full-year estimate, multiply the weekly amount by 52. That’s $780 in this example.",
      },
      {
        title: "Make the goal yours",
        body: "Pick a goal and try different amounts. The estimate assumes you set that money aside every week. Cloudbreak can estimate savings from your plan, but only you can move the money.",
      },
    ],
    quiz: [
      {
        q: "What does $12 each week add up to in four weeks?",
        options: ["$36", "$48", "$60"],
        answer: 1, explain: "Four lots of $12 make $48.",
      },
      {
        q: "At $15 a week, what’s the estimate for 52 weeks?",
        options: ["$180", "$520", "$780"],
        answer: 2, explain: "$15 × 52 = $780.",
      },
      {
        q: "Does seeing estimated savings mean the money was transferred?",
        options: ["No, I still have to put the money aside", "Yes, Cloudbreak moved it automatically"],
        answer: 0, explain: "The estimate is a planning tool. Cloudbreak never moves your money.",
      },
    ],
    citations: [SRC.realityCheck],
  },
];

export function lessonBySlug(slug: string): Lesson | undefined {
  return LESSONS.find((l) => l.slug === slug);
}
