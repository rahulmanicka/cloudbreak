import { BookOpen, Gamepad2, MessagesSquare, Shirt, TreeDeciduous, Waves, type LucideIcon } from "lucide-react";
import type { Stop } from "./trails";

// The map and the guide share their labels, hit areas and walking destinations.
export const places = [
  {
    key: "room", name: "Customize", icon: Shirt, x: 24, y: 80,
    detail: "Hi, I’m Breaky! Tap Customize at the cottage to change my outfit, pick a room or open your profile.",
  },
  {
    key: "court", name: "Games", icon: Gamepad2, x: 22, y: 55,
    detail: "Shoot hoops on the court or pick a break away from your screen, like drawing or playing a song.",
  },
  {
    key: "light", name: "Lessons", icon: BookOpen, x: 23, y: 27,
    detail: "The lighthouse is your classroom. Try a short lesson on what triggers a craving and what to do next.",
  },
  {
    key: "pier", name: "Community", icon: MessagesSquare, x: 76, y: 30,
    detail: "The community meets on the boardwalk. Read other people’s posts or share a small win of your own.",
  },
  {
    key: "beach", name: "Breathe & SOS", icon: Waves, x: 77, y: 54,
    detail: "Take six slow breaths at the beach or open the SOS toolkit. The yellow waves start a breathing break, too.",
  },
  {
    key: "garden", name: "My tree", icon: TreeDeciduous, x: 76, y: 80,
    detail: "Check in, finish a lesson or try a new activity to grow your tree in the garden. Miss a day? Nothing resets.",
  },
] as const satisfies readonly {
  key: Stop; name: string; icon: LucideIcon; x: number; y: number; detail: string;
}[];
