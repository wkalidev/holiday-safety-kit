import type { ArtName } from "@/components/art";
import type { Page } from "./metadata";

/** Every tool that works today, in the order shown on the home page. */
export const tools = [
  { id: "card", page: "/card", accent: "#ff6b81" },
  { id: "shop", page: "/shop", accent: "#8ccbff" },
  { id: "message", page: "/message", accent: "#c4a0ff" },
  { id: "help", page: "/help", accent: "#ffb547" },
  { id: "fridge", page: "/fridge", accent: "#5fe0b0" },
  { id: "quiz", page: "/quiz", accent: "#ff9ad5" },
] as const satisfies readonly { id: ArtName; page: Page; accent: string }[];
