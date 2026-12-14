// Terms, privacy and community rules. DRAFT: Rahul reviews and rewrites in his own words before the App Store submission.
// Keep these accurate to what the code actually does; update them whenever data handling changes.

// Public support address. Shown on Help, Terms, Privacy and Profile. An alias on the mistio.app mailbox.
export const CONTACT_EMAIL = "cloudbreak@mistio.app";

export const LAST_UPDATED = "December 14, 2026";

export const COMMUNITY_RULES: { title: string; body: string }[] = [
  { title: "Be kind", body: "Everyone here is trying to quit. No insults, shaming, or piling on someone who slipped." },
  { title: "Stay anonymous", body: "No real names, schools, phone numbers, social handles, addresses, or photos. Not yours, not anyone else's." },
  { title: "No buying, selling, or sharing", body: "No posts about getting, selling, hiding, or using vapes, nicotine, or any drugs." },
  { title: "No meetups", body: "Don't ask to meet, DM, or move the conversation to another app." },
  { title: "Zero tolerance for harmful content", body: "Harassment, hate, sexual content, threats, or anything that puts someone at risk gets removed, and the account can be removed too." },
  { title: "If someone isn't safe", body: "If you or someone else might get hurt, call or text 988 right away. Moderators can't respond in real time." },
];

export const TERMS: { title: string; body: string[] }[] = [
  {
    title: "What Cloudbreak is",
    body: [
      "Cloudbreak is a free app that helps teens quit nicotine with short lessons, a daily check-in, a craving SOS, an AI coach (Breaky) and a moderated community.",
      "Cloudbreak is peer support and education. It is not medical care, counseling, or an emergency service. Breaky is an AI, not a person, and can be wrong. For medical questions talk to a doctor or pharmacist. In an emergency call 911, or call or text 988.",
    ],
  },
  {
    title: "Who can use it",
    body: ["You must be 13 or older. Keep your password private; you're responsible for what's posted from your account."],
  },
  {
    title: "Community rules",
    body: [
      "Posting or replying means you agree to the community rules (shown in Community). There is zero tolerance for objectionable content or abusive users.",
      "Every post and reply is checked by automatic filters and an AI classifier before anyone sees it. Anyone can report a post or block a user. Reported content is reviewed by a moderator, and content that breaks the rules is removed. Accounts that break the rules can be suspended or deleted.",
    ],
  },
  {
    title: "Your content",
    body: [
      "You own what you write. By posting you let Cloudbreak show it to other users inside the app. You can delete your account at any time from your profile, which deletes your posts and replies.",
    ],
  },
  {
    title: "No warranty",
    body: [
      "Cloudbreak is provided as is, without guarantees that it will always be available or error-free. To the extent the law allows, Cloudbreak isn't liable for losses from using it.",
    ],
  },
  {
    title: "Changes",
    body: ["If these terms change, the date at the top changes and the app will ask you to agree again before posting."],
  },
];

export const PRIVACY: { title: string; body: string[] }[] = [
  {
    title: "The short version",
    body: [
      "Cloudbreak doesn't ask for your real name, email, or phone number. Optional activity photos are previewed on your device and never uploaded to Cloudbreak. There are no ads, no tracking or analytics tools, and your data is never sold.",
    ],
  },
  {
    title: "What we store",
    body: [
      "Account: your username, a scrambled (hashed) password, your age range (13-17 or 18+), and your time zone.",
      "Your quit plan: what you're quitting, your quit day, optional weekly spending, and optional interests you pick.",
      "Your progress includes daily check-ins (whether you used and, optionally, whether you used less than usual), lessons finished, XP, activity types and dates, your pinned postcard and your chosen outfit and room. Guest looks stay in the current browser tab.",
      "Coach chats: your conversations with Breaky, saved by day so you can look back. Messages about being in crisis or that break the rules are not saved word for word.",
      "Community: your posts, replies, upvotes, reports, and who you've blocked.",
      "A login cookie that keeps you signed in. No other cookies.",
    ],
  },
  {
    title: "Who handles it",
    body: [
      "The app runs on Vercel and the data is stored in MongoDB Atlas (in the United States).",
      "Breaky's replies and the community safety check use Anthropic's Claude API. When you message Breaky or post, that text is sent to Anthropic to generate a reply or check it for safety. Anthropic doesn't use it to train its models.",
      "School codes are optional. With your permission, the issuing staff account sees a random reference, whether you connected and whether you finished the course, including prior lessons. They may know who you are from the code they handed you. Disconnect in Profile to remove access. Codes expire after 30 days.",
      "A shared postcard link shows your current Breaky illustration and place name. Anyone with the link can view it, including after you change the postcard.",
    ],
  },
  {
    title: "Your choices",
    body: [
      "Delete any day of coach history in Coach. Change your username in your profile. Delete your account in your profile: this erases your check-ins, lessons, activity records, school connections, coach chats, votes, posts and replies right away.",
      "Reports and moderation records are kept for safety review; they only hold account ids, not your username.",
    ],
  },
  {
    title: "Teens",
    body: [
      "Cloudbreak is for ages 13 and up and blocks sign-ups from anyone under 13. If you think a child under 13 has an account, email us and we'll delete it.",
    ],
  },
];
